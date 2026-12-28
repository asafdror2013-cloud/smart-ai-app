// AppKit — the runtime toolkit every Smart AI Studio app is built on.
//
//   import { store, router, ui, fmt, uid, input, chart, api, eco, auto, theme } from 'appkit';
//
// store   offline-first IndexedDB collections (schema-less, so new features never need a DB upgrade)
// router  hash router with :params
// ui      safe DOM builder h(), toasts, dialogs, sheets, icons, empty states, downloads
// fmt     Intl-based formatting (dates, relative time, money, numbers, durations)
// input   Universal Input Wrapper: keyboard shortcuts + help overlay, touch gestures
// chart   tiny accessible SVG charts (line, bar, donut, sparkline) themed from design tokens
// api     calls external APIs through the studio's secure connector proxy (keys never reach the browser)
// eco     cross-app ecosystem: share data and events with your other Smart AI apps
// auto    client + ready-made control panel for Automation & Agent workers
import ICONS from './icons.js';

const BASE = new URL('../', import.meta.url); // the app's root (appkit lives in vendor/)
export const appId = document.querySelector('meta[name="smartai-app"]')?.content || BASE.pathname.split('/').filter(Boolean).pop() || 'app';
export const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Time-sortable unique id. */
export function uid(prefix = '') {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const debugState = { appId, ready: false, errors: [] };
window.__APPKIT = debugState;

// =====================================================================================
// store
// =====================================================================================
const DB_NAME = `appkit:${appId}`;
const cache = new Map(); // collection -> Map(id -> record)
const kvCache = new Map();
const listeners = new Map(); // collection -> Set(fn)
const migrations = new Map();
let dbPromise = null;
let readyPromise = null;
let memoryOnly = false;
let pending = [];
let flushScheduled = null;
const channel = 'BroadcastChannel' in window ? new BroadcastChannel(DB_NAME) : null;

function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('records')) db.createObjectStore('records', { keyPath: ['c', 'id'] }).createIndex('c', 'c');
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'k' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => console.warn('[appkit] database upgrade blocked by another tab');
  });
}

const reqP = (req) => new Promise((resolve, reject) => {
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});

async function load() {
  try {
    dbPromise = idbOpen();
    const db = await dbPromise;
    const tx = db.transaction(['records', 'meta'], 'readonly');
    const [rows, meta] = await Promise.all([reqP(tx.objectStore('records').getAll()), reqP(tx.objectStore('meta').getAll())]);
    for (const row of rows) bucket(row.c).set(row.id, row.data);
    for (const m of meta) kvCache.set(m.k, m.v);
  } catch (err) {
    memoryOnly = true;
    console.warn('[appkit] IndexedDB unavailable, data will not persist:', err?.message || err);
  }
  await runMigrations();
  debugState.ready = true;
}

async function runMigrations() {
  const current = Number(kvCache.get('__schema') || 1);
  const versions = [...migrations.keys()].sort((a, b) => a - b).filter((v) => v > current);
  for (const v of versions) {
    try {
      await migrations.get(v)(store);
      await store.kv.set('__schema', v);
    } catch (err) {
      console.error(`[appkit] migration ${v} failed — data left unchanged from this step:`, err);
      debugState.errors.push(`migration ${v}: ${err.message}`);
      break;
    }
  }
}

function bucket(name) {
  let b = cache.get(name);
  if (!b) cache.set(name, (b = new Map()));
  return b;
}

function emit(collection, event) {
  for (const fn of listeners.get(collection) || []) {
    try { fn(event); } catch (err) { console.error(err); }
  }
  for (const fn of listeners.get('*') || []) {
    try { fn({ ...event, collection }); } catch (err) { console.error(err); }
  }
}

function queue(op) {
  if (memoryOnly) return Promise.resolve();
  return new Promise((resolve, reject) => {
    pending.push({ ...op, resolve, reject });
    if (!flushScheduled) flushScheduled = setTimeout(flush, 0);
  });
}

async function flush() {
  flushScheduled = null;
  const ops = pending;
  pending = [];
  if (!ops.length) return;
  try {
    const db = await dbPromise;
    const tx = db.transaction(['records', 'meta'], 'readwrite');
    const rs = tx.objectStore('records');
    const ms = tx.objectStore('meta');
    for (const op of ops) {
      if (op.kind === 'put') rs.put({ c: op.c, id: op.id, data: op.data });
      else if (op.kind === 'del') rs.delete([op.c, op.id]);
      else if (op.kind === 'clear') rs.delete(IDBKeyRange.bound([op.c, ''], [op.c, '\uffff']));
      else if (op.kind === 'kv') ms.put({ k: op.k, v: op.v });
    }
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error('transaction aborted'));
    });
    ops.forEach((o) => o.resolve());
  } catch (err) {
    console.error('[appkit] save failed:', err);
    ops.forEach((o) => o.reject(err));
  }
}

channel?.addEventListener('message', (e) => {
  const { c, id, op, record } = e.data || {};
  if (!c) return;
  if (op === 'put') bucket(c).set(id, record);
  else if (op === 'del') bucket(c).delete(id);
  else if (op === 'clear') bucket(c).clear();
  emit(c, { type: 'sync', id, record });
});
const broadcast = (msg) => { try { channel?.postMessage(msg); } catch { /* not cloneable */ } };

class Collection {
  constructor(name) {
    this.name = name;
  }
  /** All records (creation order). Options: { sort: 'field', desc: true, limit: 20 } */
  all({ sort, desc = false, limit } = {}) {
    let list = [...bucket(this.name).values()];
    if (sort) {
      list.sort((a, b) => {
        const x = a[sort], y = b[sort];
        const r = x == null ? 1 : y == null ? -1 : typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
        return desc ? -r : r;
      });
    } else if (desc) list.reverse();
    return limit ? list.slice(0, limit) : list;
  }
  get(id) {
    return bucket(this.name).get(id) || null;
  }
  find(fn) {
    for (const r of bucket(this.name).values()) if (fn(r)) return r;
    return null;
  }
  filter(fn) {
    return this.all().filter(fn);
  }
  /** Records whose fields equal every value in `match`. */
  where(match) {
    const entries = Object.entries(match);
    return this.filter((r) => entries.every(([k, v]) => r[k] === v));
  }
  count(fn) {
    return fn ? this.filter(fn).length : bucket(this.name).size;
  }
  /** Insert a record; id/createdAt/updatedAt are added. Resolves once saved. */
  async add(data = {}) {
    const now = new Date().toISOString();
    const record = { ...data, id: data.id || uid(), createdAt: data.createdAt || now, updatedAt: now };
    bucket(this.name).set(record.id, record);
    emit(this.name, { type: 'add', id: record.id, record });
    broadcast({ c: this.name, id: record.id, op: 'put', record });
    await queue({ kind: 'put', c: this.name, id: record.id, data: record });
    return record;
  }
  /** Insert or replace a whole record (must have an id). */
  async put(record) {
    if (!record?.id) throw new Error('put() needs a record with an id');
    const existing = this.get(record.id);
    const saved = { ...record, createdAt: record.createdAt || existing?.createdAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
    bucket(this.name).set(saved.id, saved);
    emit(this.name, { type: existing ? 'update' : 'add', id: saved.id, record: saved, previous: existing });
    broadcast({ c: this.name, id: saved.id, op: 'put', record: saved });
    await queue({ kind: 'put', c: this.name, id: saved.id, data: saved });
    return saved;
  }
  /** Merge a patch (object or fn(record) => patch) into a record. */
  async update(id, patch) {
    const existing = this.get(id);
    if (!existing) return null;
    const changes = typeof patch === 'function' ? patch({ ...existing }) : patch;
    const record = { ...existing, ...changes, id, updatedAt: new Date().toISOString() };
    bucket(this.name).set(id, record);
    emit(this.name, { type: 'update', id, record, previous: existing });
    broadcast({ c: this.name, id, op: 'put', record });
    await queue({ kind: 'put', c: this.name, id, data: record });
    return record;
  }
  async remove(id) {
    const existing = this.get(id);
    if (!existing) return false;
    bucket(this.name).delete(id);
    emit(this.name, { type: 'remove', id, previous: existing });
    broadcast({ c: this.name, id, op: 'del' });
    await queue({ kind: 'del', c: this.name, id });
    return true;
  }
  async clear() {
    bucket(this.name).clear();
    emit(this.name, { type: 'clear' });
    broadcast({ c: this.name, op: 'clear' });
    await queue({ kind: 'clear', c: this.name });
  }
  /** Listen for changes: fn({ type, id, record, previous }). Returns unsubscribe. */
  subscribe(fn) {
    if (!listeners.has(this.name)) listeners.set(this.name, new Set());
    listeners.get(this.name).add(fn);
    return () => listeners.get(this.name).delete(fn);
  }
}

const collections = new Map();
export const store = {
  /** Resolves when data is loaded and migrations have run. Register migrations before awaiting. */
  get ready() {
    if (!readyPromise) readyPromise = load();
    return readyPromise;
  },
  collection(name) {
    if (!/^[\w:-]{1,64}$/.test(name)) throw new Error(`Invalid collection name "${name}"`);
    if (!collections.has(name)) collections.set(name, new Collection(name));
    return collections.get(name);
  },
  collections() {
    return [...cache.keys()].filter((n) => bucket(n).size);
  },
  /** Re-run fn (batched per frame) whenever any of the named collections change. */
  watch(names, fn) {
    let raf = 0;
    const run = () => { raf = 0; fn(); };
    const unsubs = names.map((n) => store.collection(n).subscribe(() => { if (!raf) raf = requestAnimationFrame(run); }));
    return () => unsubs.forEach((u) => u());
  },
  /** Register a one-time data migration that runs when the stored schema version is lower. */
  migrate(version, fn) {
    if (!Number.isInteger(version) || version < 2) throw new Error('migration versions start at 2');
    migrations.set(version, fn);
  },
  kv: {
    get(key, fallback = null) {
      return kvCache.has(key) ? kvCache.get(key) : fallback;
    },
    async set(key, value) {
      kvCache.set(key, value);
      await queue({ kind: 'kv', k: key, v: value });
      return value;
    },
  },
  stats() {
    const out = {};
    for (const [name, b] of cache) out[name] = b.size;
    return out;
  },
  export() {
    const data = {};
    for (const [name, b] of cache) data[name] = [...b.values()];
    return { app: appId, exportedAt: new Date().toISOString(), schema: kvCache.get('__schema') || 1, collections: data, kv: Object.fromEntries([...kvCache].filter(([k]) => !k.startsWith('__'))) };
  },
  async import(dump, { mode = 'merge' } = {}) {
    if (!dump?.collections) throw new Error('Not a backup file');
    for (const [name, records] of Object.entries(dump.collections)) {
      const c = store.collection(name);
      if (mode === 'replace') await c.clear();
      for (const r of records) if (r && r.id) await c.put(r);
    }
    for (const [k, v] of Object.entries(dump.kv || {})) await store.kv.set(k, v);
  },
};
debugState.stats = () => store.stats();

// =====================================================================================
// router
// =====================================================================================
const routes = [];
const routeListeners = new Set();
let notFound = null;
let defaultPath = '/';
let rememberRoute = true;
const ROUTE_KEY = 'route';

// ------------------------------------------------------------------ remembered values
const rememberKey = (key) => `ak:${appId}:${key}`;
function recall(key, fallback) {
  try {
    const raw = localStorage.getItem(rememberKey(key));
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function keepValue(key, value) {
  try { localStorage.setItem(rememberKey(key), JSON.stringify(value)); } catch { /* storage full or disabled */ }
}

/**
 * A small value kept between visits, so the app opens the way the person left it: the open tab, a filter,
 * a sort order, a half-written form. const tab = remember('tab', 'today'); tab.value; tab.set('week').
 * Records belong in store collections; this is for the state around them.
 */
export function remember(key, initial = null) {
  let value = recall(key, initial);
  return {
    get value() { return value; },
    set(next) { value = next; keepValue(key, next); return value; },
    clear() { value = initial; try { localStorage.removeItem(rememberKey(key)); } catch { /* ignore */ } },
  };
}
export const router = {
  path: '/',
  params: {},
  query: {},
  /** router.on('/tasks/:id', ({ id }, query) => render(id)) */
  on(pattern, handler) {
    const keys = [];
    const src = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\/:([A-Za-z_]\w*)/g, (_, k) => { keys.push(k); return '/([^/]+)'; });
    routes.push({ re: new RegExp(`^${src}/?$`), keys, handler, pattern });
    return router;
  },
  notFound(handler) {
    notFound = handler;
    return router;
  },
  /** Shows the screen in the address, else the one the person was on last time (remember: false to always open on initial). */
  start(initial = '/', { remember: keep = true } = {}) {
    defaultPath = initial;
    rememberRoute = keep;
    if (keep && !location.hash) {
      const last = recall(ROUTE_KEY, null);
      // only screens without an id in them: the record a detail screen showed may be gone
      if (typeof last === 'string' && last !== initial && routes.some((r) => !r.keys.length && r.re.test(last.split('?')[0]))) history.replaceState(null, '', `#${last}`);
    }
    window.addEventListener('hashchange', resolveRoute);
    resolveRoute();
    return router;
  },
  go(path, { replace = false } = {}) {
    const target = `#${path.startsWith('/') ? path : `/${path}`}`;
    if (location.hash === target) return resolveRoute();
    if (replace) {
      history.replaceState(null, '', target);
      resolveRoute();
    } else location.hash = target;
  },
  back(fallback = '/') {
    if (history.length > 1) history.back();
    else router.go(fallback);
  },
  href(path) {
    return `#${path}`;
  },
  onChange(fn) {
    routeListeners.add(fn);
    return () => routeListeners.delete(fn);
  },
};

function resolveRoute() {
  const raw = decodeURI(location.hash.slice(1)) || defaultPath;
  const [p, qs] = raw.split('?');
  const path = p.startsWith('/') ? p : `/${p}`;
  const query = Object.fromEntries(new URLSearchParams(qs || ''));
  for (const r of routes) {
    const m = r.re.exec(path);
    if (!m) continue;
    const params = {};
    r.keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1]); });
    Object.assign(router, { path, params, query, pattern: r.pattern });
    if (rememberRoute) keepValue(ROUTE_KEY, raw);
    r.handler(params, query);
    routeListeners.forEach((fn) => fn(router));
    return;
  }
  if (notFound) notFound(path);
  else if (path !== defaultPath) router.go(defaultPath, { replace: true });
}

// =====================================================================================
// ui
// =====================================================================================
const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'g', 'text', 'tspan', 'defs', 'linearGradient', 'radialGradient', 'stop', 'title', 'ellipse', 'clipPath', 'mask', 'use', 'pattern']);
const PROPS = new Set(['value', 'checked', 'disabled', 'selected', 'hidden', 'open', 'indeterminate', 'multiple', 'required', 'readOnly']);

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false || c === true) continue;
    el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** Build DOM safely: h('button', { class: 'btn', onclick: fn, 'aria-label': 'Add' }, 'Add'). Text is never parsed as HTML. */
export function h(tag, attrs, ...children) {
  const el = SVG_TAGS.has(tag) ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  if (attrs != null && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    children.unshift(attrs);
    attrs = null;
  }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class' || k === 'className') el.setAttribute('class', Array.isArray(v) ? v.filter(Boolean).join(' ') : v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) if (sv != null) sk.startsWith('--') ? el.style.setProperty(sk, sv) : (el.style[sk] = sv);
    } else if (k === 'ref' && typeof v === 'function') v(el);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  append(el, children);
  return el;
}

/** Replace a container's content. */
export function mount(target, ...nodes) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) throw new Error(`mount target ${target} not found`);
  el.replaceChildren();
  append(el, nodes);
  return el;
}

let toastHost = null;
let liveRegion = null;
let iconWarned = new Set();

export const ui = {
  h,
  mount,
  $: (sel, root = document) => root.querySelector(sel),
  $$: (sel, root = document) => [...root.querySelectorAll(sel)],
  icon(name, { size = 20, stroke = 2, label } = {}) {
    const nodes = ICONS[name];
    const svg = h('svg', { xmlns: SVG_NS, width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': stroke, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'ak-icon', 'aria-hidden': label ? null : 'true', role: label ? 'img' : null, 'aria-label': label || null });
    if (!nodes) {
      if (!iconWarned.has(name)) { iconWarned.add(name); console.warn(`[appkit] unknown icon "${name}"`); }
      svg.appendChild(h('circle', { cx: 12, cy: 12, r: 4 }));
      return svg;
    }
    for (const [tag, attrs] of nodes) svg.appendChild(h(tag, attrs));
    return svg;
  },
  iconNames: () => Object.keys(ICONS),
  toast(message, { type = 'info', duration = 3200, action } = {}) {
    if (!toastHost) {
      toastHost = h('div', { class: 'ak-toasts', role: 'status', 'aria-live': 'polite' });
      document.body.appendChild(toastHost);
    }
    const el = h('div', { class: `ak-toast ak-toast-${type}` }, h('span', {}, message));
    if (action) el.appendChild(h('button', { class: 'ak-toast-action', onclick: () => { action.onClick?.(); close(); } }, action.label));
    toastHost.appendChild(el);
    const close = () => { el.classList.add('ak-out'); setTimeout(() => el.remove(), 250); };
    setTimeout(close, duration);
    return close;
  },
  /** Accessible confirm dialog. Resolves true/false. */
  confirm(message, { title = 'Are you sure?', confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false } = {}) {
    return new Promise((resolve) => {
      const dlg = h('dialog', { class: 'ak-dialog', 'aria-labelledby': 'ak-dlg-title' },
        h('form', { method: 'dialog' },
          h('h2', { id: 'ak-dlg-title' }, title),
          h('p', {}, message),
          h('div', { class: 'ak-dialog-actions' },
            h('button', { value: 'cancel', class: 'ak-btn ak-btn-ghost' }, cancelLabel),
            h('button', { value: 'ok', class: `ak-btn ${danger ? 'ak-btn-danger' : 'ak-btn-primary'}` }, confirmLabel))));
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => { resolve(dlg.returnValue === 'ok'); dlg.remove(); });
      dlg.showModal();
    });
  },
  /** Text prompt dialog. Resolves the string, or null when cancelled. */
  prompt(message, { title = '', value = '', placeholder = '', confirmLabel = 'OK' } = {}) {
    return new Promise((resolve) => {
      const field = h('input', { class: 'ak-input', value, placeholder, 'aria-label': message });
      const dlg = h('dialog', { class: 'ak-dialog' },
        h('form', { method: 'dialog' },
          title ? h('h2', {}, title) : null,
          h('label', { class: 'ak-label' }, message, field),
          h('div', { class: 'ak-dialog-actions' },
            h('button', { value: 'cancel', class: 'ak-btn ak-btn-ghost' }, 'Cancel'),
            h('button', { value: 'ok', class: 'ak-btn ak-btn-primary' }, confirmLabel))));
      document.body.appendChild(dlg);
      dlg.addEventListener('close', () => { resolve(dlg.returnValue === 'ok' ? field.value : null); dlg.remove(); });
      dlg.showModal();
      field.focus();
    });
  },
  /** Bottom sheet on phones, centered panel on desktop. Returns { el, close }. */
  sheet(content, { title = '', onClose } = {}) {
    const body = h('div', { class: 'ak-sheet-body' }, content);
    const dlg = h('dialog', { class: 'ak-sheet', 'aria-label': title || 'Panel' },
      h('div', { class: 'ak-sheet-head' }, h('span', { class: 'ak-sheet-grip', 'aria-hidden': 'true' }), title ? h('h2', {}, title) : null,
        h('button', { class: 'ak-icon-btn', 'aria-label': 'Close', onclick: () => dlg.close() }, ui.icon('x'))),
      body);
    document.body.appendChild(dlg);
    dlg.addEventListener('close', () => { onClose?.(); dlg.remove(); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.showModal();
    return { el: body, close: () => dlg.close() };
  },
  empty({ icon = 'sparkles', title = 'Nothing here yet', text = '', action } = {}) {
    return h('div', { class: 'ak-empty' },
      h('div', { class: 'ak-empty-icon' }, ui.icon(icon, { size: 28 })),
      h('h3', {}, title),
      text ? h('p', {}, text) : null,
      action ? h('button', { class: 'ak-btn ak-btn-primary', onclick: action.onClick }, action.label) : null);
  },
  /** Announce a message to screen readers. */
  announce(message) {
    if (!liveRegion) {
      liveRegion = h('div', { class: 'ak-sr', 'aria-live': 'polite' });
      document.body.appendChild(liveRegion);
    }
    liveRegion.textContent = '';
    setTimeout(() => { liveRegion.textContent = message; }, 30);
  },
  download(filename, data, type = 'application/json') {
    const blob = data instanceof Blob ? data : new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type });
    const a = h('a', { href: URL.createObjectURL(blob), download: filename });
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  },
  pickFile({ accept = '', multiple = false } = {}) {
    return new Promise((resolve) => {
      const inp = h('input', { type: 'file', accept, multiple, style: { display: 'none' } });
      inp.addEventListener('change', () => { resolve(multiple ? [...inp.files] : inp.files[0] || null); inp.remove(); });
      document.body.appendChild(inp);
      inp.click();
    });
  },
  debounce(fn, ms = 200) {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  },
  /** Parse CSV text into an array of objects keyed by the header row. */
  parseCSV(text) {
    const rows = [];
    let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    const [head, ...body] = rows.filter((r) => r.some((c) => c.trim() !== ''));
    return head ? body.map((r) => Object.fromEntries(head.map((k, i) => [k.trim(), r[i] ?? '']))) : [];
  },
  toCSV(records, columns) {
    const cols = columns || [...new Set(records.flatMap((r) => Object.keys(r)))];
    const esc = (v) => { const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return [cols.join(','), ...records.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  },
};

// =====================================================================================
// fmt
// =====================================================================================
const locale = navigator.language || 'en-US';
const toDate = (d) => (d instanceof Date ? d : new Date(d));
export const fmt = {
  date: (d, opts = { dateStyle: 'medium' }) => (d ? new Intl.DateTimeFormat(locale, opts).format(toDate(d)) : ''),
  time: (d) => (d ? new Intl.DateTimeFormat(locale, { timeStyle: 'short' }).format(toDate(d)) : ''),
  datetime: (d) => (d ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(toDate(d)) : ''),
  relative(d) {
    if (!d) return '';
    const diff = (toDate(d).getTime() - Date.now()) / 1000;
    const abs = Math.abs(diff);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (abs < 45) return rtf.format(Math.round(diff), 'second');
    if (abs < 2700) return rtf.format(Math.round(diff / 60), 'minute');
    if (abs < 64800) return rtf.format(Math.round(diff / 3600), 'hour');
    if (abs < 2592000) return rtf.format(Math.round(diff / 86400), 'day');
    if (abs < 31536000) return rtf.format(Math.round(diff / 2592000), 'month');
    return rtf.format(Math.round(diff / 31536000), 'year');
  },
  number: (n, opts = {}) => new Intl.NumberFormat(locale, opts).format(Number(n) || 0),
  compact: (n) => new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(Number(n) || 0),
  currency: (n, currency = 'USD') => new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Number(n) || 0),
  percent: (n, digits = 0) => new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: digits }).format(Number(n) || 0),
  duration(ms) {
    const s = Math.max(0, Math.round(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h ? `${h}h ${String(m).padStart(2, '0')}m` : m ? `${m}m ${String(sec).padStart(2, '0')}s` : `${sec}s`;
  },
  bytes(n) {
    const u = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
    return `${n.toFixed(i ? 1 : 0)} ${u[i]}`;
  },
  plural: (n, one, many) => `${fmt.number(n)} ${n === 1 ? one : many || `${one}s`}`,
  dayKey: (d = new Date()) => { const x = toDate(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; },
};

// =====================================================================================
// input — Universal Input Wrapper for apps
// =====================================================================================
const shortcuts = [];
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
function comboMatches(combo, e) {
  const parts = combo.toLowerCase().split('+');
  const key = parts.pop();
  const want = { mod: parts.includes('mod'), shift: parts.includes('shift'), alt: parts.includes('alt') };
  const mod = isMac ? e.metaKey : e.ctrlKey;
  const k = e.key.toLowerCase();
  const keyOk = k === key || (key === 'space' && k === ' ') || (key === 'esc' && k === 'escape');
  return keyOk && mod === want.mod && (key === '?' || e.shiftKey === want.shift) && e.altKey === want.alt;
}
document.addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
  for (const s of shortcuts) {
    if (!comboMatches(s.combo, e)) continue;
    if (typing && !s.combo.includes('mod') && s.combo !== 'escape') continue;
    e.preventDefault();
    s.handler(e);
    return;
  }
});
export const input = {
  /** input.shortcut('mod+k', openSearch, 'Search'). Single keys are ignored while typing. */
  shortcut(combo, handler, description = '') {
    const s = { combo, handler, description };
    shortcuts.push(s);
    return () => shortcuts.splice(shortcuts.indexOf(s), 1);
  },
  label(combo) {
    return combo.split('+').map((p) => (p === 'mod' ? (isMac ? '⌘' : 'Ctrl') : p.length === 1 ? p.toUpperCase() : p[0].toUpperCase() + p.slice(1))).join(isMac ? '' : '+');
  },
  /** Keyboard shortcut help overlay (also opened with "?"). */
  help() {
    const list = shortcuts.filter((s) => s.description);
    ui.sheet(h('dl', { class: 'ak-keys' }, list.map((s) => [h('dt', {}, h('kbd', {}, input.label(s.combo))), h('dd', {}, s.description)])), { title: 'Keyboard shortcuts' });
  },
  /** Touch & mouse gestures on an element: tap, doubleTap, longPress, swipeLeft/Right/Up/Down. */
  gestures(el, handlers = {}) {
    let start = null, timer = 0, lastTap = 0, moved = false;
    const down = (e) => {
      start = { x: e.clientX, y: e.clientY, t: performance.now() };
      moved = false;
      if (handlers.longPress) timer = setTimeout(() => { if (!moved) { handlers.longPress(e); start = null; } }, 500);
    };
    const move = (e) => { if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 10) { moved = true; clearTimeout(timer); } };
    const up = (e) => {
      clearTimeout(timer);
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y, dt = performance.now() - start.t;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 50 && dt < 600) {
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'swipeRight' : 'swipeLeft') : dy > 0 ? 'swipeDown' : 'swipeUp';
        handlers[dir]?.(e);
      } else if (!moved && dt < 400) {
        const now = performance.now();
        if (handlers.doubleTap && now - lastTap < 300) { handlers.doubleTap(e); lastTap = 0; } else { lastTap = now; handlers.tap?.(e); }
      }
    };
    const cancel = () => { clearTimeout(timer); start = null; };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', cancel);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', cancel);
    };
  },
};
input.shortcut('?', () => input.help(), 'Show keyboard shortcuts');

// =====================================================================================
// theme + chart
// =====================================================================================
export const theme = {
  get: (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
  set: (name, value) => document.documentElement.style.setProperty(name, value),
  colors() {
    const names = ['--color-primary', '--color-secondary', '--color-accent', '--color-success', '--color-warning', '--color-danger'];
    const list = names.map(theme.get).filter(Boolean);
    return list.length ? list : ['#6ea8fe', '#c084fc', '#f472b6', '#34d399', '#fbbf24', '#f87171'];
  },
};

function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function chartHost(el, render) {
  if (!el) return render(560);
  const draw = () => el.replaceChildren(render(Math.max(220, el.clientWidth || 560)));
  draw();
  if ('ResizeObserver' in window && !el.__akChart) {
    let last = el.clientWidth;
    el.__akChart = new ResizeObserver(() => { if (Math.abs(el.clientWidth - last) > 8) { last = el.clientWidth; draw(); } });
    el.__akChart.observe(el);
  }
  el.__akRedraw = draw;
  return el;
}

export const chart = {
  /** Line/area chart. series: [{ name, values: [n...] }], labels: ['Mon', ...] */
  line(el, { series = [], labels = [], height = 200, format = (v) => fmt.compact(v), area = true, title = 'Line chart' } = {}) {
    return chartHost(el, (w) => {
      const colors = theme.colors();
      const pad = { l: 40, r: 12, t: 12, b: 24 };
      const n = Math.max(1, ...series.map((s) => s.values.length));
      const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
      const x = (i) => pad.l + (n === 1 ? (w - pad.l - pad.r) / 2 : (i / (n - 1)) * (w - pad.l - pad.r));
      const y = (v) => pad.t + (1 - v / max) * (height - pad.t - pad.b);
      const svg = h('svg', { viewBox: `0 0 ${w} ${height}`, width: '100%', height, class: 'ak-chart', role: 'img', 'aria-label': `${title}: ${series.map((s) => `${s.name} latest ${format(s.values.at(-1) ?? 0)}`).join(', ')}` });
      const defs = h('defs');
      svg.appendChild(defs);
      for (let k = 0; k <= 3; k++) {
        const v = (max / 3) * k;
        svg.appendChild(h('line', { x1: pad.l, x2: w - pad.r, y1: y(v), y2: y(v), class: 'ak-grid' }));
        svg.appendChild(h('text', { x: pad.l - 6, y: y(v) + 4, 'text-anchor': 'end', class: 'ak-axis' }, format(v)));
      }
      const step = Math.ceil(labels.length / Math.max(2, Math.floor(w / 70)));
      labels.forEach((lb, i) => { if (i % step === 0 || i === labels.length - 1) svg.appendChild(h('text', { x: x(i), y: height - 6, 'text-anchor': 'middle', class: 'ak-axis' }, lb)); });
      series.forEach((s, si) => {
        const c = s.color || colors[si % colors.length];
        const pts = s.values.map((v, i) => [x(i), y(v)]);
        if (!pts.length) return;
        const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
        if (area && si === 0) {
          const gid = `ak-g-${Math.random().toString(36).slice(2, 7)}`;
          defs.appendChild(h('linearGradient', { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { offset: '0%', 'stop-color': c, 'stop-opacity': 0.28 }), h('stop', { offset: '100%', 'stop-color': c, 'stop-opacity': 0 })));
          svg.appendChild(h('path', { d: `${d}L${pts.at(-1)[0]},${y(0)}L${pts[0][0]},${y(0)}Z`, fill: `url(#${gid})` }));
        }
        svg.appendChild(h('path', { d, fill: 'none', stroke: c, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
        pts.forEach((p, i) => svg.appendChild(h('circle', { cx: p[0], cy: p[1], r: i === pts.length - 1 ? 3.5 : 2.5, fill: c, class: i === pts.length - 1 ? '' : 'ak-dot' }, h('title', {}, `${s.name || ''} ${labels[i] ?? ''}: ${format(s.values[i])}`))));
      });
      return svg;
    });
  },
  /** Bar chart. items: [{ label, value }] */
  bar(el, { items = [], height = 200, format = (v) => fmt.compact(v), title = 'Bar chart' } = {}) {
    return chartHost(el, (w) => {
      const colors = theme.colors();
      const pad = { l: 8, r: 8, t: 18, b: 26 };
      const max = niceMax(Math.max(0, ...items.map((i) => i.value)));
      const bw = (w - pad.l - pad.r) / Math.max(1, items.length);
      const svg = h('svg', { viewBox: `0 0 ${w} ${height}`, width: '100%', height, class: 'ak-chart', role: 'img', 'aria-label': `${title}: ${items.map((i) => `${i.label} ${format(i.value)}`).join(', ')}` });
      items.forEach((it, i) => {
        const bh = (it.value / max) * (height - pad.t - pad.b);
        const x = pad.l + i * bw + bw * 0.18;
        const y0 = height - pad.b - bh;
        svg.appendChild(h('rect', { x, y: y0, width: bw * 0.64, height: Math.max(0, bh), rx: Math.min(6, bw * 0.2), fill: it.color || colors[0], opacity: 0.92 }, h('title', {}, `${it.label}: ${format(it.value)}`)));
        svg.appendChild(h('text', { x: x + bw * 0.32, y: y0 - 5, 'text-anchor': 'middle', class: 'ak-axis ak-value' }, format(it.value)));
        const label = String(it.label);
        svg.appendChild(h('text', { x: x + bw * 0.32, y: height - 8, 'text-anchor': 'middle', class: 'ak-axis' }, label.length > 10 ? `${label.slice(0, 9)}…` : label));
      });
      return svg;
    });
  },
  /** Donut chart with legend. items: [{ label, value }] */
  donut(el, { items = [], size = 160, center = '', format = (v) => fmt.compact(v), title = 'Donut chart' } = {}) {
    const colors = theme.colors();
    const total = items.reduce((a, b) => a + (b.value || 0), 0) || 1;
    const r = 15.9155;
    const svg = h('svg', { viewBox: '0 0 42 42', width: size, height: size, class: 'ak-donut', role: 'img', 'aria-label': `${title}: ${items.map((i) => `${i.label} ${Math.round((i.value / total) * 100)}%`).join(', ')}` });
    svg.appendChild(h('circle', { cx: 21, cy: 21, r, fill: 'none', class: 'ak-donut-track', 'stroke-width': 5 }));
    let offset = 25;
    items.forEach((it, i) => {
      const pct = (it.value / total) * 100;
      svg.appendChild(h('circle', { cx: 21, cy: 21, r, fill: 'none', stroke: it.color || colors[i % colors.length], 'stroke-width': 5, 'stroke-dasharray': `${pct} ${100 - pct}`, 'stroke-dashoffset': offset }, h('title', {}, `${it.label}: ${format(it.value)}`)));
      offset -= pct;
    });
    if (center) svg.appendChild(h('text', { x: 21, y: 22.5, 'text-anchor': 'middle', class: 'ak-donut-center' }, center));
    const node = h('div', { class: 'ak-donut-wrap' }, svg, h('ul', { class: 'ak-legend' }, items.map((it, i) => h('li', {}, h('span', { class: 'ak-swatch', style: { background: it.color || colors[i % colors.length] } }), `${it.label} `, h('b', {}, format(it.value))))));
    if (el) el.replaceChildren(node);
    return el || node;
  },
  /** Inline sparkline SVG. */
  spark(values = [], { width = 96, height = 28, color } = {}) {
    const c = color || theme.colors()[0];
    const max = Math.max(...values, 1), min = Math.min(...values, 0);
    const pts = values.map((v, i) => `${((i / Math.max(1, values.length - 1)) * width).toFixed(1)},${(height - ((v - min) / (max - min || 1)) * (height - 4) - 2).toFixed(1)}`);
    return h('svg', { viewBox: `0 0 ${width} ${height}`, width, height, class: 'ak-spark', 'aria-hidden': 'true' }, h('polyline', { points: pts.join(' '), fill: 'none', stroke: c, 'stroke-width': 1.8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  },
};

// =====================================================================================
// api — secure connector proxy
// =====================================================================================
export class ApiError extends Error {
  constructor(status, message, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}
const proxyBase = () => (window.SMARTAI_PROXY_BASE ? new URL(window.SMARTAI_PROXY_BASE) : new URL('__proxy/', BASE));

/** api('weather').get('/v1/forecast', { query: { city: 'Paris' } }) — the studio adds the secret key server-side. */
export function api(connector) {
  const call = async (method, path, { query, body, headers = {} } = {}) => {
    const url = new URL(`${encodeURIComponent(connector)}/${String(path).replace(/^\//, '')}`, proxyBase());
    for (const [k, v] of Object.entries(query || {})) if (v != null) url.searchParams.set(k, v);
    let res;
    try {
      res = await fetch(url, { method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body !== undefined ? JSON.stringify(body) : undefined });
    } catch {
      throw new ApiError(0, navigator.onLine ? `Could not reach the ${connector} connection` : 'You are offline');
    }
    const type = res.headers.get('content-type') || '';
    const data = type.includes('json') ? await res.json().catch(() => null) : await res.text();
    if (!res.ok) throw new ApiError(res.status, (data && data.error) || `${connector} request failed (${res.status})`, data);
    return data;
  };
  return {
    get: (p, o) => call('GET', p, o),
    post: (p, body, o = {}) => call('POST', p, { ...o, body }),
    put: (p, body, o = {}) => call('PUT', p, { ...o, body }),
    patch: (p, body, o = {}) => call('PATCH', p, { ...o, body }),
    delete: (p, o) => call('DELETE', p, o),
  };
}

// =====================================================================================
// eco — cross-app ecosystem
// =====================================================================================
const ecoBase = new URL('__eco/', BASE);
async function ecoFetch(path, opts = {}) {
  const res = await fetch(new URL(path, ecoBase), { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || 'Ecosystem request failed', data);
  return data;
}
let ecoAvailable = null;
export const eco = {
  async available() {
    if (ecoAvailable === null) ecoAvailable = await fetch(new URL('ping', ecoBase)).then((r) => r.ok).catch(() => false);
    return ecoAvailable;
  },
  publish: (topic, data) => ecoFetch('publish', { method: 'POST', body: JSON.stringify({ topic, data }) }),
  put: (collection, record) => ecoFetch(`c/${encodeURIComponent(collection)}`, { method: 'POST', body: JSON.stringify(record) }),
  list: (collection, { limit = 200, since } = {}) => ecoFetch(`c/${encodeURIComponent(collection)}?limit=${limit}${since ? `&since=${encodeURIComponent(since)}` : ''}`).then((d) => d.records || []),
  remove: (collection, id) => ecoFetch(`c/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  collections: () => ecoFetch('collections').then((d) => d.collections || []),
  /** Subscribe to topics (array) — fn({ topic, data, from, at }). Returns unsubscribe. */
  on(topics, fn) {
    const es = new EventSource(new URL(`stream?topics=${encodeURIComponent([].concat(topics).join(','))}`, ecoBase));
    es.addEventListener('eco', (e) => { try { fn(JSON.parse(e.data)); } catch { /* ignore */ } });
    return () => es.close();
  },
};

// =====================================================================================
// auto — Automation & Agent control panel
// =====================================================================================
const autoBase = new URL('__auto/', BASE);
async function autoFetch(path, opts = {}) {
  const res = await fetch(new URL(path, autoBase), { ...opts, headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || 'Automation request failed', data);
  return data;
}
export const auto = {
  info: () => autoFetch('info'),
  runs: ({ limit = 30 } = {}) => autoFetch(`runs?limit=${limit}`).then((d) => d.runs || []),
  setActive: (active) => autoFetch('active', { method: 'POST', body: JSON.stringify({ active }) }),
  runNow: (payload = {}) => autoFetch('run', { method: 'POST', body: JSON.stringify({ payload }) }),
  on(fn) {
    const es = new EventSource(new URL('stream', autoBase));
    es.addEventListener('auto', (e) => { try { fn(JSON.parse(e.data)); } catch { /* ignore */ } });
    return () => es.close();
  },
  /** Render a complete control panel (status, toggle, run now, stats, run log) into el. */
  async mountPanel(el, { title } = {}) {
    const root = h('div', { class: 'ak-auto' });
    mount(el, root);
    let info = null, runs = [];
    const refresh = async () => {
      try {
        [info, runs] = await Promise.all([auto.info(), auto.runs({ limit: 40 })]);
        draw();
      } catch (err) {
        mount(root, ui.empty({ icon: 'plug', title: 'Automation service unavailable', text: err.message }));
      }
    };
    const draw = () => {
      const ok = runs.filter((r) => r.status === 'success').length;
      const days = [...Array(7)].map((_, i) => fmt.dayKey(Date.now() - (6 - i) * 864e5));
      const perDay = days.map((d) => runs.filter((r) => fmt.dayKey(r.startedAt) === d).length);
      const toggle = h('button', { class: `ak-switch ${info.active ? 'on' : ''}`, role: 'switch', 'aria-checked': String(info.active), 'aria-label': 'Worker active', onclick: async () => {
        try { info = await auto.setActive(!info.active); draw(); ui.toast(info.active ? 'Worker activated' : 'Worker paused'); } catch (err) { ui.toast(err.message, { type: 'error' }); }
      } }, h('span'));
      const chartBox = h('div', { class: 'ak-auto-chart' });
      mount(root,
        h('header', { class: 'ak-auto-head' },
          h('div', {}, h('h1', {}, title || info.name), h('p', {}, info.description || '')),
          h('div', { class: 'ak-auto-actions' }, toggle, h('button', { class: 'ak-btn ak-btn-primary', onclick: async () => {
            try { await auto.runNow(); ui.toast('Run started'); setTimeout(refresh, 800); } catch (err) { ui.toast(err.message, { type: 'error' }); }
          } }, ui.icon('play', { size: 16 }), ' Run now'))),
        !info.approved ? h('div', { class: 'ak-auto-warn' }, ui.icon('shield-alert', { size: 18 }), ' Waiting for approval in Smart AI Studio before it can run on its own.') : null,
        h('section', { class: 'ak-auto-stats' },
          stat('Status', info.active ? 'Active' : 'Paused'),
          stat('Trigger', info.triggerLabel || info.trigger?.type || '—'),
          stat('Next run', info.nextRun ? fmt.relative(info.nextRun) : '—'),
          stat('Success rate', runs.length ? fmt.percent(ok / runs.length) : '—')),
        h('section', { class: 'ak-card' }, h('h2', {}, 'Runs — last 7 days'), chartBox),
        h('section', { class: 'ak-card' }, h('h2', {}, 'Run log'),
          runs.length ? h('ol', { class: 'ak-runs' }, runs.map(runItem)) : ui.empty({ icon: 'clock', title: 'No runs yet', text: 'Runs appear here as the worker operates.' })));
      chart.bar(chartBox, { items: days.map((d, i) => ({ label: d.slice(5), value: perDay[i] })), height: 150, title: 'Runs per day' });
    };
    const stat = (label, value) => h('div', { class: 'ak-stat' }, h('span', {}, label), h('b', {}, value));
    const runItem = (r) => h('li', { class: `ak-run ak-run-${r.status}` },
      h('details', {},
        h('summary', {}, h('span', { class: 'ak-dot-status' }), h('b', {}, r.status), ` · ${fmt.datetime(r.startedAt)} · ${r.trigger || 'manual'}`, r.ms ? ` · ${fmt.duration(r.ms)}` : ''),
        r.error ? h('p', { class: 'ak-run-error' }, r.error) : null,
        h('ol', { class: 'ak-steps' }, (r.steps || []).map((s) => h('li', {}, h('b', {}, `${s.name || s.id}: `), s.status, s.error ? ` — ${s.error}` : '', s.preview ? h('pre', {}, s.preview) : null)))));
    await refresh();
    auto.on(() => refresh());
    return { refresh };
  },
};

window.addEventListener('error', (e) => debugState.errors.push(e.message));
export default { store, router, remember, ui, h, mount, fmt, uid, input, chart, theme, api, eco, auto, appId, isTouch, reducedMotion };
