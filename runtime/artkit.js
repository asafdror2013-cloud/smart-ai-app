// ArtKit — runtime for Special Art projects: GPU shaders, generative canvas pieces, deterministic noise,
// palettes, stills/video capture and a fast, offline media gallery.
//
//   import { shader, generative, gallery, noise, palettes, record, snapshot } from 'artkit';
//
// Temporal consistency rule: everything is a pure function of time. Per-element randomness comes from
// a seeded generator that is re-seeded every frame (ctx.rand), so nothing flickers between frames.
const pieces = [];
window.__ARTKIT = { pieces, flicker: (i = 0, frames) => measureFlicker(pieces[i]?.canvas, { frames }) };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- seeded random + noise ----
export function rng(seed = 1) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GRAD3 = [[1, 1, 0], [-1, 1, 0], [1, -1, 0], [-1, -1, 0], [1, 0, 1], [-1, 0, 1], [1, 0, -1], [-1, 0, -1], [0, 1, 1], [0, -1, 1], [0, 1, -1], [0, -1, -1]];
function makeNoise(seed = 1) {
  const r = rng(seed);
  const p = new Uint8Array(256).map((_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  const perm = new Uint8Array(512), pm12 = new Uint8Array(512);
  for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; pm12[i] = perm[i] % 12; }
  const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6, F3 = 1 / 3, G3 = 1 / 6;
  function n2(xin, yin) {
    const s = (xin + yin) * F2, i = Math.floor(xin + s), j = Math.floor(yin + s);
    const t = (i + j) * G2, x0 = xin - (i - t), y0 = yin - (j - t);
    const i1 = x0 > y0 ? 1 : 0, j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
    const ii = i & 255, jj = j & 255;
    let n = 0;
    let t0 = 0.5 - x0 * x0 - y0 * y0; if (t0 > 0) { const g = GRAD3[pm12[ii + perm[jj]]]; t0 *= t0; n += t0 * t0 * (g[0] * x0 + g[1] * y0); }
    let t1 = 0.5 - x1 * x1 - y1 * y1; if (t1 > 0) { const g = GRAD3[pm12[ii + i1 + perm[jj + j1]]]; t1 *= t1; n += t1 * t1 * (g[0] * x1 + g[1] * y1); }
    let t2 = 0.5 - x2 * x2 - y2 * y2; if (t2 > 0) { const g = GRAD3[pm12[ii + 1 + perm[jj + 1]]]; t2 *= t2; n += t2 * t2 * (g[0] * x2 + g[1] * y2); }
    return 70 * n;
  }
  function n3(xin, yin, zin) {
    const s = (xin + yin + zin) * F3, i = Math.floor(xin + s), j = Math.floor(yin + s), k = Math.floor(zin + s);
    const t = (i + j + k) * G3, x0 = xin - (i - t), y0 = yin - (j - t), z0 = zin - (k - t);
    let i1, j1, k1, i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 1; k2 = 0; } else if (x0 >= z0) { i1 = 1; j1 = 0; k1 = 0; i2 = 1; j2 = 0; k2 = 1; } else { i1 = 0; j1 = 0; k1 = 1; i2 = 1; j2 = 0; k2 = 1; }
    } else if (y0 < z0) { i1 = 0; j1 = 0; k1 = 1; i2 = 0; j2 = 1; k2 = 1; } else if (x0 < z0) { i1 = 0; j1 = 1; k1 = 0; i2 = 0; j2 = 1; k2 = 1; } else { i1 = 0; j1 = 1; k1 = 0; i2 = 1; j2 = 1; k2 = 0; }
    const pts = [[x0, y0, z0, 0, 0, 0], [x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, i1, j1, k1], [x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, i2, j2, k2], [x0 - 1 + 3 * G3, y0 - 1 + 3 * G3, z0 - 1 + 3 * G3, 1, 1, 1]];
    const ii = i & 255, jj = j & 255, kk = k & 255;
    let n = 0;
    for (const [x, y, z, a, b, c] of pts) {
      let tt = 0.6 - x * x - y * y - z * z;
      if (tt < 0) continue;
      const g = GRAD3[pm12[ii + a + perm[jj + b + perm[kk + c]]]];
      tt *= tt;
      n += tt * tt * (g[0] * x + g[1] * y + g[2] * z);
    }
    return 32 * n;
  }
  const fbm = (x, y, z = 0, octaves = 4) => {
    let v = 0, amp = 0.5, f = 1;
    for (let o = 0; o < octaves; o++) { v += amp * n3(x * f, y * f, z * f); f *= 2; amp *= 0.5; }
    return v;
  };
  return { n2, n3, fbm };
}
export const noise = makeNoise(1337);
export { makeNoise };

// ---- palettes ----
const hex = (h) => { const n = parseInt(h.replace('#', '').replace(/^(.)(.)(.)$/, '$1$1$2$2$3$3'), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export const palettes = {
  hex,
  css: ([r, g, b], a = 1) => `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`,
  mix: (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
  /** Inigo Quilez cosine palette: returns t -> [r,g,b] */
  cosine: (a, b, c, d) => (t) => a.map((_, i) => Math.min(1, Math.max(0, a[i] + b[i] * Math.cos(6.28318 * (c[i] * t + d[i]))))),
  /** Smooth ramp through a list of hex colours: t -> [r,g,b] */
  ramp(list) {
    const cols = list.map(hex);
    return (t) => {
      const x = Math.min(0.9999, Math.max(0, t)) * (cols.length - 1);
      const i = Math.floor(x);
      return palettes.mix(cols[i], cols[Math.min(cols.length - 1, i + 1)], x - i);
    };
  },
  /** The app's palette from CSS tokens (--art-1 … --art-5, falling back to the colour tokens). */
  fromTokens() {
    const cs = getComputedStyle(document.documentElement);
    const names = ['--art-1', '--art-2', '--art-3', '--art-4', '--art-5'];
    let list = names.map((n) => cs.getPropertyValue(n).trim()).filter(Boolean);
    if (list.length < 2) list = ['--color-primary', '--color-secondary', '--color-accent', '--color-bg', '--color-text'].map((n) => cs.getPropertyValue(n).trim()).filter(Boolean);
    return list.length ? list : ['#0b0d12', '#3a86ff', '#8338ec', '#ff006e', '#ffbe0b'];
  },
};

// ---- canvas sizing ----
function sizeCanvas(canvas, dprCap) {
  const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; return true; }
  return false;
}

function loop(piece, frame) {
  let raf = 0, last = 0, visible = true, running = false;
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && running) tick(performance.now()); }) : null;
  io?.observe(piece.canvas);
  const tick = (now) => {
    if (!running || !visible || document.hidden) { raf = 0; return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    piece.time += dt * piece.speed;
    frame(piece.time, dt);
    raf = requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && running && !raf) { last = 0; raf = requestAnimationFrame(tick); } });
  return {
    start() { if (running) return; running = true; last = 0; if (reduced) { frame(piece.time, 0); running = false; return; } raf = requestAnimationFrame(tick); },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; },
    dispose() { this.stop(); io?.disconnect(); },
  };
}

// ---- GPU shader pieces ----
const HEADER = `#version 300 es
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uPalette[5];
uniform float uSeed;
out vec4 fragColor;
vec3 palette(float t, vec3 a, vec3 b, vec3 c, vec3 d) { return a + b * cos(6.28318 * (c * t + d)); }
vec3 paletteRamp(float t) { t = clamp(t, 0.0, 0.9999) * 4.0; int i = int(floor(t)); vec3 c0 = uPalette[0]; vec3 c1 = uPalette[1];
  if (i == 1) { c0 = uPalette[1]; c1 = uPalette[2]; } else if (i == 2) { c0 = uPalette[2]; c1 = uPalette[3]; } else if (i >= 3) { c0 = uPalette[3]; c1 = uPalette[4]; }
  return mix(c0, c1, smoothstep(0.0, 1.0, fract(t))); }
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32 + uSeed); return fract(p.x * p.y); }
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g; vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx; vec3 x2 = x0 - i2 + C.yyy; vec3 x3 = x0 - D.yyy; i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857; vec3 ns = n_ * D.wyz - D.xzx; vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_); vec4 x = x_ * ns.x + ns.yyyy; vec4 y = y_ * ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw); vec4 s0 = floor(b0) * 2.0 + 1.0; vec4 s1 = floor(b1) * 2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x); vec3 p1 = vec3(a0.zw, h.y); vec3 p2 = vec3(a1.xy, h.z); vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3))); p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0); m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3))); }
float fbm(vec3 p) { float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * snoise(p); p *= 2.02; a *= 0.5; } return v; }
#line 1
`;

/**
 * Run a fragment shader full-screen on a canvas. Write only `void main() { ... fragColor = vec4(col, 1.0); }`;
 * the header provides uTime, uResolution, uMouse, uPalette[5], uSeed, palette(), paletteRamp(), hash(), snoise(), fbm().
 */
export function shader(canvas, frag, { palette, seed = 1, speed = 1, dpr = 1.5, uniforms = {}, title = 'Shader' } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  if (!gl) {
    const ctx = canvas.getContext('2d');
    if (ctx) { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
    console.warn('[artkit] WebGL2 unavailable');
    return { canvas, start() {}, stop() {}, setUniform() {}, render() {}, dispose() {} };
  }
  const src = frag.includes('#version') ? frag : HEADER + frag;
  const compile = (type, code) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Shader compile error in "${title}": ${gl.getShaderInfoLog(s)}`);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }'));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, src));
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Shader link error in "${title}": ${gl.getProgramInfoLog(prog)}`);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const loc = (n) => gl.getUniformLocation(prog, n);
  const pal = (palette || palettes.fromTokens()).slice(0, 5);
  while (pal.length < 5) pal.push(pal[pal.length - 1] || '#ffffff');
  gl.uniform3fv(loc('uPalette'), new Float32Array(pal.flatMap(hex)));
  gl.uniform1f(loc('uSeed'), seed);
  const mouse = [0.5, 0.5];
  canvas.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse[0] = (e.clientX - r.left) / r.width; mouse[1] = 1 - (e.clientY - r.top) / r.height; });
  const custom = { ...uniforms };
  const piece = { kind: 'shader', title, canvas, time: 0, speed, resolution: 1 };
  // Dynamic resolution: when frames get slow (big screen, weak GPU) render fewer pixels; recover when
  // smooth. Judged on wall-clock time between frames, about twice a second (at once if a frame is very slow).
  let lastCall = 0, acc = 0, n = 0;
  const render = (t = piece.time, dt = 0) => {
    const now = performance.now();
    if (dt > 0 && lastCall) {
      const ms = now - lastCall;
      if (ms < 1000) { acc += ms; n++; }
      if (n && (acc > 500 || ms > 120)) {
        const avg = acc / n;
        acc = 0; n = 0;
        if (avg > 28 && piece.resolution > 0.35) piece.resolution = Math.max(0.35, piece.resolution * (avg > 80 ? 0.6 : 0.8));
        else if (avg < 14 && piece.resolution < 1) piece.resolution = Math.min(1, piece.resolution * 1.15);
      }
    }
    lastCall = now;
    sizeCanvas(canvas, dpr * piece.resolution);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(loc('uTime'), t);
    gl.uniform2f(loc('uResolution'), canvas.width, canvas.height);
    gl.uniform2f(loc('uMouse'), mouse[0], mouse[1]);
    for (const [k, v] of Object.entries(custom)) {
      const l = loc(k);
      if (!l) continue;
      if (typeof v === 'number') gl.uniform1f(l, v);
      else if (v.length === 2) gl.uniform2fv(l, v);
      else if (v.length === 3) gl.uniform3fv(l, v);
      else if (v.length === 4) gl.uniform4fv(l, v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const lp = loop(piece, (t, dt) => render(t, dt));
  Object.assign(piece, { ...lp, render, setUniform: (k, v) => { custom[k] = v; }, snapshot: (type, q) => snapshot(canvas, type, q) });
  pieces.push(piece);
  render(0);
  piece.start();
  return piece;
}

/**
 * Generative 2D canvas piece. draw(ctx, { t, dt, w, h, rand, noise, palette, frame }) runs every frame;
 * ctx is in CSS pixels. rand() is re-seeded every frame, so per-element randomness is stable over time.
 */
export function generative(canvas, draw, { seed = 7, speed = 1, dpr = 2, title = 'Generative', palette } = {}) {
  const ctx = canvas.getContext('2d');
  const n = makeNoise(seed);
  const pal = palette || palettes.fromTokens();
  let frameNo = 0;
  const piece = { kind: 'canvas', title, canvas, time: 0, speed };
  const render = (t = piece.time, dt = 0) => {
    sizeCanvas(canvas, dpr);
    const scale = canvas.width / Math.max(1, canvas.clientWidth);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw(ctx, { t, dt, w: canvas.clientWidth, h: canvas.clientHeight, rand: rng(seed), noise: n, palette: pal, frame: frameNo++ });
  };
  const lp = loop(piece, (t, dt) => render(t, dt));
  Object.assign(piece, { ...lp, render, snapshot: (type, q) => snapshot(canvas, type, q) });
  pieces.push(piece);
  render(0, 0);
  piece.start();
  return piece;
}

/** Still image of a canvas (WebP by default — small and fast in Chrome). */
export function snapshot(canvas, type = 'image/webp', quality = 0.92) {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), type, quality));
}

/** Record a live canvas to a WebM video in real time. */
export function record(canvas, { seconds = 6, fps = 30 } = {}) {
  const types = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = types.find((t) => window.MediaRecorder?.isTypeSupported?.(t));
  if (!mimeType) return Promise.reject(new Error('Video recording is not supported in this browser'));
  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 6_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  return new Promise((resolve, reject) => {
    rec.onstop = () => resolve(new Blob(chunks, { type: 'video/webm' }));
    rec.onerror = (e) => reject(e.error || new Error('Recording failed'));
    rec.start(250);
    setTimeout(() => rec.state !== 'inactive' && rec.stop(), seconds * 1000);
  });
}

/** Temporal-consistency meter: mean luminance change between frames and the worst spike (0..1). */
export async function measureFlicker(source, { frames = 24, interval = 50 } = {}) {
  if (!source) return null;
  const w = 64, h = 64;
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const ctx = c.getContext('2d', { willReadFrequently: true });
  let prev = null;
  const diffs = [];
  for (let f = 0; f < frames; f++) {
    ctx.drawImage(source, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;
    const lum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
    if (prev) { let s = 0; for (let i = 0; i < lum.length; i++) s += Math.abs(lum[i] - prev[i]); diffs.push(s / lum.length); }
    prev = lum;
    await new Promise((r) => setTimeout(r, interval));
  }
  const mean = diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length);
  const sorted = [...diffs].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] || 0;
  const spike = Math.max(0, ...diffs.map((d) => d - median));
  return { mean: +mean.toFixed(4), median: +median.toFixed(4), spike: +spike.toFixed(4), flickers: spike > Math.max(0.08, median * 4) };
}

/** Load the media manifest written by the studio (media/manifest.json). */
export async function loadManifest(url = './media/manifest.json') {
  try {
    const res = await fetch(url);
    return res.ok ? (await res.json()).items || [] : [];
  } catch {
    return [];
  }
}

// ---- gallery ----
const h = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
};
async function download(item, live) {
  let blob, name = (item.title || 'artwork').replace(/[^\w-]+/g, '-').toLowerCase();
  if (live) {
    blob = await snapshot(live.canvas, 'image/png');
    name += '.png';
  } else {
    blob = await fetch(item.src).then((r) => r.blob());
    name += `.${(item.src.split('.').pop() || 'bin').split('?')[0]}`;
  }
  const a = h('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

/**
 * Responsive gallery with a full-screen viewer (swipe, arrows, Esc), lazy media and downloads.
 * items: [{ type: 'image'|'video'|'shader'|'canvas', src, poster, title, caption, mount(canvas) => piece }]
 */
export function gallery(el, items, { title = '', columns = 'auto' } = {}) {
  el.classList.add('art-gallery');
  if (columns !== 'auto') el.style.setProperty('--art-cols', columns);
  const lives = new Map();
  const cards = items.map((item, i) => {
    let media;
    if (item.type === 'image') media = h('img', { src: item.src, alt: item.alt || item.title || '', loading: 'lazy', decoding: 'async', width: item.width, height: item.height });
    else if (item.type === 'video') media = h('video', { src: item.src, poster: item.poster, muted: true, loop: true, playsinline: true, preload: 'metadata', 'aria-label': item.title || 'Video' });
    else {
      media = h('canvas', { 'aria-label': item.alt || item.title || 'Live artwork', role: 'img' });
      queueMicrotask(() => { try { lives.set(i, item.mount(media)); } catch (err) { console.error(err); } });
    }
    if (item.type === 'video') {
      const io = new IntersectionObserver(([e]) => (e.isIntersecting ? media.play().catch(() => {}) : media.pause()));
      io.observe(media);
    }
    return h('figure', { class: `art-card art-${item.type}`, tabindex: '0', role: 'button', 'aria-label': `Open ${item.title || 'artwork'}`, onclick: () => open(i), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } } },
      h('div', { class: 'art-media' }, media, item.type === 'video' ? h('span', { class: 'art-badge' }, 'Video') : item.type === 'shader' || item.type === 'canvas' ? h('span', { class: 'art-badge' }, 'Live') : null),
      item.title ? h('figcaption', {}, h('b', {}, item.title), item.caption ? h('span', {}, item.caption) : null) : null);
  });
  el.replaceChildren(...(title ? [h('h2', { class: 'art-gallery-title' }, title)] : []), h('div', { class: 'art-grid' }, cards));

  let viewer = null, index = 0, livePiece = null;
  function open(i) {
    index = (i + items.length) % items.length;
    const item = items[index];
    livePiece?.dispose?.();
    livePiece = null;
    let media;
    if (item.type === 'image') media = h('img', { src: item.src, alt: item.alt || item.title || '' });
    else if (item.type === 'video') media = h('video', { src: item.src, poster: item.poster, controls: true, autoplay: true, loop: true, playsinline: true });
    else { media = h('canvas', { class: 'art-live', role: 'img', 'aria-label': item.title || 'Live artwork' }); queueMicrotask(() => { livePiece = item.mount(media); }); }
    const close = () => { livePiece?.dispose?.(); livePiece = null; viewer?.remove(); viewer = null; document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') open(index + 1); if (e.key === 'ArrowLeft') open(index - 1); };
    viewer?.remove();
    document.removeEventListener('keydown', onKey);
    viewer = h('div', { class: 'art-viewer', role: 'dialog', 'aria-modal': 'true', 'aria-label': item.title || 'Artwork' },
      h('div', { class: 'art-viewer-media' }, media),
      h('div', { class: 'art-viewer-bar' },
        h('div', {}, h('b', {}, item.title || ''), item.caption ? h('span', {}, item.caption) : null),
        h('div', { class: 'art-viewer-actions' },
          h('button', { 'aria-label': 'Previous', onclick: () => open(index - 1) }, '‹'),
          h('button', { 'aria-label': 'Next', onclick: () => open(index + 1) }, '›'),
          h('button', { 'aria-label': 'Download', onclick: () => download(item, livePiece) }, '⤓'),
          h('button', { 'aria-label': 'Close', onclick: close }, '✕'))));
    let sx = null;
    viewer.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    viewer.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 60) open(index + (e.clientX < sx ? 1 : -1)); sx = null; });
    document.body.append(viewer);
    document.addEventListener('keydown', onKey);
    viewer.querySelector('button[aria-label="Close"]').focus();
  }
  return { open, pieces: lives };
}

/**
 * A viewer's choice kept between visits (seed, palette, a slider), so the piece reopens as they left it.
 * const seed = remember('seed', 7); seed.value; seed.set(42).
 */
export function remember(key, initial = null) {
  const k = `art:${document.title || 'piece'}:${key}`;
  let value = initial;
  try { const raw = localStorage.getItem(k); if (raw !== null) value = JSON.parse(raw); } catch { /* storage disabled */ }
  return {
    get value() { return value; },
    set(next) { value = next; try { localStorage.setItem(k, JSON.stringify(next)); } catch { /* full or disabled */ } return value; },
  };
}

export default { shader, generative, gallery, noise, makeNoise, rng, palettes, snapshot, record, measureFlicker, loadManifest, remember };
