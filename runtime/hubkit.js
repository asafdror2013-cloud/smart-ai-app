// HubKit — turns a Smart AI Studio app into a complete business Command Center.
//
//   import { createHub } from 'hubkit';
//   import config from './hub.config.js';
//   const hub = await createHub(config, { mount: '#app' });
//
// From one declarative config it renders: dashboard (KPIs, trends, charts), CRUD for every entity
// with relations, search, filters, CSV import/export, role-based access with PIN sign-in, audit log,
// automated workflows (on create/update/delete or on a schedule), reports, notifications, an
// operations console (health, storage, backup/restore) and team management. Data stays offline-first
// in AppKit's store; with the studio's ecosystem it can also exchange records with automations.
import { store, router, ui, h, mount, fmt, uid, input, chart, api, eco, appId } from 'appkit';

const SYS = { users: '_users', audit: '_audit', notes: '_notes', wflog: '_wflog' };
const FIELD_TYPES = new Set(['text', 'longtext', 'email', 'phone', 'url', 'number', 'money', 'percent', 'date', 'datetime', 'bool', 'select', 'ref', 'rating', 'color', 'tags']);
const DEFAULT_ROLES = {
  owner: { label: 'Owner', can: ['*'] },
  manager: { label: 'Manager', can: ['*:read', '*:create', '*:update', '*:export', 'reports:read', 'workflows:manage', 'audit:read', 'ops:read'] },
  staff: { label: 'Staff', can: ['*:read', '*:create', '*:update'] },
  viewer: { label: 'Viewer', can: ['*:read', 'reports:read'] },
};

// -------------------------------------------------------------------------------------
// Config normalisation
// -------------------------------------------------------------------------------------
function titleCase(s) {
  return String(s).replace(/[_-]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalize(config) {
  const cfg = { name: 'Command Center', icon: 'layout-dashboard', currency: 'USD', lockAfterMinutes: 30, eco: true, workflows: [], pages: [], ...config };
  cfg.roles = config.roles && Object.keys(config.roles).length ? config.roles : DEFAULT_ROLES;
  if (!cfg.roles.owner) cfg.roles = { owner: { label: 'Owner', can: ['*'] }, ...cfg.roles };
  cfg.entities = {};
  for (const [key, e] of Object.entries(config.entities || {})) {
    if (!/^[a-z][a-zA-Z0-9]*$/.test(key)) throw new Error(`HubKit: entity key "${key}" must be camelCase letters`);
    const fields = {};
    for (const [fk, f] of Object.entries(e.fields || {})) {
      const def = typeof f === 'string' ? { type: f } : { ...f };
      def.type = FIELD_TYPES.has(def.type) ? def.type : 'text';
      def.label = def.label || titleCase(fk);
      if (def.type === 'select') def.options = (def.options || []).map((o) => (typeof o === 'string' ? { value: o, label: titleCase(o) } : { label: titleCase(o.value), ...o }));
      fields[fk] = def;
    }
    const fieldKeys = Object.keys(fields);
    cfg.entities[key] = {
      key,
      label: e.label || titleCase(key),
      singular: e.singular || (e.label || titleCase(key)).replace(/ies$/, 'y').replace(/s$/, ''),
      icon: e.icon || 'folder',
      fields,
      display: e.display && fields[e.display] ? e.display : fieldKeys.find((k) => fields[k].type === 'text') || fieldKeys[0],
      columns: (e.columns || fieldKeys.filter((k) => !['longtext', 'tags'].includes(fields[k].type)).slice(0, 5)).filter((k) => fields[k]),
      searchable: (e.searchable || fieldKeys.filter((k) => ['text', 'longtext', 'email', 'phone', 'tags'].includes(fields[k].type))).filter((k) => fields[k]),
      dateField: e.dateField && fields[e.dateField] ? e.dateField : 'createdAt',
      seed: e.seed || [],
      sort: e.sort || null,
    };
  }
  if (!Object.keys(cfg.entities).length) throw new Error('HubKit: config.entities is empty');
  const first = Object.values(cfg.entities)[0];
  cfg.dashboard = config.dashboard || {
    kpis: Object.values(cfg.entities).slice(0, 4).map((e) => ({ label: e.label, entity: e.key, metric: 'count' })),
    charts: [{ type: 'line', title: `New ${first.label.toLowerCase()} (30 days)`, entity: first.key, groupBy: 'createdAt:day', metric: 'count' }],
  };
  cfg.workflows = (cfg.workflows || []).map((w, i) => ({ id: w.id || `wf${i + 1}`, enabled: true, ...w }));
  return cfg;
}

// -------------------------------------------------------------------------------------
// Helpers
// -------------------------------------------------------------------------------------
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const initials = (name) => String(name || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || '?';
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const dayKey = (d) => fmt.dayKey(d);

function permMatch(pattern, perm) {
  if (pattern === '*' || pattern === perm) return true;
  const [pe, pa] = pattern.split(':');
  const [e, a] = perm.split(':');
  return (pe === '*' || pe === e) && (pa === '*' || pa === a);
}

function compare(value, op, target, previous) {
  const num = (v) => (v === '' || v == null ? NaN : Number(v));
  switch (op) {
    case '=': case '==': return String(value ?? '') === String(target ?? '');
    case '!=': return String(value ?? '') !== String(target ?? '');
    case '>': return num(value) > num(target);
    case '>=': return num(value) >= num(target);
    case '<': return num(value) < num(target);
    case '<=': return num(value) <= num(target);
    case 'contains': return String(value ?? '').toLowerCase().includes(String(target ?? '').toLowerCase());
    case 'empty': return value == null || value === '' || (Array.isArray(value) && !value.length);
    case 'not_empty': return !(value == null || value === '' || (Array.isArray(value) && !value.length));
    case 'changed': return previous !== undefined && JSON.stringify(previous) !== JSON.stringify(value);
    case 'before_today': return Boolean(value) && new Date(value) < startOfDay(new Date());
    case 'within_days': return Boolean(value) && (new Date(value) - Date.now()) / 864e5 <= Number(target) && new Date(value) >= startOfDay(new Date());
    default: return false;
  }
}

/** condition: { field, op, value } | { all: [...] } | { any: [...] } */
function test(cond, record, previous) {
  if (!cond) return true;
  if (cond.all) return cond.all.every((c) => test(c, record, previous));
  if (cond.any) return cond.any.some((c) => test(c, record, previous));
  return compare(record?.[cond.field], cond.op || '=', resolveValue(cond.value), previous?.[cond.field]);
}

function resolveValue(v) {
  if (typeof v !== 'string') return v;
  const m = v.match(/^\{\{\s*today\s*([+-]\s*\d+)?\s*\}\}$/);
  if (m) { const d = startOfDay(new Date()); d.setDate(d.getDate() + Number((m[1] || '0').replace(/\s/g, ''))); return dayKey(d); }
  if (v === '{{now}}') return new Date().toISOString();
  return v;
}

function template(str, ctx) {
  if (typeof str !== 'string') return str;
  return str.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, expr) => {
    const t = expr.match(/^today\s*([+-]\s*\d+)?$/);
    if (t) return resolveValue(`{{${expr}}}`);
    if (expr === 'now') return new Date().toISOString();
    const path = expr.split('.');
    let v = path[0] in ctx ? ctx : ctx.record || {};
    for (const p of path) v = v?.[p];
    return v == null ? '' : String(v);
  });
}

// -------------------------------------------------------------------------------------
// createHub
// -------------------------------------------------------------------------------------
export async function createHub(rawConfig, { mount: target = '#app' } = {}) {
  const cfg = normalize(rawConfig);
  const root = typeof target === 'string' ? document.querySelector(target) : target;
  if (!root) throw new Error(`HubKit: mount target ${target} not found`);
  await store.ready;
  document.documentElement.classList.add('hk-root');

  const users = store.collection(SYS.users);
  const audit = store.collection(SYS.audit);
  const notes = store.collection(SYS.notes);
  const wflog = store.collection(SYS.wflog);
  const sessKey = `hub:${appId}:session`;
  let user = null;
  let lockTimer = 0;
  let wfDepth = 0;
  let live = null; // current live-updating view renderer

  // ---- seed sample data once ----
  if (!store.kv.get('hub:seeded')) {
    for (const e of Object.values(cfg.entities)) {
      const col = store.collection(e.key);
      if (!col.count()) for (const row of e.seed) await col.add({ ...row });
    }
    await store.kv.set('hub:seeded', true);
  }

  const hub = {
    config: cfg,
    get user() { return user; },
    can(perm) {
      if (!user) return false;
      const role = cfg.roles[user.role] || { can: [] };
      return role.can.some((p) => permMatch(p, perm));
    },
    entity(key) {
      const e = cfg.entities[key];
      if (!e) throw new Error(`Unknown entity ${key}`);
      const col = store.collection(key);
      return {
        meta: e,
        list: () => col.all(),
        get: (id) => col.get(id),
        create: async (values, { silent = false } = {}) => {
          if (!silent && !hub.can(`${key}:create`)) throw new Error('You do not have permission to create this');
          const rec = await col.add(applyDefaults(e, values));
          await logAudit('create', key, rec, `Created ${e.singular} “${displayOf(e, rec)}”`);
          await runWorkflows(key, 'create', rec);
          publish(key, 'created', rec);
          return rec;
        },
        update: async (id, patch, { silent = false } = {}) => {
          if (!silent && !hub.can(`${key}:update`)) throw new Error('You do not have permission to edit this');
          const prev = col.get(id);
          if (!prev) return null;
          const rec = await col.update(id, patch);
          const changed = Object.keys(patch).filter((k) => JSON.stringify(prev[k]) !== JSON.stringify(rec[k]));
          if (changed.length) {
            await logAudit('update', key, rec, `Updated ${e.singular} “${displayOf(e, rec)}” (${changed.map((k) => e.fields[k]?.label || k).join(', ')})`, Object.fromEntries(changed.map((k) => [k, [prev[k], rec[k]]])));
            await runWorkflows(key, 'update', rec, prev);
            publish(key, 'updated', rec);
          }
          return rec;
        },
        remove: async (id) => {
          if (!hub.can(`${key}:delete`)) throw new Error('You do not have permission to delete this');
          const prev = col.get(id);
          if (!prev) return false;
          await col.remove(id);
          await logAudit('delete', key, prev, `Deleted ${e.singular} “${displayOf(e, prev)}”`);
          await runWorkflows(key, 'delete', prev, prev);
          publish(key, 'deleted', prev);
          return true;
        },
      };
    },
    notify,
    go: (path) => router.go(path),
    metric: computeKpi,
    refresh: () => live?.(),
    logout,
  };
  window.__HUBKIT = { appId, entities: Object.keys(cfg.entities), workflows: cfg.workflows.map((w) => w.id), get user() { return user?.name || null; } };

  function applyDefaults(e, values) {
    const out = { ...values };
    for (const [k, f] of Object.entries(e.fields)) {
      if (out[k] === undefined && f.default !== undefined) out[k] = typeof f.default === 'function' ? f.default() : resolveValue(f.default);
    }
    return out;
  }

  function displayOf(e, rec) {
    if (!rec) return '—';
    const v = rec[e.display];
    return v == null || v === '' ? `${e.singular} ${String(rec.id).slice(-4)}` : String(v);
  }

  async function logAudit(action, entity, rec, summary, changes) {
    await audit.add({ action, entity, recordId: rec?.id, summary, changes: changes || null, user: user?.name || 'system', userId: user?.id || null });
    const all = audit.all();
    if (all.length > 2000) for (const old of all.slice(0, all.length - 2000)) await audit.remove(old.id);
  }

  async function notify(message, { level = 'info', link = '' } = {}) {
    await notes.add({ message, level, link, read: false });
    ui.toast(message, { type: level === 'error' ? 'error' : level === 'success' ? 'success' : 'info' });
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(cfg.name, { body: message }); } catch { /* some platforms need SW notifications */ }
    }
    paintBell();
  }

  function publish(entity, event, rec) {
    if (!cfg.eco) return;
    eco.available().then((ok) => ok && eco.publish(`hub.${appId}.${entity}.${event}`, { id: rec.id, summary: displayOf(cfg.entities[entity], rec) }).catch(() => {}));
  }

  // ---- workflows ----
  function wfEnabled(w) {
    const v = store.kv.get(`wf:${w.id}:enabled`);
    return v === null ? w.enabled !== false : Boolean(v);
  }

  async function runActions(w, rec, entityKey) {
    const ctx = { record: rec || {}, ...(rec || {}), user: user || {}, entity: cfg.entities[entityKey] || {} };
    const results = [];
    for (const a of w.then || []) {
      try {
        if (a.action === 'notify') {
          await notify(template(a.message || w.name, ctx), { level: a.level || 'info', link: rec && entityKey ? `/e/${entityKey}/${rec.id}` : '' });
        } else if (a.action === 'set' && rec && entityKey) {
          await hub.entity(entityKey).update(rec.id, { [a.field]: resolveValue(template(a.value, ctx)) }, { silent: true });
        } else if (a.action === 'create' && a.entity) {
          const values = Object.fromEntries(Object.entries(a.values || {}).map(([k, v]) => [k, resolveValue(template(v, ctx))]));
          if (a.link && rec) values[a.link] = rec.id;
          await hub.entity(a.entity).create(values, { silent: true });
        } else if (a.action === 'webhook' && a.connector) {
          const body = JSON.parse(template(JSON.stringify(a.body || { record: '{{id}}' }), ctx));
          await api(a.connector)[String(a.method || 'post').toLowerCase()](a.path || '/', body);
        } else if (a.action === 'eco') {
          if (await eco.available()) await eco.publish(a.topic || `hub.${appId}.workflow`, { workflow: w.name, record: rec || null });
        } else if (typeof a.run === 'function') {
          await a.run(rec, hub);
        }
        results.push({ action: a.action || 'custom', ok: true });
      } catch (err) {
        results.push({ action: a.action || 'custom', ok: false, error: err.message });
      }
    }
    const failed = results.find((r) => !r.ok);
    await wflog.add({ workflowId: w.id, name: w.name, recordId: rec?.id || null, entity: entityKey || null, status: failed ? 'failed' : 'success', results, error: failed?.error || null });
    const logs = wflog.all();
    if (logs.length > 1000) for (const old of logs.slice(0, logs.length - 1000)) await wflog.remove(old.id);
  }

  async function runWorkflows(entityKey, event, rec, prev) {
    if (wfDepth > 2) return;
    wfDepth++;
    try {
      for (const w of cfg.workflows) {
        const when = w.when || {};
        if (!wfEnabled(w) || when.every || when.entity !== entityKey || (when.event || 'create') !== event) continue;
        if (!test(when.condition, rec, event === 'update' ? prev : undefined)) continue;
        await runActions(w, rec, entityKey);
      }
    } finally {
      wfDepth--;
    }
  }

  const PERIODS = { hour: 36e5, day: 864e5, week: 6048e5 };
  async function runScheduled(force = null) {
    for (const w of cfg.workflows) {
      const when = w.when || {};
      if (!when.every || (!force && !wfEnabled(w))) continue;
      if (force && w.id !== force) continue;
      const last = Number(store.kv.get(`wf:${w.id}:last`) || 0);
      if (!force && Date.now() - last < (PERIODS[when.every] || PERIODS.day)) continue;
      await store.kv.set(`wf:${w.id}:last`, Date.now());
      if (when.entity) {
        const matches = store.collection(when.entity).filter((r) => test(when.condition, r));
        for (const r of matches.slice(0, 200)) await runActions(w, r, when.entity);
        if (!matches.length && force) await wflog.add({ workflowId: w.id, name: w.name, status: 'success', results: [], note: 'No matching records' });
      } else await runActions(w, null, null);
    }
  }

  // ---- KPI math ----
  function recordsFor(spec) {
    const e = cfg.entities[spec.entity];
    if (!e) return [];
    return store.collection(spec.entity).filter((r) => test(spec.filter, r));
  }
  function aggregate(list, metric = 'count', field) {
    if (metric === 'count') return list.length;
    const vals = list.map((r) => Number(r[field])).filter((v) => Number.isFinite(v));
    if (!vals.length) return 0;
    if (metric === 'sum') return vals.reduce((a, b) => a + b, 0);
    if (metric === 'avg') return vals.reduce((a, b) => a + b, 0) / vals.length;
    if (metric === 'min') return Math.min(...vals);
    if (metric === 'max') return Math.max(...vals);
    return list.length;
  }
  function computeKpi(spec) {
    const e = cfg.entities[spec.entity];
    const list = recordsFor(spec);
    const dateField = spec.dateField || e?.dateField || 'createdAt';
    const value = aggregate(list, spec.metric, spec.field);
    const now = Date.now();
    const inRange = (r, from, to) => { const t = new Date(r[dateField] || r.createdAt).getTime(); return t >= from && t < to; };
    const cur = aggregate(list.filter((r) => inRange(r, now - 30 * 864e5, now + 864e5)), spec.metric, spec.field);
    const prev = aggregate(list.filter((r) => inRange(r, now - 60 * 864e5, now - 30 * 864e5)), spec.metric, spec.field);
    const trend = prev ? (cur - prev) / Math.abs(prev) : null;
    const spark = [...Array(14)].map((_, i) => {
      const from = startOfDay(now - (13 - i) * 864e5).getTime();
      return aggregate(list.filter((r) => inRange(r, from, from + 864e5)), spec.metric === 'count' ? 'count' : 'sum', spec.field);
    });
    return { value, trend, spark };
  }
  const formatValue = (v, format) => (format === 'money' ? fmt.currency(v, cfg.currency) : format === 'percent' ? fmt.percent(v, 1) : Number.isInteger(v) ? fmt.number(v) : fmt.number(v, { maximumFractionDigits: 2 }));

  function groupSeries(spec) {
    const list = recordsFor(spec);
    const [field, bucket] = String(spec.groupBy || 'createdAt:day').split(':');
    if (bucket) {
      const days = spec.days || (bucket === 'month' ? 365 : bucket === 'week' ? 84 : 30);
      const keys = [];
      const labels = [];
      const map = new Map();
      for (let i = days - 1; i >= 0; i--) {
        const d = startOfDay(Date.now() - i * 864e5);
        let k;
        if (bucket === 'month') k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        else if (bucket === 'week') { const w = new Date(d); w.setDate(d.getDate() - d.getDay()); k = dayKey(w); } else k = dayKey(d);
        if (!map.has(k)) { map.set(k, []); keys.push(k); labels.push(bucket === 'month' ? fmt.date(d, { month: 'short' }) : fmt.date(d, { month: 'short', day: 'numeric' })); }
      }
      for (const r of list) {
        const d = new Date(r[field] || r.createdAt);
        let k;
        if (bucket === 'month') k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        else if (bucket === 'week') { const w = startOfDay(d); w.setDate(w.getDate() - w.getDay()); k = dayKey(w); } else k = dayKey(d);
        map.get(k)?.push(r);
      }
      return { labels, values: keys.map((k) => aggregate(map.get(k), spec.metric, spec.field)) };
    }
    const e = cfg.entities[spec.entity];
    const f = e?.fields[field];
    const groups = new Map();
    for (const r of list) {
      let k = r[field];
      if (f?.type === 'ref') k = displayOf(cfg.entities[f.to], store.collection(f.to).get(k));
      if (f?.type === 'select') k = f.options.find((o) => o.value === k)?.label || k;
      k = k == null || k === '' ? '—' : String(k);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    const items = [...groups].map(([label, rs]) => ({ label, value: aggregate(rs, spec.metric, spec.field) })).sort((a, b) => b.value - a.value).slice(0, spec.limit || 8);
    return { items };
  }

  // =====================================================================================
  // Authentication
  // =====================================================================================
  // The sign-in survives closing and reopening the hub until the auto-lock time has passed since the
  // last activity (0 = until signing out), so a quick return never asks for the PIN again.
  let lastSeenWrite = 0;
  function keepSession() {
    if (!user) return;
    const now = Date.now();
    if (now - lastSeenWrite < 15000) return;
    lastSeenWrite = now;
    try { localStorage.setItem(sessKey, JSON.stringify({ id: user.id, at: now })); } catch { /* storage disabled */ }
  }
  function storedSession() {
    try {
      const raw = localStorage.getItem(sessKey) || sessionStorage.getItem(sessKey);
      if (!raw) return null;
      const s = raw.startsWith('{') ? JSON.parse(raw) : { id: raw, at: Date.now() };
      if (cfg.lockAfterMinutes && Date.now() - (s.at || 0) > cfg.lockAfterMinutes * 60000) return null;
      return users.get(s.id) || null;
    } catch {
      return null;
    }
  }
  function resetLock() {
    clearTimeout(lockTimer);
    if (user && cfg.lockAfterMinutes) lockTimer = setTimeout(logout, cfg.lockAfterMinutes * 60000);
    keepSession();
  }
  addEventListener('pagehide', () => { lastSeenWrite = 0; keepSession(); });
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, resetLock, { passive: true }));

  function logout() {
    user = null;
    try { localStorage.removeItem(sessKey); sessionStorage.removeItem(sessKey); } catch { /* ignore */ }
    renderAuth();
  }

  async function signIn(u) {
    activePad?.dispose();
    user = u;
    lastSeenWrite = 0;
    await users.update(u.id, { lastLogin: new Date().toISOString() });
    resetLock();
    renderShell();
    router.go(location.hash.length > 2 ? location.hash.slice(1) : '/', { replace: true });
  }

  let activePad = null;
  function pinPad(onSubmit, { label = 'Enter PIN', confirmMode = false } = {}) {
    activePad?.dispose();
    let value = '';
    const dots = h('div', { class: 'hk-pin-dots', 'aria-live': 'polite' });
    const err = h('p', { class: 'hk-pin-error', role: 'alert' });
    const paint = () => { dots.replaceChildren(...[...Array(Math.max(4, value.length))].map((_, i) => h('span', { class: i < value.length ? 'on' : '' }))); };
    const press = (k) => {
      err.textContent = '';
      if (k === 'del') value = value.slice(0, -1);
      else if (k === 'ok') { if (value.length >= 4) onSubmit(value, (msg) => { err.textContent = msg; value = ''; paint(); }); else err.textContent = 'Use at least 4 digits'; } else if (value.length < 8) value += k;
      paint();
    };
    const keyHandler = (e) => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('ok'); };
    document.addEventListener('keydown', keyHandler);
    paint();
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'];
    const pad = h('div', { class: 'hk-pin' },
      h('p', { class: 'hk-pin-label' }, label), dots, err,
      h('div', { class: 'hk-pin-grid' }, keys.map((k) => h('button', { type: 'button', class: `hk-pin-key ${k === 'ok' ? 'ok' : ''}`, 'aria-label': k === 'del' ? 'Delete digit' : k === 'ok' ? (confirmMode ? 'Confirm' : 'Sign in') : k, onclick: () => press(k) }, k === 'del' ? ui.icon('delete') : k === 'ok' ? ui.icon('arrow-right') : k))));
    pad.dispose = () => { document.removeEventListener('keydown', keyHandler); if (activePad === pad) activePad = null; };
    activePad = pad;
    return pad;
  }

  function renderAuth() {
    live = null;
    const all = users.all();
    const brand = h('div', { class: 'hk-auth-brand' }, h('div', { class: 'hk-logo' }, ui.icon(cfg.icon, { size: 26 })), h('h1', {}, cfg.name), h('p', {}, all.length ? 'Sign in to your command center' : 'Set up your command center'));
    if (!all.length) {
      const name = h('input', { class: 'ak-input', placeholder: 'Your name', 'aria-label': 'Your name', autocomplete: 'name' });
      let firstPin = null;
      const box = h('div', { class: 'hk-auth-step' });
      const step1 = () => mount(box, h('label', { class: 'ak-label' }, 'Owner name', name), h('button', { class: 'ak-btn ak-btn-primary hk-wide', onclick: () => { if (name.value.trim()) step2(); else name.focus(); } }, 'Continue'));
      const step2 = () => {
        const pad = pinPad((pin, fail) => {
          if (!firstPin) { firstPin = pin; pad.dispose(); step3(); return; }
          fail('');
        }, { label: 'Choose a 4–8 digit PIN' });
        mount(box, pad);
      };
      const step3 = () => {
        const pad = pinPad(async (pin, fail) => {
          if (pin !== firstPin) { firstPin = null; pad.dispose(); ui.toast('PINs did not match — try again', { type: 'error' }); step2(); return; }
          pad.dispose();
          const salt = uid();
          const owner = await users.add({ name: name.value.trim(), role: 'owner', salt, pin: await sha256(`${salt}:${pin}`) });
          await logAudit('team', '_users', owner, `${owner.name} created the command center`);
          signIn(owner);
        }, { label: 'Confirm your PIN', confirmMode: true });
        mount(box, pad);
      };
      step1();
      mount(root, h('div', { class: 'hk-auth' }, h('div', { class: 'hk-auth-card' }, brand, box)));
      return;
    }
    const box = h('div', { class: 'hk-auth-step' });
    const choose = () => mount(box, h('div', { class: 'hk-user-grid' }, all.map((u) => h('button', { class: 'hk-user', onclick: () => askPin(u) }, h('span', { class: 'hk-avatar' }, initials(u.name)), h('b', {}, u.name), h('small', {}, cfg.roles[u.role]?.label || u.role)))));
    const askPin = (u) => {
      const pad = pinPad(async (pin, fail) => {
        if ((await sha256(`${u.salt}:${pin}`)) === u.pin) { pad.dispose(); signIn(u); } else fail('Wrong PIN');
      }, { label: `PIN for ${u.name}` });
      mount(box, h('button', { class: 'hk-back', onclick: () => { pad.dispose(); choose(); } }, ui.icon('chevron-left'), 'Switch user'), pad);
    };
    if (all.length === 1) askPin(all[0]); else choose();
    mount(root, h('div', { class: 'hk-auth' }, h('div', { class: 'hk-auth-card' }, brand, box)));
  }

  // =====================================================================================
  // Shell
  // =====================================================================================
  let main, bell, navEls = [];
  function navItems() {
    const items = [{ path: '/', label: 'Dashboard', icon: 'layout-dashboard' }];
    for (const e of Object.values(cfg.entities)) if (hub.can(`${e.key}:read`)) items.push({ path: `/e/${e.key}`, label: e.label, icon: e.icon });
    for (const p of cfg.pages) items.push({ path: `/p/${p.id}`, label: p.label, icon: p.icon || 'file-text' });
    if (hub.can('reports:read')) items.push({ path: '/reports', label: 'Reports', icon: 'chart-column', group: 'manage' });
    if (cfg.workflows.length && (hub.can('workflows:manage') || hub.can('workflows:read'))) items.push({ path: '/workflows', label: 'Workflows', icon: 'workflow', group: 'manage' });
    if (hub.can('audit:read')) items.push({ path: '/activity', label: 'Activity', icon: 'history', group: 'manage' });
    if (hub.can('team:manage')) items.push({ path: '/team', label: 'Team & roles', icon: 'users', group: 'manage' });
    if (hub.can('ops:read')) items.push({ path: '/ops', label: 'Operations', icon: 'activity', group: 'manage' });
    if (hub.can('settings:manage')) items.push({ path: '/settings', label: 'Settings', icon: 'settings', group: 'manage' });
    return items;
  }

  function renderShell() {
    const items = navItems();
    main = h('main', { class: 'hk-main', id: 'hk-main', tabindex: '-1' });
    bell = h('button', { class: 'ak-icon-btn hk-bell', 'aria-label': 'Notifications', onclick: openNotifications }, ui.icon('bell'));
    const side = h('nav', { class: 'hk-side', 'aria-label': 'Main' },
      h('a', { class: 'hk-brand', href: '#/' }, h('span', { class: 'hk-logo sm' }, ui.icon(cfg.icon, { size: 18 })), h('b', {}, cfg.name)),
      h('div', { class: 'hk-side-list' }, items.map((it) => navLink(it))));
    const mobileMain = items.filter((i) => !i.group).slice(0, 4);
    const bottom = h('nav', { class: 'hk-bottom', 'aria-label': 'Main' },
      mobileMain.map((it) => navLink(it, true)),
      h('button', { class: 'hk-tab', onclick: () => openMore(items) }, ui.icon('menu'), h('span', {}, 'More')));
    const top = h('header', { class: 'hk-top' },
      h('button', { class: 'hk-search-btn', onclick: openSearch, 'aria-label': 'Search everything' }, ui.icon('search', { size: 18 }), h('span', {}, 'Search'), h('kbd', {}, input.label('mod+k'))),
      h('div', { class: 'hk-top-actions' }, bell,
        h('button', { class: 'hk-me', onclick: openMe, 'aria-label': `Account: ${user.name}` }, h('span', { class: 'hk-avatar sm' }, initials(user.name)), h('span', { class: 'hk-me-name' }, user.name))));
    mount(root, h('div', { class: 'hk' }, side, h('div', { class: 'hk-body' }, top, main), bottom));
    navEls = [...root.querySelectorAll('[data-path]')];
    paintBell();
  }

  function navLink(it, tab = false) {
    return h('a', { href: `#${it.path}`, class: tab ? 'hk-tab' : 'hk-nav', 'data-path': it.path }, ui.icon(it.icon, { size: tab ? 22 : 18 }), h('span', {}, it.label));
  }

  function markNav(path) {
    for (const a of navEls) {
      const p = a.dataset.path;
      a.classList.toggle('active', p === '/' ? path === '/' : path.startsWith(p));
      if (a.classList.contains('active')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    }
  }

  function paintBell() {
    if (!bell) return;
    const unread = notes.count((n) => !n.read);
    bell.querySelector('.hk-badge')?.remove();
    if (unread) bell.appendChild(h('span', { class: 'hk-badge' }, unread > 9 ? '9+' : String(unread)));
  }

  function openMore(items) {
    const s = ui.sheet(h('div', { class: 'hk-more' }, items.map((it) => h('a', { href: `#${it.path}`, class: 'hk-more-item', onclick: () => s.close() }, ui.icon(it.icon), h('span', {}, it.label)))), { title: 'Menu' });
  }

  function openMe() {
    const s = ui.sheet(h('div', { class: 'hk-me-sheet' },
      h('div', { class: 'hk-me-card' }, h('span', { class: 'hk-avatar' }, initials(user.name)), h('div', {}, h('b', {}, user.name), h('small', {}, cfg.roles[user.role]?.label || user.role))),
      h('button', { class: 'ak-btn ak-btn-ghost hk-wide', onclick: () => { s.close(); logout(); } }, ui.icon('lock', { size: 16 }), ' Lock / switch user')), { title: 'Account' });
  }

  function openNotifications() {
    const list = notes.all({ desc: true, limit: 60 });
    const s = ui.sheet(list.length
      ? h('div', {}, h('button', { class: 'ak-btn ak-btn-ghost', onclick: async () => { for (const n of notes.filter((x) => !x.read)) await notes.update(n.id, { read: true }); paintBell(); s.close(); } }, 'Mark all read'),
        h('ul', { class: 'hk-notes' }, list.map((n) => h('li', { class: `hk-note ${n.read ? '' : 'unread'} lvl-${n.level}` },
          h('a', { href: n.link ? `#${n.link}` : '#/', onclick: async () => { await notes.update(n.id, { read: true }); paintBell(); s.close(); } }, h('span', {}, n.message), h('small', {}, fmt.relative(n.createdAt)))))))
      : ui.empty({ icon: 'bell', title: 'No notifications', text: 'Workflow alerts and updates show up here.' }), { title: 'Notifications' });
  }

  function openSearch() {
    const field = h('input', { class: 'ak-input', placeholder: 'Search records…', 'aria-label': 'Search records', type: 'search' });
    const results = h('ul', { class: 'hk-results' });
    const s = ui.sheet(h('div', {}, field, results), { title: 'Search' });
    const run = () => {
      const q = field.value.trim().toLowerCase();
      const out = [];
      if (q) for (const e of Object.values(cfg.entities)) {
        if (!hub.can(`${e.key}:read`)) continue;
        for (const r of store.collection(e.key).all()) {
          if (e.searchable.some((k) => String(r[k] ?? '').toLowerCase().includes(q)) || displayOf(e, r).toLowerCase().includes(q)) out.push({ e, r });
          if (out.length > 40) break;
        }
      }
      results.replaceChildren(...out.map(({ e, r }) => h('li', {}, h('a', { href: `#/e/${e.key}/${r.id}`, onclick: () => s.close() }, ui.icon(e.icon, { size: 16 }), h('span', {}, displayOf(e, r)), h('small', {}, e.singular)))));
      if (q && !out.length) results.replaceChildren(h('li', { class: 'hk-muted' }, 'No matches'));
    };
    field.addEventListener('input', ui.debounce(run, 120));
    setTimeout(() => field.focus(), 50);
  }

  // =====================================================================================
  // Views
  // =====================================================================================
  function page(title, actions, ...body) {
    return [h('div', { class: 'hk-page-head' }, h('h1', {}, title), actions ? h('div', { class: 'hk-actions' }, actions) : null), ...body];
  }
  function denied() {
    mount(main, ui.empty({ icon: 'shield-alert', title: 'No access', text: 'Your role does not include this area. Ask an owner to change your permissions.' }));
  }
  function show(render, { isLive = true } = {}) {
    live = isLive ? render : null;
    render();
    main.focus({ preventScroll: true });
  }

  function viewDashboard() {
    show(() => {
      const kpis = h('section', { class: 'hk-kpis' }, (cfg.dashboard.kpis || []).map((k) => {
        const { value, trend, spark } = computeKpi(k);
        return h('a', { class: 'hk-kpi', href: `#/e/${k.entity}` },
          h('span', { class: 'hk-kpi-label' }, k.label),
          h('b', { class: 'hk-kpi-value' }, formatValue(value, k.format)),
          h('div', { class: 'hk-kpi-foot' },
            trend == null ? h('span', { class: 'hk-muted' }, 'last 30 days') : h('span', { class: `hk-trend ${trend >= 0 ? 'up' : 'down'}` }, ui.icon(trend >= 0 ? 'trending-up' : 'trending-down', { size: 14 }), ` ${fmt.percent(Math.abs(trend))}`),
            chart.spark(spark)));
      }));
      const charts = h('section', { class: 'hk-charts' }, (cfg.dashboard.charts || []).map((c) => {
        const box = h('div', { class: 'hk-chart-box' });
        const card = h('div', { class: `hk-card ${c.type === 'line' ? 'wide' : ''}` }, h('h2', {}, c.title || 'Chart'), box);
        queueMicrotask(() => {
          const data = groupSeries(c);
          const fmtV = (v) => formatValue(v, c.format);
          if (c.type === 'donut') chart.donut(box, { items: data.items || [], center: fmt.compact((data.items || []).reduce((a, b) => a + b.value, 0)), format: fmtV, title: c.title });
          else if (c.type === 'bar') chart.bar(box, { items: data.items || data.labels.map((l, i) => ({ label: l, value: data.values[i] })), format: fmtV, title: c.title });
          else chart.line(box, { series: [{ name: c.title, values: data.values || [] }], labels: data.labels || [], format: fmtV, title: c.title });
        });
        return card;
      }));
      const quick = h('div', { class: 'hk-quick' }, Object.values(cfg.entities).filter((e) => hub.can(`${e.key}:create`)).slice(0, 4).map((e) => h('a', { class: 'ak-btn ak-btn-ghost', href: `#/e/${e.key}/new` }, ui.icon('plus', { size: 16 }), ` ${e.singular}`)));
      const recent = audit.all({ desc: true, limit: 8 });
      const activity = h('div', { class: 'hk-card' }, h('h2', {}, 'Recent activity'),
        recent.length ? h('ul', { class: 'hk-activity' }, recent.map((a) => h('li', {}, h('span', { class: 'hk-avatar xs' }, initials(a.user)), h('div', {}, h('span', {}, a.summary), h('small', {}, `${a.user} · ${fmt.relative(a.createdAt)}`))))) : h('p', { class: 'hk-muted' }, 'Changes made by your team appear here.'));
      const hello = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening';
      mount(main, ...page(`${hello}, ${user.name.split(' ')[0]}`, quick, kpis, charts, activity));
    });
  }

  // ---- entity list ----
  const listState = {};
  function viewList(key) {
    const e = cfg.entities[key];
    if (!e) return viewDashboard();
    if (!hub.can(`${key}:read`)) return denied();
    const st = (listState[key] ||= { q: '', filter: '', sort: e.sort?.field || 'createdAt', desc: e.sort ? Boolean(e.sort.desc) : true, limit: 50, selected: new Set() });
    const selectField = Object.entries(e.fields).find(([, f]) => f.type === 'select');
    const searchBox = h('input', { class: 'ak-input hk-search', type: 'search', placeholder: `Search ${e.label.toLowerCase()}…`, value: st.q, 'aria-label': `Search ${e.label}` });
    searchBox.addEventListener('input', ui.debounce(() => { st.q = searchBox.value; st.limit = 50; paint(); }, 150));
    const body = h('div', { class: 'hk-list-body' });
    const head = page(e.label, [
      hub.can(`${key}:export`) ? h('button', { class: 'ak-btn ak-btn-ghost', onclick: () => exportCSV(e, filtered()) }, ui.icon('download', { size: 16 }), h('span', { class: 'hk-hide-sm' }, ' Export')) : null,
      hub.can(`${key}:create`) ? h('button', { class: 'ak-btn ak-btn-ghost', onclick: () => importCSV(e) }, ui.icon('upload', { size: 16 }), h('span', { class: 'hk-hide-sm' }, ' Import')) : null,
      hub.can(`${key}:create`) ? h('a', { class: 'ak-btn ak-btn-primary', href: `#/e/${key}/new` }, ui.icon('plus', { size: 16 }), ` New ${e.singular.toLowerCase()}`) : null,
    ]);
    const filters = selectField ? h('div', { class: 'hk-chips', role: 'group', 'aria-label': `Filter by ${selectField[1].label}` },
      [{ value: '', label: 'All' }, ...selectField[1].options].map((o) => h('button', { class: `hk-chip ${st.filter === o.value ? 'on' : ''}`, 'aria-pressed': String(st.filter === o.value), onclick: () => { st.filter = o.value; paint(); live = paint; } }, o.label))) : null;
    const filtered = () => {
      let list = store.collection(key).all({ sort: st.sort, desc: st.desc });
      if (st.filter && selectField) list = list.filter((r) => r[selectField[0]] === st.filter);
      const q = st.q.trim().toLowerCase();
      if (q) list = list.filter((r) => e.searchable.some((k) => String(r[k] ?? '').toLowerCase().includes(q)) || displayOf(e, r).toLowerCase().includes(q));
      return list;
    };
    const paint = () => {
      const list = filtered();
      if (!list.length) {
        mount(body, ui.empty({ icon: e.icon, title: st.q || st.filter ? 'No matches' : `No ${e.label.toLowerCase()} yet`, text: st.q || st.filter ? 'Try a different search or filter.' : `Add your first ${e.singular.toLowerCase()} to get started.`, action: hub.can(`${key}:create`) && !st.q ? { label: `New ${e.singular.toLowerCase()}`, onClick: () => router.go(`/e/${key}/new`) } : null }));
        return;
      }
      const shown = list.slice(0, st.limit);
      const sortBtn = (k, label) => h('button', { class: 'hk-th', onclick: () => { if (st.sort === k) st.desc = !st.desc; else { st.sort = k; st.desc = false; } paint(); } }, label, st.sort === k ? ui.icon(st.desc ? 'chevron-down' : 'chevron-up', { size: 14 }) : null);
      const table = h('table', { class: 'hk-table' },
        h('thead', {}, h('tr', {}, e.columns.map((k) => h('th', { scope: 'col' }, sortBtn(k, e.fields[k].label))), h('th', { scope: 'col' }, sortBtn('updatedAt', 'Updated')))),
        h('tbody', {}, shown.map((r) => h('tr', { tabindex: '0', onclick: () => router.go(`/e/${key}/${r.id}`), onkeydown: (ev) => { if (ev.key === 'Enter') router.go(`/e/${key}/${r.id}`); } },
          e.columns.map((k, i) => h('td', { 'data-label': e.fields[k].label }, i === 0 ? h('b', {}, cell(e, k, r)) : cell(e, k, r))),
          h('td', { class: 'hk-muted' }, fmt.relative(r.updatedAt))))));
      const cards = h('ul', { class: 'hk-cards' }, shown.map((r) => h('li', {}, h('a', { href: `#/e/${key}/${r.id}`, class: 'hk-rec-card' },
        h('div', { class: 'hk-rec-top' }, h('b', {}, displayOf(e, r)), selectField ? cell(e, selectField[0], r) : null),
        h('div', { class: 'hk-rec-meta' }, e.columns.filter((k) => k !== e.display && k !== selectField?.[0]).slice(0, 3).map((k) => h('span', {}, h('small', {}, e.fields[k].label), cell(e, k, r))))))));
      mount(body, h('p', { class: 'hk-count' }, fmt.plural(list.length, e.singular.toLowerCase(), e.label.toLowerCase())), table, cards,
        list.length > st.limit ? h('button', { class: 'ak-btn ak-btn-ghost hk-wide', onclick: () => { st.limit += 50; paint(); } }, `Show more (${list.length - st.limit} left)`) : null);
    };
    mount(main, ...head, h('div', { class: 'hk-toolbar' }, searchBox, filters), body);
    live = paint;
    paint();
  }

  function cell(e, k, r) {
    const f = e.fields[k] || {};
    const v = k === 'createdAt' || k === 'updatedAt' ? r[k] : r[k];
    if (v == null || v === '') return h('span', { class: 'hk-muted' }, '—');
    switch (f.type) {
      case 'money': return fmt.currency(v, cfg.currency);
      case 'percent': return fmt.percent(Number(v) / (Number(v) > 1 ? 100 : 1), 1);
      case 'number': return fmt.number(v);
      case 'date': return fmt.date(v);
      case 'datetime': return fmt.datetime(v);
      case 'bool': return v ? ui.icon('check', { size: 16, label: 'Yes' }) : h('span', { class: 'hk-muted' }, 'No');
      case 'select': {
        const o = f.options.find((x) => x.value === v);
        return h('span', { class: 'hk-badge-pill', style: o?.color ? { '--pill': o.color } : null }, o?.label || v);
      }
      case 'ref': {
        const te = cfg.entities[f.to];
        const tr = te && store.collection(f.to).get(v);
        return tr ? h('a', { href: `#/e/${f.to}/${v}`, class: 'hk-ref', onclick: (ev) => ev.stopPropagation() }, displayOf(te, tr)) : h('span', { class: 'hk-muted' }, '—');
      }
      case 'rating': return '★'.repeat(Number(v) || 0) + '☆'.repeat(Math.max(0, 5 - (Number(v) || 0)));
      case 'color': return h('span', { class: 'hk-color', style: { background: v } }, v);
      case 'tags': return (Array.isArray(v) ? v : String(v).split(',')).map((t) => h('span', { class: 'hk-tag' }, String(t).trim()));
      case 'url': return h('a', { href: v, target: '_blank', rel: 'noopener', onclick: (ev) => ev.stopPropagation() }, String(v).replace(/^https?:\/\//, '').slice(0, 40));
      case 'email': return h('a', { href: `mailto:${v}`, onclick: (ev) => ev.stopPropagation() }, v);
      default: return String(v).length > 80 ? `${String(v).slice(0, 80)}…` : String(v);
    }
  }

  // ---- record form ----
  function fieldInput(e, k, f, value, disabled) {
    const id = `hk-f-${k}`;
    const common = { id, name: k, disabled, required: f.required, 'aria-describedby': f.help ? `${id}-help` : null };
    let control;
    switch (f.type) {
      case 'longtext': control = h('textarea', { ...common, class: 'ak-input', rows: 4, value: value ?? '' }); break;
      case 'bool': control = h('input', { ...common, type: 'checkbox', class: 'hk-check', checked: Boolean(value) }); break;
      case 'select': control = h('select', { ...common, class: 'ak-input' }, h('option', { value: '' }, '—'), f.options.map((o) => h('option', { value: o.value, selected: o.value === value }, o.label))); break;
      case 'ref': {
        const te = cfg.entities[f.to];
        const opts = te ? store.collection(f.to).all({ sort: te.display }) : [];
        control = h('select', { ...common, class: 'ak-input' }, h('option', { value: '' }, '—'), opts.map((r) => h('option', { value: r.id, selected: r.id === value }, displayOf(te, r))));
        break;
      }
      case 'rating': control = h('select', { ...common, class: 'ak-input' }, h('option', { value: '' }, '—'), [1, 2, 3, 4, 5].map((n) => h('option', { value: n, selected: Number(value) === n }, '★'.repeat(n)))); break;
      case 'tags': control = h('input', { ...common, class: 'ak-input', value: Array.isArray(value) ? value.join(', ') : value ?? '', placeholder: 'comma, separated' }); break;
      default: {
        const type = { email: 'email', phone: 'tel', url: 'url', number: 'number', money: 'number', percent: 'number', date: 'date', datetime: 'datetime-local', color: 'color' }[f.type] || 'text';
        let v = value ?? '';
        if (f.type === 'datetime' && v) v = new Date(v).toISOString().slice(0, 16);
        control = h('input', { ...common, class: 'ak-input', type, value: v, step: f.type === 'money' ? '0.01' : f.step || null, min: f.min ?? null, max: f.max ?? null, inputmode: ['number', 'money', 'percent'].includes(f.type) ? 'decimal' : null });
      }
    }
    return h('div', { class: `hk-field ${f.type === 'longtext' ? 'wide' : ''} ${f.type === 'bool' ? 'inline' : ''}` },
      h('label', { for: id }, f.label, f.required ? h('span', { class: 'hk-req', 'aria-hidden': 'true' }, ' *') : null),
      control,
      f.help ? h('small', { id: `${id}-help`, class: 'hk-help' }, f.help) : null);
  }

  function readForm(e, form) {
    const out = {};
    const errors = [];
    for (const [k, f] of Object.entries(e.fields)) {
      if (f.compute || f.readonly) continue;
      const el = form.elements[k];
      if (!el) continue;
      let v = f.type === 'bool' ? el.checked : el.value;
      if (['number', 'money', 'percent', 'rating'].includes(f.type)) v = v === '' ? null : Number(v);
      if (f.type === 'datetime' && v) v = new Date(v).toISOString();
      if (f.type === 'tags') v = String(v).split(',').map((s) => s.trim()).filter(Boolean);
      if (f.required && (v === '' || v == null || (Array.isArray(v) && !v.length))) errors.push(`${f.label} is required`);
      if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors.push(`${f.label} must be a valid email`);
      if (typeof v === 'number' && f.min != null && v < f.min) errors.push(`${f.label} must be at least ${f.min}`);
      if (typeof v === 'number' && f.max != null && v > f.max) errors.push(`${f.label} must be at most ${f.max}`);
      out[k] = v;
    }
    return { values: out, errors };
  }

  function viewRecord(key, id) {
    const e = cfg.entities[key];
    if (!e) return viewDashboard();
    if (!hub.can(`${key}:read`)) return denied();
    const isNew = id === 'new';
    const rec = isNew ? null : store.collection(key).get(id);
    if (!isNew && !rec) { mount(main, ui.empty({ icon: 'search-x', title: 'Record not found', text: 'It may have been deleted.', action: { label: `Back to ${e.label}`, onClick: () => router.go(`/e/${key}`) } })); live = null; return; }
    const canEdit = isNew ? hub.can(`${key}:create`) : hub.can(`${key}:update`);
    const prefill = isNew ? Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || '')) : {};
    const values = isNew ? applyDefaults(e, prefill) : rec;
    const errorBox = h('div', { class: 'hk-errors', role: 'alert' });
    const form = h('form', { class: 'hk-form', novalidate: true, onsubmit: async (ev) => {
      ev.preventDefault();
      const { values: v, errors } = readForm(e, form);
      if (errors.length) { errorBox.replaceChildren(h('ul', {}, errors.map((x) => h('li', {}, x)))); errorBox.scrollIntoView({ block: 'nearest' }); return; }
      errorBox.replaceChildren();
      try {
        if (isNew) { const r = await hub.entity(key).create(v); ui.toast(`${e.singular} created`, { type: 'success' }); router.go(`/e/${key}/${r.id}`, { replace: true }); } else { await hub.entity(key).update(id, v); ui.toast('Saved', { type: 'success' }); }
      } catch (err) { ui.toast(err.message, { type: 'error' }); }
    } },
    h('div', { class: 'hk-form-grid' }, Object.entries(e.fields).filter(([, f]) => !f.compute).map(([k, f]) => fieldInput(e, k, f, values?.[k], !canEdit || f.readonly))),
    Object.entries(e.fields).some(([, f]) => f.compute) && rec ? h('dl', { class: 'hk-computed' }, Object.entries(e.fields).filter(([, f]) => f.compute).map(([k, f]) => [h('dt', {}, f.label), h('dd', {}, String(f.compute(rec, hub) ?? '—'))])) : null,
    errorBox,
    canEdit ? h('div', { class: 'hk-form-actions' },
      h('button', { class: 'ak-btn ak-btn-primary', type: 'submit' }, ui.icon('check', { size: 16 }), isNew ? ` Create ${e.singular.toLowerCase()}` : ' Save changes'),
      !isNew && hub.can(`${key}:delete`) ? h('button', { class: 'ak-btn ak-btn-ghost hk-danger', type: 'button', onclick: async () => {
        if (await ui.confirm(`Delete “${displayOf(e, rec)}”? This cannot be undone.`, { title: `Delete ${e.singular.toLowerCase()}`, confirmLabel: 'Delete', danger: true })) { await hub.entity(key).remove(id); ui.toast(`${e.singular} deleted`); router.go(`/e/${key}`); }
      } }, ui.icon('trash-2', { size: 16 }), ' Delete') : null) : null);

    const related = [];
    if (!isNew) {
      for (const other of Object.values(cfg.entities)) {
        for (const [fk, f] of Object.entries(other.fields)) {
          if (f.type !== 'ref' || f.to !== key || !hub.can(`${other.key}:read`)) continue;
          const rows = store.collection(other.key).filter((r) => r[fk] === id);
          related.push(h('section', { class: 'hk-card' },
            h('div', { class: 'hk-card-head' }, h('h2', {}, `${other.label} (${rows.length})`), hub.can(`${other.key}:create`) ? h('a', { class: 'ak-btn ak-btn-ghost', href: `#/e/${other.key}/new?${fk}=${id}` }, ui.icon('plus', { size: 16 }), ` Add`) : null),
            rows.length ? h('ul', { class: 'hk-related' }, rows.slice(0, 20).map((r) => h('li', {}, h('a', { href: `#/e/${other.key}/${r.id}` }, h('b', {}, displayOf(other, r)), other.columns.filter((c) => c !== other.display && c !== fk).slice(0, 2).map((c) => h('span', {}, cell(other, c, r))))))) : h('p', { class: 'hk-muted' }, 'None yet.')));
        }
      }
    }
    const history = !isNew && hub.can('audit:read') ? audit.filter((a) => a.recordId === id).reverse().slice(0, 12) : [];
    live = null;
    mount(main,
      h('a', { class: 'hk-back', href: `#/e/${key}` }, ui.icon('chevron-left'), e.label),
      ...page(isNew ? `New ${e.singular.toLowerCase()}` : displayOf(e, rec), null),
      h('div', { class: 'hk-record' }, h('section', { class: 'hk-card' }, form),
        h('div', { class: 'hk-side-col' }, ...related,
          history.length ? h('section', { class: 'hk-card' }, h('h2', {}, 'History'), h('ul', { class: 'hk-activity' }, history.map((a) => h('li', {}, h('span', { class: 'hk-avatar xs' }, initials(a.user)), h('div', {}, h('span', {}, a.summary), h('small', {}, fmt.relative(a.createdAt))))))) : null)));
    main.focus({ preventScroll: true });
  }

  // ---- CSV ----
  function exportCSV(e, list) {
    const cols = ['id', ...Object.keys(e.fields), 'createdAt', 'updatedAt'];
    ui.download(`${e.key}-${dayKey(new Date())}.csv`, ui.toCSV(list.map((r) => ({ ...r, ...Object.fromEntries(Object.entries(e.fields).filter(([, f]) => f.type === 'ref').map(([k, f]) => [k, displayOf(cfg.entities[f.to], store.collection(f.to).get(r[k]))])) })), cols), 'text/csv');
    logAudit('export', e.key, null, `Exported ${list.length} ${e.label.toLowerCase()} to CSV`);
  }
  async function importCSV(e) {
    const file = await ui.pickFile({ accept: '.csv,text/csv' });
    if (!file) return;
    const rows = ui.parseCSV(await file.text());
    if (!rows.length) return ui.toast('That file has no rows', { type: 'error' });
    const byLabel = Object.fromEntries(Object.entries(e.fields).flatMap(([k, f]) => [[k.toLowerCase(), k], [f.label.toLowerCase(), k]]));
    let n = 0;
    for (const row of rows) {
      const values = {};
      for (const [col, val] of Object.entries(row)) {
        const k = byLabel[col.trim().toLowerCase()];
        if (!k) continue;
        const f = e.fields[k];
        let v = val;
        if (['number', 'money', 'percent', 'rating'].includes(f.type)) v = val === '' ? null : Number(String(val).replace(/[^\d.-]/g, ''));
        if (f.type === 'bool') v = /^(1|true|yes|y)$/i.test(val);
        if (f.type === 'ref') { const te = cfg.entities[f.to]; v = store.collection(f.to).find((r) => displayOf(te, r).toLowerCase() === String(val).toLowerCase())?.id || ''; }
        if (f.type === 'tags') v = String(val).split(/[;,]/).map((s) => s.trim()).filter(Boolean);
        values[k] = v;
      }
      if (Object.keys(values).length) { await store.collection(e.key).add(values); n++; }
    }
    await logAudit('import', e.key, null, `Imported ${n} ${e.label.toLowerCase()} from CSV`);
    ui.toast(`Imported ${n} ${n === 1 ? e.singular.toLowerCase() : e.label.toLowerCase()}`, { type: 'success' });
  }

  // ---- reports ----
  function viewReports() {
    if (!hub.can('reports:read')) return denied();
    const st = { entity: Object.keys(cfg.entities)[0], group: '', metric: 'count', field: '' };
    const box = h('div');
    const controls = h('div', { class: 'hk-report-controls' });
    const paint = () => {
      const e = cfg.entities[st.entity];
      const groupOpts = [...Object.entries(e.fields).filter(([, f]) => ['select', 'ref', 'bool', 'text', 'rating'].includes(f.type)).map(([k, f]) => [k, f.label]), ['createdAt:day', 'Created (day)'], ['createdAt:week', 'Created (week)'], ['createdAt:month', 'Created (month)']];
      if (!st.group || !groupOpts.some(([k]) => k === st.group)) st.group = groupOpts[0][0];
      const numFields = Object.entries(e.fields).filter(([, f]) => ['number', 'money', 'percent', 'rating'].includes(f.type));
      if (st.metric !== 'count' && !numFields.some(([k]) => k === st.field)) st.field = numFields[0]?.[0] || '';
      const sel = (label, value, opts, onchange) => h('label', { class: 'hk-field' }, label, h('select', { class: 'ak-input', onchange: (ev) => { onchange(ev.target.value); paint(); } }, opts.map(([v, l]) => h('option', { value: v, selected: v === value }, l))));
      mount(controls,
        sel('Data', st.entity, Object.values(cfg.entities).filter((x) => hub.can(`${x.key}:read`)).map((x) => [x.key, x.label]), (v) => { st.entity = v; st.group = ''; }),
        sel('Group by', st.group, groupOpts, (v) => { st.group = v; }),
        sel('Measure', st.metric, [['count', 'Count'], ...(numFields.length ? [['sum', 'Sum'], ['avg', 'Average'], ['max', 'Maximum']] : [])], (v) => { st.metric = v; }),
        st.metric !== 'count' ? sel('Field', st.field, numFields.map(([k, f]) => [k, f.label]), (v) => { st.field = v; }) : null);
      const spec = { entity: st.entity, groupBy: st.group, metric: st.metric, field: st.field, limit: 20 };
      const data = groupSeries(spec);
      const rows = data.items || data.labels.map((l, i) => ({ label: l, value: data.values[i] })).filter((r) => r.value);
      const fmtV = (v) => (e.fields[st.field]?.type === 'money' ? fmt.currency(v, cfg.currency) : fmt.number(v, { maximumFractionDigits: 2 }));
      const chartBox = h('div');
      mount(box, h('div', { class: 'hk-card wide' }, chartBox),
        h('div', { class: 'hk-card' }, h('div', { class: 'hk-card-head' }, h('h2', {}, 'Breakdown'), h('button', { class: 'ak-btn ak-btn-ghost', onclick: () => ui.download(`report-${st.entity}.csv`, ui.toCSV(rows.map((r) => ({ group: r.label, value: r.value })), ['group', 'value']), 'text/csv') }, ui.icon('download', { size: 16 }), ' CSV')),
          rows.length ? h('table', { class: 'hk-table plain' }, h('tbody', {}, rows.map((r) => h('tr', {}, h('td', {}, r.label), h('td', { class: 'num' }, fmtV(r.value)))))) : h('p', { class: 'hk-muted' }, 'No data for this report yet.')));
      if (data.items) chart.bar(chartBox, { items: data.items, format: fmtV, title: 'Report' });
      else chart.line(chartBox, { series: [{ name: e.label, values: data.values }], labels: data.labels, format: fmtV, title: 'Report' });
    };
    mount(main, ...page('Reports', null, controls, box));
    live = paint;
    paint();
  }

  // ---- workflows ----
  function describeWorkflow(w) {
    const when = w.when || {};
    const e = cfg.entities[when.entity];
    const cond = (c) => (!c ? '' : c.all ? c.all.map(cond).join(' and ') : c.any ? c.any.map(cond).join(' or ') : `${e?.fields[c.field]?.label || c.field} ${c.op || '='} ${c.value ?? ''}`.trim());
    const trigger = when.every ? `Every ${when.every}${e ? `, for each ${e.singular.toLowerCase()}` : ''}` : `When a ${e?.singular.toLowerCase() || 'record'} is ${(when.event || 'create').replace(/e$/, '')}ed`;
    const c = cond(when.condition);
    const acts = (w.then || []).map((a) => ({ notify: 'notify the team', set: `set ${a.field}`, create: `create a ${cfg.entities[a.entity]?.singular.toLowerCase() || 'record'}`, webhook: `call ${a.connector}`, eco: 'share with your other apps' })[a.action] || 'run a custom step').join(', then ');
    return `${trigger}${c ? ` where ${c}` : ''} → ${acts}`;
  }
  function viewWorkflows() {
    if (!hub.can('workflows:manage') && !hub.can('workflows:read')) return denied();
    show(() => {
      const logs = wflog.all({ desc: true, limit: 40 });
      mount(main, ...page('Workflows', null,
        h('p', { class: 'hk-muted' }, 'Automations that run inside this hub. Scheduled workflows run while the app is open and catch up when you return.'),
        h('ul', { class: 'hk-wf-list' }, cfg.workflows.map((w) => {
          const on = wfEnabled(w);
          const runs = wflog.filter((l) => l.workflowId === w.id);
          const last = runs.at(-1);
          return h('li', { class: 'hk-card hk-wf' },
            h('div', { class: 'hk-wf-main' }, h('b', {}, w.name), h('p', {}, w.description || describeWorkflow(w)),
              h('small', { class: 'hk-muted' }, last ? `Last run ${fmt.relative(last.createdAt)} · ${last.status} · ${runs.length} total` : 'Not run yet')),
            h('div', { class: 'hk-wf-actions' },
              w.when?.every && hub.can('workflows:manage') ? h('button', { class: 'ak-btn ak-btn-ghost', onclick: async () => { await runScheduled(w.id); ui.toast(`${w.name} ran`, { type: 'success' }); } }, ui.icon('play', { size: 16 }), ' Run') : null,
              h('button', { class: `ak-switch ${on ? 'on' : ''}`, role: 'switch', 'aria-checked': String(on), 'aria-label': `${w.name} enabled`, disabled: !hub.can('workflows:manage'), onclick: async () => { await store.kv.set(`wf:${w.id}:enabled`, !on); await logAudit('workflow', '_wf', { id: w.id }, `${on ? 'Paused' : 'Enabled'} workflow “${w.name}”`); live?.(); } }, h('span'))));
        })),
        h('section', { class: 'hk-card' }, h('h2', {}, 'Run log'),
          logs.length ? h('ul', { class: 'hk-activity' }, logs.map((l) => h('li', {}, h('span', { class: `hk-status ${l.status}` }), h('div', {}, h('span', {}, `${l.name} — ${l.status}${l.error ? `: ${l.error}` : ''}`), h('small', {}, fmt.relative(l.createdAt)))))) : h('p', { class: 'hk-muted' }, 'Workflow runs appear here.'))));
    });
  }

  // ---- activity ----
  function viewActivity() {
    if (!hub.can('audit:read')) return denied();
    show(() => {
      const list = audit.all({ desc: true, limit: 300 });
      mount(main, ...page('Activity', h('button', { class: 'ak-btn ak-btn-ghost', onclick: () => ui.download(`audit-${dayKey(new Date())}.csv`, ui.toCSV(audit.all().map((a) => ({ time: a.createdAt, user: a.user, action: a.action, entity: a.entity, summary: a.summary })), ['time', 'user', 'action', 'entity', 'summary']), 'text/csv') }, ui.icon('download', { size: 16 }), ' Export'),
        list.length ? h('ul', { class: 'hk-card hk-activity' }, list.map((a) => h('li', {}, h('span', { class: 'hk-avatar xs' }, initials(a.user)), h('div', {}, h('span', {}, a.summary), h('small', {}, `${a.user} · ${fmt.datetime(a.createdAt)}`))))) : ui.empty({ icon: 'history', title: 'No activity yet' })));
    });
  }

  // ---- team ----
  function viewTeam() {
    if (!hub.can('team:manage')) return denied();
    show(() => {
      const list = users.all();
      const roleOpts = Object.entries(cfg.roles);
      const owners = list.filter((u) => u.role === 'owner').length;
      mount(main, ...page('Team & roles', h('button', { class: 'ak-btn ak-btn-primary', onclick: addUser }, ui.icon('user-plus', { size: 16 }), ' Add member'),
        h('ul', { class: 'hk-team' }, list.map((u) => h('li', { class: 'hk-card hk-member' },
          h('span', { class: 'hk-avatar' }, initials(u.name)),
          h('div', { class: 'hk-member-main' }, h('b', {}, u.name, u.id === user.id ? h('small', { class: 'hk-muted' }, ' (you)') : null), h('small', { class: 'hk-muted' }, u.lastLogin ? `Last sign-in ${fmt.relative(u.lastLogin)}` : 'Never signed in')),
          h('select', { class: 'ak-input hk-role-select', 'aria-label': `Role for ${u.name}`, disabled: u.role === 'owner' && owners === 1, onchange: async (ev) => { await users.update(u.id, { role: ev.target.value }); await logAudit('team', '_users', u, `Changed ${u.name}'s role to ${cfg.roles[ev.target.value]?.label}`); ui.toast('Role updated'); } }, roleOpts.map(([k, r]) => h('option', { value: k, selected: k === u.role }, r.label))),
          h('button', { class: 'ak-icon-btn', 'aria-label': `Reset PIN for ${u.name}`, onclick: () => resetPin(u) }, ui.icon('key-round')),
          u.id !== user.id && !(u.role === 'owner' && owners === 1) ? h('button', { class: 'ak-icon-btn hk-danger', 'aria-label': `Remove ${u.name}`, onclick: async () => { if (await ui.confirm(`Remove ${u.name} from the team?`, { confirmLabel: 'Remove', danger: true })) { await users.remove(u.id); await logAudit('team', '_users', u, `Removed ${u.name}`); } } }, ui.icon('user-minus')) : null))),
        h('section', { class: 'hk-card' }, h('h2', {}, 'Permissions by role'),
          h('table', { class: 'hk-table plain' }, h('thead', {}, h('tr', {}, h('th', {}, 'Role'), h('th', {}, 'Can'))), h('tbody', {}, roleOpts.map(([k, r]) => h('tr', {}, h('td', {}, h('b', {}, r.label)), h('td', {}, r.can.map((p) => h('span', { class: 'hk-tag' }, p))))))))));
    });
  }
  async function addUser() {
    const name = await ui.prompt('Name', { title: 'Add team member' });
    if (!name?.trim()) return;
    const pin = await ui.prompt('Temporary PIN (4–8 digits)', { placeholder: '1234' });
    if (!pin || !/^\d{4,8}$/.test(pin)) return ui.toast('PIN must be 4–8 digits', { type: 'error' });
    const salt = uid();
    const u = await users.add({ name: name.trim(), role: Object.keys(cfg.roles).find((r) => r !== 'owner') || 'owner', salt, pin: await sha256(`${salt}:${pin}`) });
    await logAudit('team', '_users', u, `Added ${u.name} to the team`);
    ui.toast(`${u.name} added — choose their role below`, { type: 'success' });
  }
  async function resetPin(u) {
    const pin = await ui.prompt(`New PIN for ${u.name} (4–8 digits)`);
    if (!pin) return;
    if (!/^\d{4,8}$/.test(pin)) return ui.toast('PIN must be 4–8 digits', { type: 'error' });
    const salt = uid();
    await users.update(u.id, { salt, pin: await sha256(`${salt}:${pin}`) });
    await logAudit('team', '_users', u, `Reset ${u.name}'s PIN`);
    ui.toast('PIN updated', { type: 'success' });
  }

  // ---- operations console ----
  function viewOps() {
    if (!hub.can('ops:read')) return denied();
    show(async () => {
      const est = navigator.storage?.estimate ? await navigator.storage.estimate().catch(() => null) : null;
      const persisted = navigator.storage?.persisted ? await navigator.storage.persisted().catch(() => false) : false;
      const stats = store.stats();
      const day = Date.now() - 864e5;
      const runs = wflog.filter((l) => new Date(l.createdAt).getTime() > day);
      const failed = runs.filter((l) => l.status === 'failed');
      const errs = window.__APPKIT?.errors || [];
      const health = failed.length || errs.length ? 'attention' : 'healthy';
      const lastBackup = store.kv.get('hub:lastBackup');
      const tile = (label, value, sub, icon) => h('div', { class: 'hk-kpi' }, h('span', { class: 'hk-kpi-label' }, ui.icon(icon, { size: 14 }), ` ${label}`), h('b', { class: 'hk-kpi-value sm' }, value), sub ? h('small', { class: 'hk-muted' }, sub) : null);
      mount(main, ...page('Operations', null,
        h('div', { class: `hk-health ${health}` }, ui.icon(health === 'healthy' ? 'circle-check-big' : 'triangle-alert'), h('div', {}, h('b', {}, health === 'healthy' ? 'All systems normal' : 'Needs attention'), h('small', {}, `${navigator.onLine ? 'Online' : 'Offline'} · ${navigator.serviceWorker?.controller ? 'Offline mode ready' : 'Offline mode starting'} · ${failed.length} failed workflow runs (24h) · ${errs.length} app errors`))),
        h('section', { class: 'hk-kpis' },
          tile('Storage used', est ? fmt.bytes(est.usage || 0) : '—', est ? `of ${fmt.bytes(est.quota || 0)} available` : '', 'hard-drive'),
          tile('Records', fmt.number(Object.entries(stats).filter(([k]) => !k.startsWith('_')).reduce((a, [, v]) => a + v, 0)), `${Object.keys(cfg.entities).length} data types`, 'database'),
          tile('Workflow runs (24h)', fmt.number(runs.length), failed.length ? `${failed.length} failed` : 'no failures', 'workflow'),
          tile('Last backup', lastBackup ? fmt.relative(lastBackup) : 'Never', persisted ? 'Storage is persistent' : 'Storage may be cleared by the browser', 'shield-check')),
        h('section', { class: 'hk-card' }, h('h2', {}, 'Data'),
          h('table', { class: 'hk-table plain' }, h('tbody', {}, Object.values(cfg.entities).map((e) => h('tr', {}, h('td', {}, ui.icon(e.icon, { size: 16 }), ` ${e.label}`), h('td', { class: 'num' }, fmt.number(stats[e.key] || 0))))))),
        h('section', { class: 'hk-card' }, h('h2', {}, 'Maintenance'),
          h('div', { class: 'hk-maint' },
            h('button', { class: 'ak-btn ak-btn-primary', onclick: async () => { ui.download(`${appId}-backup-${dayKey(new Date())}.json`, store.export()); await store.kv.set('hub:lastBackup', new Date().toISOString()); await logAudit('backup', '_ops', null, 'Downloaded a full backup'); live?.(); } }, ui.icon('download', { size: 16 }), ' Download backup'),
            hub.can('settings:manage') ? h('button', { class: 'ak-btn ak-btn-ghost', onclick: async () => {
              const f = await ui.pickFile({ accept: '.json,application/json' });
              if (!f) return;
              try {
                const dump = JSON.parse(await f.text());
                if (!(await ui.confirm('Restoring replaces all current data with the backup. Continue?', { confirmLabel: 'Restore', danger: true }))) return;
                await store.import(dump, { mode: 'replace' });
                await logAudit('restore', '_ops', null, 'Restored data from a backup');
                ui.toast('Backup restored', { type: 'success' });
                setTimeout(() => location.reload(), 600);
              } catch (err) { ui.toast(`Could not restore: ${err.message}`, { type: 'error' }); }
            } }, ui.icon('upload', { size: 16 }), ' Restore backup') : null,
            !persisted && navigator.storage?.persist ? h('button', { class: 'ak-btn ak-btn-ghost', onclick: async () => { const ok = await navigator.storage.persist(); ui.toast(ok ? 'Storage is now persistent' : 'The browser declined — install the app to keep data safe'); live?.(); } }, ui.icon('lock', { size: 16 }), ' Keep data permanently') : null)),
        errs.length ? h('section', { class: 'hk-card' }, h('h2', {}, 'Recent app errors'), h('ul', { class: 'hk-errors-list' }, errs.slice(-10).map((x) => h('li', {}, String(x))))) : null));
    });
  }

  // ---- settings ----
  function viewSettings() {
    if (!hub.can('settings:manage')) return denied();
    live = null;
    const lock = h('input', { class: 'ak-input', type: 'number', min: 0, max: 480, value: store.kv.get('hub:lock', cfg.lockAfterMinutes) });
    mount(main, ...page('Settings', null,
      h('section', { class: 'hk-card hk-settings' },
        h('label', { class: 'hk-field' }, 'Auto-lock after (minutes, 0 = never)', lock),
        h('div', { class: 'hk-field' }, 'Desktop notifications',
          h('button', { class: 'ak-btn ak-btn-ghost', onclick: async () => { if (!('Notification' in window)) return ui.toast('Notifications are not supported here'); const p = await Notification.requestPermission(); ui.toast(p === 'granted' ? 'Notifications enabled' : 'Notifications blocked'); } }, ui.icon('bell-ring', { size: 16 }), ' Enable')),
        h('button', { class: 'ak-btn ak-btn-primary', onclick: async () => { const v = Math.max(0, Number(lock.value) || 0); cfg.lockAfterMinutes = v; await store.kv.set('hub:lock', v); resetLock(); ui.toast('Settings saved', { type: 'success' }); } }, 'Save'))));
  }

  // ---- custom pages ----
  function viewCustom(id) {
    const p = cfg.pages.find((x) => x.id === id);
    if (!p) return viewDashboard();
    live = null;
    const el = h('div', { class: 'hk-custom' });
    mount(main, ...page(p.label, null, el));
    try { p.render(el, hub); } catch (err) { console.error(err); mount(el, ui.empty({ icon: 'bug', title: 'This page failed to load', text: err.message })); }
  }

  // =====================================================================================
  // Boot
  // =====================================================================================
  cfg.lockAfterMinutes = store.kv.get('hub:lock', cfg.lockAfterMinutes);
  const watched = [...Object.keys(cfg.entities), SYS.audit, SYS.notes, SYS.wflog];
  store.watch(watched, () => { paintBell(); if (user && live) live(); });

  const routeTo = (fn) => (...args) => { if (!user) return renderAuth(); markNav(router.path); fn(...args); };
  router
    .on('/', routeTo(viewDashboard))
    .on('/e/:entity', routeTo(({ entity }) => viewList(entity)))
    .on('/e/:entity/:id', routeTo(({ entity, id }) => viewRecord(entity, id)))
    .on('/reports', routeTo(viewReports))
    .on('/workflows', routeTo(viewWorkflows))
    .on('/activity', routeTo(viewActivity))
    .on('/team', routeTo(viewTeam))
    .on('/ops', routeTo(viewOps))
    .on('/settings', routeTo(viewSettings))
    .on('/p/:id', routeTo(({ id }) => viewCustom(id)));

  input.shortcut('mod+k', () => user && openSearch(), 'Search everything');
  input.shortcut('n', () => { const m = router.path.match(/^\/e\/(\w+)$/); if (user && m && hub.can(`${m[1]}:create`)) router.go(`/e/${m[1]}/new`); }, 'New record (on a list)');

  // Records pushed by automations through the ecosystem land in the right entity.
  if (cfg.eco) {
    eco.available().then(async (ok) => {
      if (!ok) return;
      const pull = async () => {
        for (const e of Object.values(cfg.entities)) {
          const incoming = await eco.list(`hub:${appId}:${e.key}`).catch(() => []);
          for (const r of incoming) {
            if (store.collection(e.key).get(r.id)) continue;
            await store.collection(e.key).put(r);
            await logAudit('import', e.key, r, `Automation added ${e.singular.toLowerCase()} “${displayOf(e, r)}”`);
            await runWorkflows(e.key, 'create', r);
            await eco.remove(`hub:${appId}:${e.key}`, r.id).catch(() => {});
          }
        }
      };
      await pull();
      eco.on([`hub:${appId}`], () => pull());
    });
  }

  const sessionUser = storedSession();
  if (sessionUser) { user = sessionUser; resetLock(); renderShell(); }
  router.start('/'); // signed-out visitors are routed to the PIN screen
  runScheduled().catch((err) => console.error('[hubkit] scheduled workflows failed', err));
  setInterval(() => runScheduled().catch(() => {}), 60000);
  return hub;
}

export default createHub;
