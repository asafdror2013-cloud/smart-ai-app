// Smart AI Studio — live-preview bridge. Injected only into /__preview/ pages, never into installed apps.
// Talks to the studio (parent window) with postMessage: live design-token and tuning tweaks,
// element picking, console capture and route reporting.
(() => {
  const script = document.currentScript;
  const allowed = (script?.dataset.studioOrigins || '').split(',').filter(Boolean);
  const parentWin = window.parent !== window ? window.parent : null;
  if (!parentWin) return;
  let studioOrigin = allowed[0] || '*';

  const send = (msg) => {
    try { parentWin.postMessage({ __smartai: true, ...msg }, studioOrigin); } catch { /* parent gone */ }
  };
  const fmt = (v) => {
    if (v instanceof Error) return `${v.name}: ${v.message}`;
    if (typeof v === 'string') return v;
    try { return JSON.stringify(v, (k, x) => (x instanceof Node ? `<${x.nodeName.toLowerCase()}>` : x)).slice(0, 2000); } catch { return String(v); }
  };

  // ---- Console capture ----
  for (const level of ['log', 'info', 'warn', 'error']) {
    const orig = console[level].bind(console);
    console[level] = (...args) => {
      orig(...args);
      send({ type: 'console', level, text: args.map(fmt).join(' ').slice(0, 4000) });
    };
  }
  window.addEventListener('error', (e) => {
    send({ type: 'console', level: 'error', text: `${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno})`, stack: e.error?.stack?.slice(0, 2000) });
  });
  window.addEventListener('unhandledrejection', (e) => {
    send({ type: 'console', level: 'error', text: `Unhandled promise rejection: ${fmt(e.reason)}`, stack: e.reason?.stack?.slice(0, 2000) });
  });

  // ---- Design tokens ----
  function readTokens() {
    const names = new Set();
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch { continue; }
      for (const rule of rules || []) {
        if (rule.selectorText && /(^|,)\s*:root\s*(,|$)/.test(rule.selectorText)) {
          for (const prop of rule.style) if (prop.startsWith('--')) names.add(prop);
        }
      }
    }
    const cs = getComputedStyle(document.documentElement);
    const tokens = {};
    for (const n of names) tokens[n] = cs.getPropertyValue(n).trim();
    return tokens;
  }

  // ---- Element picker ----
  let picking = false;
  let overlay = null;
  function cssPath(el) {
    if (!(el instanceof Element)) return '';
    const parts = [];
    while (el && el.nodeType === 1 && parts.length < 6) {
      if (el.id) { parts.unshift(`#${CSS.escape(el.id)}`); break; }
      let part = el.nodeName.toLowerCase();
      const cls = [...el.classList].filter((c) => !c.startsWith('smartai-')).slice(0, 2);
      if (cls.length) part += '.' + cls.map((c) => CSS.escape(c)).join('.');
      const parent = el.parentElement;
      if (parent) {
        const same = [...parent.children].filter((c) => c.nodeName === el.nodeName);
        if (same.length > 1) part += `:nth-of-type(${same.indexOf(el) + 1})`;
      }
      parts.unshift(part);
      el = parent;
    }
    return parts.join(' > ');
  }
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483646;border:2px solid #7c9cff;background:rgba(124,156,255,.12);border-radius:4px;transition:all .08s ease;display:none';
    document.documentElement.appendChild(overlay);
    return overlay;
  }
  function onMove(e) {
    if (!picking) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el === overlay) return;
    const r = el.getBoundingClientRect();
    Object.assign(ensureOverlay().style, { display: 'block', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  }
  function onPick(e) {
    if (!picking) return;
    e.preventDefault();
    e.stopPropagation();
    const el = document.elementFromPoint(e.clientX, e.clientY);
    setPicking(false);
    if (!el) return;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    send({
      type: 'picked',
      selector: cssPath(el),
      tag: el.nodeName.toLowerCase(),
      text: (el.innerText || el.textContent || '').trim().slice(0, 300),
      html: el.outerHTML.slice(0, 1500),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
      styles: { color: cs.color, background: cs.backgroundColor, font: `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, padding: cs.padding, radius: cs.borderRadius },
    });
  }
  function setPicking(on) {
    picking = on;
    document.documentElement.style.cursor = on ? 'crosshair' : '';
    if (!on && overlay) overlay.style.display = 'none';
  }
  document.addEventListener('mousemove', onMove, true);
  document.addEventListener('click', onPick, true);
  document.addEventListener('keydown', (e) => { if (picking && e.key === 'Escape') { setPicking(false); send({ type: 'picked', cancelled: true }); } }, true);

  // ---- Messages from the studio ----
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || !d.__smartai) return;
    if (allowed.length && !allowed.includes(e.origin)) return;
    studioOrigin = e.origin;
    switch (d.type) {
      case 'hello':
        announce();
        break;
      case 'tokens':
        for (const [k, v] of Object.entries(d.vars || {})) if (k.startsWith('--')) document.documentElement.style.setProperty(k, String(v));
        break;
      case 'tuning':
        if (window.TUNING && d.values) {
          for (const [k, v] of Object.entries(d.values)) if (k in window.TUNING) window.TUNING[k] = v;
          window.dispatchEvent(new CustomEvent('tuning-change', { detail: d.values }));
        }
        break;
      case 'pick':
        setPicking(Boolean(d.on));
        break;
      case 'navigate':
        if (typeof d.hash === 'string' && d.hash.startsWith('#')) location.hash = d.hash;
        break;
      case 'reload':
        location.reload();
        break;
      default:
    }
  });

  function announce() {
    send({
      type: 'ready',
      title: document.title,
      hash: location.hash,
      tokens: readTokens(),
      tuning: window.TUNING_SCHEMA ? { schema: window.TUNING_SCHEMA, values: { ...window.TUNING } } : null,
      modelkit: window.__MODELKIT_REPORT || null,
    });
  }
  window.addEventListener('hashchange', () => send({ type: 'route', hash: location.hash }));
  if (document.readyState === 'complete') setTimeout(announce, 50);
  else window.addEventListener('load', () => setTimeout(announce, 50));
})();
