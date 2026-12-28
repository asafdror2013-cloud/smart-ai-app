// Smart AI Studio — PWA runtime added to every generated app.
// Registers the service worker, offers one-click install, announces updates and offline state.
// UI lives in a Shadow DOM so it never collides with the app's own styles.
const inPreview = location.pathname.includes('/__preview/') || location.pathname.includes('/__qa-preview/') || new URLSearchParams(location.search).has('no-sw');
const DISMISS_KEY = 'smartai:install-dismissed';
const state = { installable: false, installed: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, offline: !navigator.onLine, updateReady: false };
let deferredPrompt = null;
let waitingWorker = null;

const host = document.createElement('div');
host.setAttribute('data-smartai-pwa', '');
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>
  :host { all: initial; }
  .wrap { position: fixed; z-index: 2147483000; left: 50%; transform: translateX(-50%); bottom: max(16px, env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 8px; align-items: center; pointer-events: none; font: 500 14px/1.3 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .chip { pointer-events: auto; display: none; align-items: center; gap: 10px; padding: 10px 12px 10px 16px; border-radius: 999px; color: var(--fg, #fff); background: var(--bg, rgba(20,22,28,.92)); box-shadow: 0 8px 30px rgba(0,0,0,.28); border: 1px solid rgba(255,255,255,.12); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); animation: rise .35s cubic-bezier(.2,.8,.2,1); }
  .chip.show { display: flex; }
  button { font: inherit; border: 0; border-radius: 999px; padding: 8px 14px; cursor: pointer; min-height: 36px; }
  .primary { background: var(--accent, #6ea8fe); color: var(--on-accent, #0b0d12); font-weight: 650; }
  .ghost { background: transparent; color: inherit; opacity: .75; padding: 8px 10px; }
  .ghost:hover { opacity: 1; }
  button:focus-visible { outline: 2px solid var(--accent, #6ea8fe); outline-offset: 2px; }
  .offline { background: #3b2f12; color: #ffe2a8; }
  @keyframes rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .chip { animation: none; } }
</style>
<div class="wrap" role="region" aria-label="App status">
  <div class="chip offline" id="offline" role="status"><span>Offline — your data is saved on this device</span></div>
  <div class="chip" id="update" role="status"><span>A new version is ready</span><button class="primary" id="reload">Update</button></div>
  <div class="chip" id="install"><span id="install-text">Install this app</span><button class="primary" id="install-btn">Install</button><button class="ghost" id="install-x" aria-label="Not now">✕</button></div>
</div>`;

function themeFromApp() {
  const cs = getComputedStyle(document.documentElement);
  const pick = (...names) => names.map((n) => cs.getPropertyValue(n).trim()).find(Boolean);
  const accent = pick('--color-primary', '--accent', '--primary');
  const onAccent = pick('--color-on-primary', '--on-primary');
  const surface = pick('--color-surface', '--surface');
  const text = pick('--color-text', '--text');
  if (accent) host.style.setProperty('--accent', accent);
  if (onAccent) host.style.setProperty('--on-accent', onAccent);
  if (surface) host.style.setProperty('--bg', surface);
  if (text) host.style.setProperty('--fg', text);
}

const $ = (id) => root.getElementById(id);
function render() {
  const dismissed = Number(localStorage.getItem(DISMISS_KEY) || 0) > Date.now();
  $('install').classList.toggle('show', state.installable && !state.installed && !dismissed && !inPreview);
  $('update').classList.toggle('show', state.updateReady);
  $('offline').classList.toggle('show', state.offline);
  window.__PWA = { ...state, install, preview: inPreview };
}

async function install() {
  if (!deferredPrompt) return false;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice.catch(() => ({ outcome: 'dismissed' }));
  deferredPrompt = null;
  state.installable = false;
  render();
  return choice.outcome === 'accepted';
}

function mount() {
  if (!document.body) return requestAnimationFrame(mount);
  document.body.appendChild(host);
  themeFromApp();
  render();
  $('install-btn').addEventListener('click', install);
  $('install-x').addEventListener('click', () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now() + 7 * 864e5));
    render();
  });
  $('reload').addEventListener('click', () => {
    if (waitingWorker) waitingWorker.postMessage('SKIP_WAITING');
    else location.reload();
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  state.installable = true;
  render();
});
window.addEventListener('appinstalled', () => {
  state.installed = true;
  state.installable = false;
  render();
});
window.addEventListener('online', () => { state.offline = false; render(); });
window.addEventListener('offline', () => { state.offline = true; render(); });

async function registerSW() {
  if (inPreview || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register(new URL('./sw.js', document.baseURI), { scope: './' });
    const track = (worker) => {
      worker.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          waitingWorker = worker;
          state.updateReady = true;
          render();
        }
      });
    };
    if (reg.waiting && navigator.serviceWorker.controller) {
      waitingWorker = reg.waiting;
      state.updateReady = true;
      render();
    }
    reg.addEventListener('updatefound', () => reg.installing && track(reg.installing));
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading || !state.updateReady) return;
      reloading = true;
      location.reload();
    });
    // Check for a newer version when the app comes back to the foreground.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
  } catch (err) {
    console.warn('[pwa] service worker registration failed:', err.message);
  }
}

mount();
if (document.readyState === 'complete') registerSW();
else window.addEventListener('load', registerSW);
