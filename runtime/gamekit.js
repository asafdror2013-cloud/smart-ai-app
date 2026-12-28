// GameKit — the studio's game foundation: fixed-timestep loop, unified input (keyboard,
// pointer, touch controls, gamepad), procedural sound & music, 2D particles, tweens,
// screen shake, timers, seeded randomness, saves and small math helpers.

export const reducedMotion = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isTouch = typeof matchMedia === 'function' && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);

// ------------------------------------------------------------------ math helpers
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));
/** Frame-rate independent smoothing toward b (lambda ≈ responsiveness, e.g. 10). */
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
export const approach = (v, target, delta) => (v < target ? Math.min(v + delta, target) : Math.max(v - delta, target));
export const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const angleTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
export const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const overlapRect = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
export const overlapCircle = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < (a.r + b.r) ** 2;
export function overlapRectCircle(r, c) {
  const nx = clamp(c.x, r.x, r.x + r.w), ny = clamp(c.y, r.y, r.y + r.h);
  return (c.x - nx) ** 2 + (c.y - ny) ** 2 < c.r * c.r;
}

// ------------------------------------------------------------------ seeded random
export function rng(seed = Date.now()) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.range = (a, b) => a + (b - a) * next();
  next.int = (a, b) => Math.floor(a + (b - a + 1) * next());
  next.pick = (arr) => arr[Math.floor(next() * arr.length)];
  next.chance = (p) => next() < p;
  next.sign = () => (next() < 0.5 ? -1 : 1);
  next.shuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };
  return next;
}
export const random = rng();

// ------------------------------------------------------------------ tweens & easing
export const ease = {
  linear: (t) => t,
  inQuad: (t) => t * t,
  outQuad: (t) => t * (2 - t),
  inOutQuad: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  outCubic: (t) => 1 - (1 - t) ** 3,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  outElastic: (t) => (t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
  outBounce: (t) => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  },
};

class Tweens {
  constructor() {
    this.list = [];
  }
  /** tween(target, {x: 10}, 0.3, {ease: 'outBack', delay, yoyo, repeat, onUpdate, onComplete}) */
  to(target, props, duration = 0.3, opts = {}) {
    const tw = {
      target, duration: Math.max(1e-4, duration), t: -(opts.delay || 0), ease: typeof opts.ease === 'function' ? opts.ease : ease[opts.ease || 'outCubic'],
      from: {}, to: props, opts, repeat: opts.repeat || 0, done: false, resolvers: [],
    };
    for (const k of Object.keys(props)) tw.from[k] = target[k];
    tw.cancel = () => { tw.done = true; };
    tw.then = (fn) => { tw.resolvers.push(fn); return tw; };
    this.list.push(tw);
    return tw;
  }
  update(dt) {
    for (const tw of this.list) {
      if (tw.done) continue;
      tw.t += dt;
      if (tw.t < 0) continue;
      let p = Math.min(1, tw.t / tw.duration);
      const e = tw.ease(tw.opts.yoyo ? (p < 0.5 ? p * 2 : 2 - p * 2) : p);
      for (const k of Object.keys(tw.to)) tw.target[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
      tw.opts.onUpdate?.(tw.target, p);
      if (p >= 1) {
        if (tw.repeat > 0 || tw.repeat === -1) {
          if (tw.repeat > 0) tw.repeat--;
          tw.t = 0;
        } else {
          tw.done = true;
          tw.opts.onComplete?.(tw.target);
          tw.resolvers.forEach((fn) => fn(tw.target));
        }
      }
    }
    this.list = this.list.filter((tw) => !tw.done);
  }
  clear() {
    this.list = [];
  }
}
export const tweens = new Tweens();
export const tween = (target, props, duration, opts) => tweens.to(target, props, duration, opts);

// ------------------------------------------------------------------ timers
class Timers {
  constructor() {
    this.list = [];
    this.id = 0;
  }
  after(sec, fn) {
    const t = { id: ++this.id, left: sec, fn };
    this.list.push(t);
    return t.id;
  }
  every(sec, fn) {
    const t = { id: ++this.id, left: sec, every: sec, fn };
    this.list.push(t);
    return t.id;
  }
  cancel(id) {
    this.list = this.list.filter((t) => t.id !== id);
  }
  update(dt) {
    for (const t of [...this.list]) {
      t.left -= dt;
      if (t.left <= 0) {
        t.fn();
        if (t.every) t.left += t.every;
        else this.cancel(t.id);
      }
    }
  }
  clear() {
    this.list = [];
  }
}
export const timers = new Timers();

// ------------------------------------------------------------------ screen shake (trauma model)
export class Shake {
  constructor({ maxOffset = 14, maxAngle = 0.06, decay = 1.8 } = {}) {
    Object.assign(this, { maxOffset, maxAngle, decay, trauma: 0, x: 0, y: 0, angle: 0, t: 0 });
  }
  add(amount = 0.4) {
    this.trauma = Math.min(1, this.trauma + amount * (reducedMotion ? 0.25 : 1));
  }
  update(dt) {
    this.t += dt;
    this.trauma = Math.max(0, this.trauma - this.decay * dt);
    const s = this.trauma * this.trauma;
    const n = (k) => Math.sin(this.t * 47 * k + k * 13.1) * 0.6 + Math.sin(this.t * 83 * k + k * 7.7) * 0.4;
    this.x = this.maxOffset * s * n(1);
    this.y = this.maxOffset * s * n(2.3);
    this.angle = this.maxAngle * s * n(3.7);
    return this;
  }
}

// ------------------------------------------------------------------ saves
// Kept between visits: in the studio's sandbox through the host page, elsewhere in this origin's storage.
const prefix = `gk:${typeof location !== 'undefined' ? location.pathname : ''}:`;
export const save = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(prefix + key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    } catch { /* storage full or disabled */ }
  },
  /** Records a score; returns { best, isNew }. */
  highScore(key, score) {
    const best = save.get(`hs:${key}`, 0);
    if (score > best) {
      save.set(`hs:${key}`, score);
      return { best: score, isNew: true };
    }
    return { best, isNew: false };
  },
  remove(key) {
    try { localStorage.removeItem(prefix + key); } catch { /* storage disabled */ }
  },
};

/**
 * The game's save slot, so a player never loses progress. It saves get()'s state every few seconds
 * while the page is open, and at once when the game pauses, the tab is hidden or the game is closed.
 *
 *   const slot = progress({ version: 1, get: () => (playing ? { level, score, player: { x, y }, hp } : null), set: (s) => load(s), game });
 *   if (slot.has()) showContinue(slot.info().at);   // title screen: Continue + New game
 *   slot.continue();   // puts the saved state back through set()
 *   slot.clear();      // New game (or after a run ends, if the design restarts runs)
 *
 * get() returns plain JSON, or null when there's nothing worth continuing (title screen, game over).
 * Bump `version` when the saved shape changes: older saves are then ignored instead of breaking the game.
 */
export function progress({ key = 'main', version = 1, get = null, set = null, every = 5, game = null } = {}) {
  const k = `slot:${key}`;
  const read = () => {
    const v = save.get(k, null);
    return v && v.v === version && v.state != null ? v : null;
  };
  let timer = null;
  const slot = {
    has: () => Boolean(read()),
    /** { at, meta } of the saved game, or null */
    info() {
      const v = read();
      return v ? { at: v.at, meta: v.meta ?? null } : null;
    },
    load: () => read()?.state ?? null,
    continue() {
      const v = read();
      if (!v) return false;
      set?.(v.state);
      return true;
    },
    /** Save now; meta is a short label shown next to Continue (e.g. 'Level 3'). */
    save(meta) {
      if (!get) return false;
      let state;
      try { state = get(); } catch (err) { console.warn('[gamekit] progress get() failed', err); return false; }
      if (state == null) return false;
      save.set(k, { v: version, at: Date.now(), state, meta: meta ?? null });
      return true;
    },
    clear: () => save.remove(k),
    stop() { clearInterval(timer); timer = null; },
  };
  if (get && typeof window !== 'undefined') {
    const now = () => slot.save();
    window.addEventListener('pagehide', now);
    window.addEventListener('smartai:save', now); // the studio asks just before it closes the game
    document.addEventListener('visibilitychange', () => { if (document.hidden) now(); });
    game?.onPause?.((paused) => { if (paused) now(); });
    if (every > 0) timer = setInterval(now, every * 1000);
  }
  return slot;
}

// ------------------------------------------------------------------ input
const DEFAULT_BINDINGS = {
  left: ['ArrowLeft', 'KeyA', 'pad:left', 'stick:left'],
  right: ['ArrowRight', 'KeyD', 'pad:right', 'stick:right'],
  up: ['ArrowUp', 'KeyW', 'pad:up', 'stick:up'],
  down: ['ArrowDown', 'KeyS', 'pad:down', 'stick:down'],
  jump: ['Space', 'KeyZ', 'pad:a'],
  action: ['KeyX', 'KeyJ', 'pad:x'],
  confirm: ['Enter', 'Space', 'pad:a'],
  pause: ['Escape', 'KeyP', 'pad:start'],
};
const PAD = { 'pad:a': 0, 'pad:b': 1, 'pad:x': 2, 'pad:y': 3, 'pad:lb': 4, 'pad:rb': 5, 'pad:lt': 6, 'pad:rt': 7, 'pad:back': 8, 'pad:start': 9, 'pad:up': 12, 'pad:down': 13, 'pad:left': 14, 'pad:right': 15 };

export class Input {
  constructor({ bindings = {}, element = window } = {}) {
    this.bindings = { ...DEFAULT_BINDINGS, ...bindings };
    this.held = new Set();
    this.pendingDown = new Set();
    this.pendingUp = new Set();
    this.pressedNow = new Set();
    this.releasedNow = new Set();
    this.padPrev = new Set();
    this.stick = { x: 0, y: 0 };
    this.touchStick = { x: 0, y: 0 };
    this.pointer = { x: 0, y: 0, down: false, pressed: false, released: false };
    this._pointerPending = { pressed: false, released: false };
    this.element = element;
    const bound = new Set(Object.values(this.bindings).flat());
    this._onKeyDown = (e) => {
      if (bound.has(e.code) && !e.metaKey && !e.ctrlKey) e.preventDefault();
      if (e.repeat) return;
      this._down(e.code);
    };
    this._onKeyUp = (e) => this._up(e.code);
    this._onBlur = () => {
      for (const c of this.held) this.pendingUp.add(c);
      this.held.clear();
    };
    const target = element === window ? window : element;
    this._onPointer = (e) => {
      const r = target === window ? { left: 0, top: 0 } : target.getBoundingClientRect();
      this.pointer.x = e.clientX - r.left;
      this.pointer.y = e.clientY - r.top;
      if (e.type === 'pointerdown') {
        this.pointer.down = true;
        this._pointerPending.pressed = true;
        this._down(`Mouse${e.button}`);
      } else if (e.type === 'pointerup' || e.type === 'pointercancel') {
        this.pointer.down = false;
        this._pointerPending.released = true;
        this._up(`Mouse${e.button}`);
      }
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
    for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) target.addEventListener(t, this._onPointer);
  }
  _down(code) {
    if (!this.held.has(code)) {
      this.held.add(code);
      this.pendingDown.add(code);
    }
  }
  _up(code) {
    if (this.held.has(code)) {
      this.held.delete(code);
      this.pendingUp.add(code);
    }
  }
  /** Called by Game at the start of every fixed update step. */
  beginStep() {
    this._pollPad();
    this.pressedNow = this.pendingDown;
    this.releasedNow = this.pendingUp;
    this.pendingDown = new Set();
    this.pendingUp = new Set();
    this.pointer.pressed = this._pointerPending.pressed;
    this.pointer.released = this._pointerPending.released;
    this._pointerPending = { pressed: false, released: false };
  }
  _pollPad() {
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
    const now = new Set();
    this.stick = { x: 0, y: 0 };
    for (const p of pads) {
      for (const [code, idx] of Object.entries(PAD)) if (p.buttons[idx]?.pressed) now.add(code);
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (Math.hypot(ax, ay) > 0.22) {
        this.stick = { x: ax, y: ay };
        if (ax < -0.4) now.add('stick:left');
        if (ax > 0.4) now.add('stick:right');
        if (ay < -0.4) now.add('stick:up');
        if (ay > 0.4) now.add('stick:down');
      }
    }
    const t = this.touchStick;
    if (t.x < -0.35) now.add('touch:left');
    if (t.x > 0.35) now.add('touch:right');
    if (t.y < -0.35) now.add('touch:up');
    if (t.y > 0.35) now.add('touch:down');
    for (const c of now) if (!this.padPrev.has(c)) this._down(c);
    for (const c of this.padPrev) if (!now.has(c) && !c.startsWith('touchbtn:')) this._up(c);
    this.padPrev = now;
  }
  _codes(action) {
    return [...(this.bindings[action] || []), `touch:${action}`, `touchbtn:${action}`];
  }
  /** Held this step. */
  down(action) {
    return this._codes(action).some((c) => this.held.has(c));
  }
  /** Went down this step (edge). */
  pressed(action) {
    return this._codes(action).some((c) => this.pressedNow.has(c));
  }
  released(action) {
    return this._codes(action).some((c) => this.releasedNow.has(c));
  }
  /** -1..1 between two actions, analog when a stick is used. */
  axis(neg, pos) {
    const analog = neg === 'left' || pos === 'right' ? this.stick.x || this.touchStick.x : neg === 'up' || pos === 'down' ? this.stick.y || this.touchStick.y : 0;
    if (Math.abs(analog) > 0.22) return clamp(analog, -1, 1);
    return (this.down(pos) ? 1 : 0) - (this.down(neg) ? 1 : 0);
  }
  /** Normalized movement vector from left/right/up/down. */
  vector() {
    let x = this.axis('left', 'right');
    let y = this.axis('up', 'down');
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }
  dispose() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}

/**
 * On-screen touch controls (only shown on touch devices).
 * touchControls(input, { stick: true, buttons: [{ action: 'jump', label: 'A' }], pause: true })
 */
export function touchControls(input, { stick = true, buttons = [{ action: 'jump', label: 'A' }], pause = true, accent = 'rgba(255,255,255,0.9)' } = {}) {
  const root = document.createElement('div');
  root.setAttribute('aria-hidden', 'true');
  root.setAttribute('data-gamekit-touch', '');
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:40;user-select:none;-webkit-user-select:none;touch-action:none;display:none';
  const show = () => { root.style.display = 'block'; };
  if (isTouch) show();
  window.addEventListener('touchstart', show, { once: true, passive: true });
  if (stick) {
    const base = document.createElement('div');
    base.style.cssText = 'position:absolute;left:max(24px,env(safe-area-inset-left));bottom:max(28px,env(safe-area-inset-bottom));width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,0.12);border:2px solid rgba(255,255,255,0.28);pointer-events:auto;touch-action:none;backdrop-filter:blur(2px)';
    const knob = document.createElement('div');
    knob.style.cssText = `position:absolute;left:41px;top:41px;width:50px;height:50px;border-radius:50%;background:${accent};box-shadow:0 2px 10px rgba(0,0,0,.35);transition:transform 60ms`;
    base.appendChild(knob);
    let id = null;
    const move = (e) => {
      const r = base.getBoundingClientRect();
      let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      let y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const l = Math.hypot(x, y);
      if (l > 1) { x /= l; y /= l; }
      input.touchStick = { x, y };
      knob.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
    };
    base.addEventListener('pointerdown', (e) => { id = e.pointerId; base.setPointerCapture(id); move(e); });
    base.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      input.touchStick = { x: 0, y: 0 };
      knob.style.transform = '';
    };
    base.addEventListener('pointerup', end);
    base.addEventListener('pointercancel', end);
    root.appendChild(base);
  }
  buttons.forEach((b, i) => {
    const el = document.createElement('div');
    const size = b.size || 78;
    el.textContent = b.label || b.action[0].toUpperCase();
    el.style.cssText = `position:absolute;right:calc(max(24px,env(safe-area-inset-right)) + ${(i % 2) * (size + 14)}px);bottom:calc(max(28px,env(safe-area-inset-bottom)) + ${Math.floor(i / 2) * (size + 14) + (i % 2) * 34}px);width:${size}px;height:${size}px;border-radius:50%;background:rgba(255,255,255,0.16);border:2px solid rgba(255,255,255,0.35);color:#fff;font:700 22px system-ui,sans-serif;display:grid;place-items:center;pointer-events:auto;touch-action:none`;
    const code = `touchbtn:${b.action}`;
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); el.style.background = 'rgba(255,255,255,0.4)'; input._down(code); });
    const up = () => { el.style.background = 'rgba(255,255,255,0.16)'; input._up(code); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    root.appendChild(el);
  });
  if (pause) {
    const p = document.createElement('div');
    p.textContent = 'II';
    p.style.cssText = 'position:absolute;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));width:44px;height:44px;border-radius:12px;background:rgba(0,0,0,0.35);color:#fff;font:800 16px system-ui;display:grid;place-items:center;pointer-events:auto';
    p.addEventListener('pointerdown', () => input._down('touchbtn:pause'));
    p.addEventListener('pointerup', () => input._up('touchbtn:pause'));
    root.appendChild(p);
  }
  document.body.appendChild(root);
  return { root, show, hide: () => { root.style.display = 'none'; } };
}

// ------------------------------------------------------------------ game loop
export class Game {
  /**
   * new Game({ update(dt, t), render(alpha, frameDt), input, step: 1/60, autoPause: true })
   */
  constructor({ update = () => {}, render = () => {}, input = null, step = 1 / 60, maxSubSteps = 5, autoPause = true } = {}) {
    Object.assign(this, { update, render, input, step, maxSubSteps });
    this.time = 0;
    this.frame = 0;
    this.fps = 60;
    // Per-frame JavaScript cost (ms, smoothed): game logic vs. render submission.
    this.updateMs = 0;
    this.renderMs = 0;
    // Adaptive quality: 1 = full resolution. Drops (min 0.5) when the frame rate sags, recovers when smooth.
    this.quality = 1;
    this.minQuality = 0.5;
    this.adaptiveQuality = true;
    this._qualityListeners = [];
    this.running = false;
    this._paused = false;
    this._hitStop = 0;
    this._acc = 0;
    this._last = 0;
    this._pauseListeners = [];
    this._tick = this._tick.bind(this);
    if (autoPause) {
      document.addEventListener('visibilitychange', () => { if (document.hidden && this.running) this.pause('hidden'); });
      window.addEventListener('blur', () => { if (this.running && this.autoPauseOnBlur) this.pause('blur'); });
    }
    this.autoPauseOnBlur = false;
    if (typeof window !== 'undefined') window.__GAMEKIT = this;
  }
  start() {
    if (this.running) return this;
    this.running = true;
    this._last = performance.now();
    requestAnimationFrame(this._tick);
    return this;
  }
  stop() {
    this.running = false;
  }
  get paused() {
    return this._paused;
  }
  pause(reason = 'user') {
    if (this._paused) return;
    this._paused = true;
    this._pauseListeners.forEach((fn) => fn(true, reason));
  }
  resume() {
    if (!this._paused) return;
    this._paused = false;
    this._last = performance.now();
    this._pauseListeners.forEach((fn) => fn(false));
  }
  togglePause() {
    this._paused ? this.resume() : this.pause();
  }
  onPause(fn) {
    this._pauseListeners.push(fn);
  }
  /** fn(quality) now and whenever adaptive quality changes; scale the render resolution with it. */
  onQuality(fn) {
    this._qualityListeners.push(fn);
    fn(this.quality);
    return this;
  }
  _adapt() {
    const q = this.quality;
    if (this.fps < 45 && q > this.minQuality) this.quality = Math.max(this.minQuality, Math.round((q - 0.15) * 100) / 100);
    else if (this.fps > 58 && q < 1) this.quality = Math.min(1, Math.round((q + 0.1) * 100) / 100);
    if (this.quality !== q) this._qualityListeners.forEach((fn) => fn(this.quality));
  }
  /** Freeze the simulation briefly for impact (e.g. 0.06 s on a hit). */
  hitStop(seconds = 0.06) {
    this._hitStop = Math.max(this._hitStop, seconds);
  }
  _tick(now) {
    if (!this.running) return;
    requestAnimationFrame(this._tick);
    let frameDt = Math.min(0.25, (now - this._last) / 1000);
    this._last = now;
    if (frameDt > 0) this.fps = this.fps * 0.95 + (1 / frameDt) * 0.05;
    this.frame++;
    const u0 = performance.now();
    if (!this._paused) {
      this._acc += frameDt;
      let steps = 0;
      while (this._acc >= this.step && steps < this.maxSubSteps) {
        this.input?.beginStep();
        if (this._hitStop > 0) {
          this._hitStop -= this.step;
        } else {
          this.time += this.step;
          tweens.update(this.step);
          timers.update(this.step);
          this.update(this.step, this.time);
        }
        this._acc -= this.step;
        steps++;
      }
      if (steps === this.maxSubSteps) this._acc = 0;
    } else if (this.input) {
      this.input.beginStep();
      this.update(0, this.time); // lets the game read the pause/unpause key
    }
    const u1 = performance.now();
    this.render(this._paused ? 1 : this._acc / this.step, frameDt);
    const r1 = performance.now();
    this.updateMs = this.updateMs * 0.9 + (u1 - u0) * 0.1;
    this.renderMs = this.renderMs * 0.9 + (r1 - u1) * 0.1;
    if (this.adaptiveQuality && !this._paused && this.frame % 90 === 0) this._adapt();
  }
}

// ------------------------------------------------------------------ canvas sizing
export function fitCanvas(canvas, { maxDpr = 2, onResize } = {}) {
  const view = { width: 0, height: 0, dpr: 1, scale: 1 };
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    view.dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * view.scale;
    view.width = Math.max(1, Math.round(r.width));
    view.height = Math.max(1, Math.round(r.height));
    canvas.width = Math.round(view.width * view.dpr);
    canvas.height = Math.round(view.height * view.dpr);
    onResize?.(view);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  /** Reset the 2D transform to CSS pixels. */
  view.begin = (ctx) => ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  /** Render-resolution scale (pair with game.onQuality). */
  view.setScale = (scale) => {
    if (Math.abs(scale - view.scale) < 0.01) return;
    view.scale = scale;
    resize();
  };
  return view;
}

// ------------------------------------------------------------------ 2D particles
export class Particles {
  constructor({ max = 900 } = {}) {
    this.max = max;
    this.list = [];
  }
  burst({ x, y, count = 16, speed = 160, angle = 0, spread = Math.PI * 2, life = 0.6, size = [2, 5], color = '#ffffff', gravity = 260, drag = 2.2, shape = 'circle', shrink = true } = {}) {
    const cols = Array.isArray(color) ? color : [color];
    const [s0, s1] = Array.isArray(size) ? size : [size, size];
    for (let i = 0; i < count && this.list.length < this.max; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.35 + Math.random() * 0.65);
      const l = life * (0.6 + Math.random() * 0.4);
      this.list.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: l, max: l, size: s0 + Math.random() * (s1 - s0), color: cols[i % cols.length], gravity, drag, shape, shrink, rot: Math.random() * 6.28 });
    }
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.life -= dt;
      if (p.life <= 0) { this.list.splice(i, 1); continue; }
      const d = Math.exp(-p.drag * dt);
      p.vx *= d;
      p.vy = p.vy * d + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += dt * 6;
    }
  }
  draw(ctx) {
    ctx.save();
    for (const p of this.list) {
      const f = p.life / p.max;
      const s = p.shrink ? p.size * (0.3 + 0.7 * f) : p.size;
      ctx.globalAlpha = Math.min(1, f * 1.6);
      ctx.fillStyle = p.color;
      if (p.shape === 'square') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-s, -s, s * 2, s * 2);
        ctx.restore();
      } else if (p.shape === 'spark') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, s * 0.6);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  clear() {
    this.list = [];
  }
  get count() {
    return this.list.length;
  }
}

// ------------------------------------------------------------------ sound (procedural)
const SFX = {
  jump: { wave: 'square', freq: [260, 720], dur: 0.16, volume: 0.35 },
  coin: { wave: 'square', notes: [988, 1319], noteDur: 0.06, dur: 0.2, volume: 0.3 },
  pickup: { wave: 'triangle', notes: [660, 880, 1320], noteDur: 0.05, dur: 0.2, volume: 0.4 },
  powerup: { wave: 'triangle', notes: [440, 554, 659, 880, 1109], noteDur: 0.06, dur: 0.36, volume: 0.4 },
  hit: { wave: 'sawtooth', freq: [220, 60], dur: 0.14, noise: 0.5, volume: 0.45 },
  hurt: { wave: 'square', freq: [300, 90], dur: 0.25, noise: 0.25, volume: 0.4 },
  explosion: { wave: 'noise', dur: 0.6, filter: { type: 'lowpass', freq: [2400, 120] }, volume: 0.6 },
  laser: { wave: 'sawtooth', freq: [1400, 180], dur: 0.18, volume: 0.25 },
  shoot: { wave: 'square', freq: [900, 300], dur: 0.09, volume: 0.22 },
  click: { wave: 'sine', freq: [700, 640], dur: 0.04, volume: 0.3 },
  blip: { wave: 'square', freq: [880, 880], dur: 0.05, volume: 0.2 },
  step: { wave: 'noise', dur: 0.04, filter: { type: 'highpass', freq: [1800, 1800] }, volume: 0.18 },
  whoosh: { wave: 'noise', dur: 0.3, filter: { type: 'bandpass', freq: [400, 2400], q: 2 }, volume: 0.3 },
  lose: { wave: 'triangle', notes: [523, 440, 349, 262], noteDur: 0.16, dur: 0.75, volume: 0.45 },
  win: { wave: 'triangle', notes: [523, 659, 784, 1047, 1319], noteDur: 0.1, dur: 0.8, volume: 0.45 },
};

export class Sound {
  constructor({ volume = 0.7 } = {}) {
    this.defs = { ...SFX };
    this.ctx = null;
    this._volume = save.get('sound:volume', volume);
    this._muted = save.get('sound:muted', false);
    this._music = null;
    const unlock = () => this.unlock();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
  }
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this._muted ? 0 : this._volume;
    this.master.connect(this.ctx.destination);
    this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  get muted() {
    return this._muted;
  }
  set muted(v) {
    this._muted = Boolean(v);
    save.set('sound:muted', this._muted);
    if (this.master) this.master.gain.setTargetAtTime(this._muted ? 0 : this._volume, this.ctx.currentTime, 0.02);
  }
  toggleMute() {
    this.muted = !this._muted;
    return this._muted;
  }
  get volume() {
    return this._volume;
  }
  set volume(v) {
    this._volume = clamp(v, 0, 1);
    save.set('sound:volume', this._volume);
    if (this.master && !this._muted) this.master.gain.setTargetAtTime(this._volume, this.ctx.currentTime, 0.02);
  }
  define(name, params) {
    this.defs[name] = params;
  }
  /** play('jump', { pitch: 1.2, volume: 0.8 }) */
  play(name, { pitch = 1, volume = 1, when = 0 } = {}) {
    const d = this.defs[name];
    if (!d || !this.ctx || this._muted) return;
    const ac = this.ctx;
    const t0 = ac.currentTime + when;
    const out = ac.createGain();
    const vol = (d.volume ?? 0.4) * volume;
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(vol, t0 + (d.attack ?? 0.005));
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + d.dur);
    let node = out;
    if (d.filter) {
      const f = ac.createBiquadFilter();
      f.type = d.filter.type;
      f.Q.value = d.filter.q ?? 0.8;
      f.frequency.setValueAtTime(d.filter.freq[0] * pitch, t0);
      f.frequency.exponentialRampToValueAtTime(Math.max(20, d.filter.freq[1] * pitch), t0 + d.dur);
      f.connect(out);
      node = f;
    }
    out.connect(this.master);
    const srcs = [];
    if (d.wave === 'noise' || d.noise) {
      const n = ac.createBufferSource();
      n.buffer = this.noiseBuf;
      const g = ac.createGain();
      g.gain.value = d.wave === 'noise' ? 1 : d.noise;
      n.connect(g).connect(node);
      srcs.push(n);
    }
    if (d.wave !== 'noise') {
      const o = ac.createOscillator();
      o.type = d.wave;
      if (d.notes) {
        d.notes.forEach((f, i) => o.frequency.setValueAtTime(f * pitch, t0 + i * (d.noteDur ?? 0.08)));
      } else {
        o.frequency.setValueAtTime(d.freq[0] * pitch, t0);
        o.frequency.exponentialRampToValueAtTime(Math.max(20, d.freq[1] * pitch), t0 + d.dur);
      }
      o.connect(node);
      srcs.push(o);
    }
    for (const s of srcs) {
      s.start(t0);
      s.stop(t0 + d.dur + 0.05);
    }
  }
  /** Generative background music: music({ mood: 'calm'|'upbeat'|'tense', tempo }) */
  music({ mood = 'upbeat', tempo, volume = 0.22 } = {}) {
    this.unlock();
    this.stopMusic();
    if (!this.ctx) return;
    const ac = this.ctx;
    const cfg = {
      calm: { tempo: 84, scale: [0, 3, 5, 7, 10], prog: [0, 5, 3, 4], drums: false },
      upbeat: { tempo: 118, scale: [0, 2, 4, 7, 9], prog: [0, 4, 5, 3], drums: true },
      tense: { tempo: 100, scale: [0, 1, 3, 5, 7, 8], prog: [0, 1, 0, 6], drums: true },
    }[mood] || {};
    const bpm = tempo || cfg.tempo || 110;
    const bus = ac.createGain();
    bus.gain.value = volume;
    bus.connect(this.master);
    const root = 110;
    const r = rng(7);
    let beat = 0;
    let next = ac.currentTime + 0.1;
    const spb = 60 / bpm / 2; // eighth notes
    const note = (freq, t, dur, type, gain, cutoff = 2000) => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = cutoff;
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(f).connect(g).connect(bus);
      o.start(t);
      o.stop(t + dur + 0.05);
    };
    const tick = () => {
      while (next < ac.currentTime + 0.25) {
        const bar = Math.floor(beat / 8) % cfg.prog.length;
        const chordRoot = cfg.scale[cfg.prog[bar] % cfg.scale.length] + (cfg.prog[bar] >= cfg.scale.length ? 12 : 0);
        const semis = (s) => root * 2 ** (s / 12);
        if (beat % 4 === 0) note(semis(chordRoot - 12), next, spb * 3.5, 'triangle', 0.5, 600);
        const deg = cfg.scale[r.int(0, cfg.scale.length - 1)];
        if (beat % 2 === 0 || r.chance(0.4)) note(semis(chordRoot + deg + 12), next, spb * 0.9, 'square', 0.12, 1800);
        if (cfg.drums && beat % 4 === 0) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.setValueAtTime(140, next);
          o.frequency.exponentialRampToValueAtTime(40, next + 0.12);
          g.gain.setValueAtTime(0.6, next);
          g.gain.exponentialRampToValueAtTime(0.0001, next + 0.15);
          o.connect(g).connect(bus);
          o.start(next);
          o.stop(next + 0.2);
        }
        next += spb;
        beat++;
      }
    };
    const id = setInterval(tick, 50);
    tick();
    this._music = { id, bus };
  }
  stopMusic() {
    if (!this._music) return;
    clearInterval(this._music.id);
    const g = this._music.bus;
    g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    setTimeout(() => g.disconnect(), 1200);
    this._music = null;
  }
}

// ------------------------------------------------------------------ tiny DOM helpers for HUD/menus
export const ui = {
  $: (sel) => document.querySelector(sel),
  show(sel) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (el) el.hidden = false;
  },
  hide(sel) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (el) el.hidden = true;
  },
  text(sel, value) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (el) el.textContent = String(value);
  },
  on(sel, event, fn) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    el?.addEventListener(event, fn);
  },
};
