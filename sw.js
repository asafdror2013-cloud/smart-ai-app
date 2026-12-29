// Smart AI Studio service worker — GitHub Pages build.
//
//  • The whole studio is precached at install, so it starts instantly and works offline.
//  • App links (apps/<slug>/…, __preview/<slug>/…) open the app host page, which reads the app from the
//    studio's IndexedDB and runs it in a sandbox. Each app's manifest, icons and screenshots are served
//    from IndexedDB too, so an app can be installed on its own.
//  • GET requests to api/… (images, media, downloads that the studio links to) are answered by the studio
//    window that runs the backend, over a BroadcastChannel. Nothing under api/ is ever cached.
const VERSION = '3cec7c1f96c6';
const PRECACHE = ["backend.js","boot.js","css/studio.css","host.html","host.js","icons/icon-192.png","icons/icon-512.png","icons/maskable-192.png","icons/maskable-512.png","index.html","js/app.js","js/lib/api.js","js/lib/base.js","js/lib/claude.js","js/lib/install-plan.js","js/lib/jarvis.js","js/lib/live.js","js/lib/media.js","js/lib/phone.js","js/lib/phonekit.js","js/lib/router.js","js/lib/runs.js","js/lib/sound.js","js/lib/speech.js","js/lib/store.js","js/lib/util.js","js/lib/voice-intents.js","js/lib/voice.js","js/ui/capture.js","js/ui/charts.js","js/ui/concierge.js","js/ui/gallery.js","js/ui/install.js","js/ui/kinetic.js","js/ui/kit.js","js/ui/mascot.js","js/ui/player.js","js/ui/sketch.js","js/views/chat.js","js/views/chats.js","js/views/compass.js","js/views/home.js","js/views/ideas.js","js/views/ops.js","js/views/project.js","js/views/results.js","js/views/run.js","js/views/settings.js","js/views/side-beats.js","js/views/side-renderers.js","js/views/side.js","js/views/studio.js","js/views/tools.js","js/views/venture.js","lazy-files.json","manifest.webmanifest","runtime/appkit.css","runtime/appkit.js","runtime/artkit.css","runtime/artkit.js","runtime/bridge.js","runtime/docs/appkit.md","runtime/docs/artkit.md","runtime/docs/gamekit.md","runtime/docs/hubkit.md","runtime/docs/modelkit.md","runtime/docs/physics.md","runtime/docs/spritekit.md","runtime/gamekit.js","runtime/hubkit.css","runtime/hubkit.js","runtime/modelkit.js","runtime/pwa.js","runtime/spritekit.js","static-pack.json","vendor/fonts/inter/inter-latin-wght-normal.woff2","vendor/fonts/jetbrains-mono/jetbrains-mono-latin-wght-normal.woff2","vendor/htm.js","vendor/preact-hooks.js","vendor/preact.js","vendor/sprite.svg","vendor/three.core.js","vendor/three.module.js"];
const SCOPE = new URL(self.registration.scope);
const BASE = SCOPE.pathname;
const SHELL = `smartai-shell-${VERSION}`;
const STATIC = 'smartai-static';
const CHANNEL = 'smartai-backend-v1';
const PRECACHED = new Set(PRECACHE.map((p) => BASE + p));
const SHARE_BASE = BASE;
const SW_ID = `sw-${VERSION}-${Math.random().toString(36).slice(2)}`;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    // Every file comes from this build; bypass the HTTP cache so no file from an older build slips in.
    await cache.addAll(PRECACHE.map((p) => new Request(BASE + p, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('smartai-shell-') && key !== SHELL) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  else if (event.data === 'CLAIM') event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === SCOPE.origin && url.pathname === `${BASE}share-target`) { event.respondWith(receiveShare(req)); return; }
  if (req.method !== 'GET') return;
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(BASE)) return;
  const rel = url.pathname.slice(BASE.length);
  if (rel === 'api' || rel.startsWith('api/')) { event.respondWith(api(event, url, rel)); return; }
  const own = rel.match(/^apps\/([^/]+)\/(manifest\.webmanifest|icons\/[^/]+|screenshots\/[^/]+)$/);
  if (own) { event.respondWith(appFile(decodeURIComponent(own[1]), own[2])); return; }
  if (req.mode === 'navigate') { event.respondWith(navigate(url, rel)); return; }
  if (rel === 'version.json') return; // always fresh from the network
  if (rel.startsWith('static/')) { event.respondWith(staticFile(req)); return; }
  event.respondWith(shellFile(req, url));
});

// ------------------------------------------------------------------ the studio's own files
const text = (status, body, type = 'text/plain; charset=utf-8') => new Response(body, { status, headers: { 'content-type': type, 'x-content-type-options': 'nosniff' } });

async function fromShell(path) {
  const cache = await caches.open(SHELL);
  return cache.match(path);
}

async function navigate(url, rel) {
  let file;
  if (/^(apps|__preview)\/./.test(rel)) file = 'host.html';
  else if (PRECACHED.has(url.pathname)) file = rel;
  else file = 'index.html'; // studio routes (projects/…, studio/…, share-target…) are handled by the app
  const hit = await fromShell(BASE + file);
  if (hit) return hit;
  try {
    return await fetch(BASE + file);
  } catch {
    return text(503, 'Smart AI Studio is offline and not stored on this device yet. Connect once to install it.');
  }
}

async function shellFile(req, url) {
  if (PRECACHED.has(url.pathname)) {
    const hit = await fromShell(url.pathname);
    if (hit) return hit;
  }
  try {
    return await fetch(req);
  } catch {
    return text(503, 'Offline');
  }
}

/** Large libraries the studio fetches when it first needs them (three.js, Rapier…): kept once fetched. */
async function staticFile(req) {
  const cache = await caches.open(STATIC);
  const hit = await cache.match(req, { ignoreSearch: true });
  const network = fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
    return res;
  });
  if (hit) {
    network.catch(() => {}); // refresh in the background
    return hit;
  }
  return network.catch(() => text(503, 'Offline'));
}

// ------------------------------------------------------------------ app manifests, icons, screenshots
const TYPES = { webmanifest: 'application/manifest+json', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', ico: 'image/x-icon' };
const idb = (r) => new Promise((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error); });
function openFs() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('smartai-fs', 1);
    r.onupgradeneeded = () => { for (const s of ['files', 'meta', 'kv']) if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
const dec = new TextDecoder();
let projects = { at: 0, bySlug: new Map() };
async function project(db, slug) {
  if (Date.now() - projects.at > 5000 || !projects.bySlug.has(slug)) {
    const store = db.transaction('files').objectStore('files');
    const range = IDBKeyRange.bound('/data/projects/', '/data/projects/\uffff');
    const [keys, vals] = await Promise.all([idb(store.getAllKeys(range)), idb(store.getAll(range))]);
    const bySlug = new Map();
    keys.forEach((k, i) => {
      if (!k.endsWith('.json') || k.slice(15).includes('/')) return;
      try { const p = JSON.parse(dec.decode(vals[i])); if (p?.slug) bySlug.set(p.slug, { id: p.id, version: p.currentVersion }); } catch { /* skip */ }
    });
    projects = { at: Date.now(), bySlug };
  }
  return projects.bySlug.get(slug) || null;
}

async function appFile(slug, file) {
  let db;
  try {
    db = await openFs();
    const p = await project(db, slug);
    if (!p || !p.version) return text(404, 'Not found');
    const data = await idb(db.transaction('files').objectStore('files').get(`/data/files/${p.id}/v${p.version}/dist/${file}`));
    if (data == null) return text(404, 'Not found');
    const ext = file.slice(file.lastIndexOf('.') + 1).toLowerCase();
    return new Response(data, { status: 200, headers: { 'content-type': TYPES[ext] || 'application/octet-stream', 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff' } });
  } catch (err) {
    return text(500, String(err?.message || err));
  } finally {
    db?.close();
  }
}

// ------------------------------------------------------------------ api/ — answered by the studio window
const channel = new BroadcastChannel(CHANNEL);
const waiting = new Map();
channel.onmessage = (e) => {
  const m = e.data;
  if (!m || m.to !== SW_ID || m.t !== 'res') return;
  const w = waiting.get(m.id);
  if (w) { waiting.delete(m.id); w(m); }
};
function ask(kind, input, timeoutMs) {
  const id = `${SW_ID}-${Math.random().toString(36).slice(2)}`;
  return new Promise((resolve) => {
    const timer = setTimeout(() => { waiting.delete(id); resolve(null); }, timeoutMs);
    waiting.set(id, (m) => { clearTimeout(timer); resolve(m); });
    channel.postMessage({ t: 'req', id, from: SW_ID, kind, input });
  });
}

async function api(event, url, rel) {
  const req = event.request;
  // Only the studio's own pages may read its data through here.
  const client = event.clientId ? await self.clients.get(event.clientId) : null;
  const fromStudio = client ? client.url.startsWith(SCOPE.href) : req.mode === 'navigate';
  if (!fromStudio) return text(403, 'Forbidden');
  if (!(await ask('ping', null, 2500))) return text(503, 'Open Smart AI Studio to load this.', 'text/plain; charset=utf-8');
  const headers = {};
  for (const h of ['range', 'accept', 'if-none-match', 'if-modified-since']) { const v = req.headers.get(h); if (v) headers[h] = v; }
  const res = await ask('api', { method: 'GET', url: `/${rel}${url.search}`, headers, body: null }, 60000);
  if (!res) return text(504, 'The studio took too long to answer.');
  if (!res.ok) return text(res.status || 500, res.error || 'Error');
  const status = res.status || 200;
  const out = new Headers(res.headers || {});
  out.set('x-content-type-options', 'nosniff');
  out.set('cache-control', 'no-store');
  return new Response(status === 204 || status === 304 ? null : res.body, { status, headers: out });
}

// ------------------------------------------------------------------ shared to the studio
// The installed studio is in the phone's share sheet (manifest share_target). What another app shares
// arrives as a form post; it waits in a cache until the studio opens and Compass takes it.
const SHARE_CACHE = 'smartai-share';
async function receiveShare(req) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const key = (name) => new URL(`${SHARE_BASE}__share/${id}/${name}`, self.location.origin).href;
  const back = (q) => Response.redirect(new URL(`${SHARE_BASE}share-target?${q}`, self.location.origin).href, 303);
  try {
    const form = await req.formData();
    const cache = await caches.open(SHARE_CACHE);
    for (const k of await cache.keys()) { // a share nobody opened within a day is dropped
      const m = k.url.match(/__share\/([a-z0-9]+)\//);
      if (!m || Date.now() - parseInt(m[1].slice(0, 8), 36) > 86_400_000) await cache.delete(k);
    }
    const files = [];
    for (const f of form.getAll('files')) {
      if (typeof f === 'string' || !f.size || f.size > 25 * 1024 * 1024 || files.length >= 6) continue;
      const fk = `f${files.length}`;
      await cache.put(key(fk), new Response(f, { headers: { 'content-type': f.type || 'application/octet-stream' } }));
      files.push({ key: fk, name: String(f.name || fk).slice(0, 120), type: f.type || '' });
    }
    const meta = { title: String(form.get('title') || '').slice(0, 500), text: String(form.get('text') || '').slice(0, 20_000), url: String(form.get('url') || '').slice(0, 2000), files };
    await cache.put(key('meta.json'), new Response(JSON.stringify(meta), { headers: { 'content-type': 'application/json' } }));
    return back(`shared=${id}`);
  } catch {
    return back('failed=1');
  }
}
