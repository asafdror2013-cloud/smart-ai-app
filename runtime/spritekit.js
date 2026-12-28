// SpriteKit — Smart AI Studio's single, consistent 2D art method.
//
// Sprites are declarative specs built from one family of vector primitives, drawn in one style
// (flat | outline | soft) with palette roles only. Each pivot (body part) is pre-rendered once into
// a crisp offscreen cache, then animated procedurally: rigs move pivots with sine/cosine motions
// tied to delta time — never frame-by-frame drawings.
//
//   import { SpriteKit, Rig2D, motions2d, Camera2D, tilemap } from 'spritekit';
//   const kit = new SpriteKit({ style: 'outline', palette: { base: '#ffb703', dark: '#1d3557', light: '#fefae0' } });
//   const hero = kit.build({ name: 'hero', height: 48, parts: [...], pivots: { legL: { at: [-6, -14], mirror: 'x', parts: [...] } } });
//   const rig = new Rig2D(hero).add('walk', motions2d.walk(), 1);
//   rig.update(dt, { speed });  hero.draw(ctx, x, y, { rig, flip: facingLeft });
//
// Coordinates: pixels, origin at the sprite's feet (bottom-centre), x right, y DOWN (canvas convention),
// so parts above the feet have negative y. Angles in degrees.
const DEG = Math.PI / 180;
const report = (typeof window !== 'undefined' && (window.__SPRITEKIT_REPORT ||= [])) || [];

function hexToRgb(hex) {
  const m = /^#?([\da-f]{3}|[\da-f]{6})$/i.exec(String(hex).trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(hex, amt) {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  const f = (c) => Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt));
  return `rgb(${rgb.map(f).join(',')})`;
}
function mirrorName(n) {
  if (/L$/.test(n)) return n.slice(0, -1) + 'R';
  if (/Left$/.test(n)) return n.slice(0, -4) + 'Right';
  if (/_l$/i.test(n)) return n.slice(0, -2) + '_r';
  return n + 'Mirror';
}

// ---- shape tracing (path only; fill/stroke decided by the style) ----
function trace(ctx, p) {
  const [w, hgt] = p.size || [p.r ? p.r * 2 : 10, p.r ? p.r * 2 : 10];
  switch (p.shape) {
    case 'rect': ctx.rect(-w / 2, -hgt / 2, w, hgt); break;
    case 'roundRect': {
      const r = Math.min(p.radius ?? Math.min(w, hgt) * 0.25, w / 2, hgt / 2);
      ctx.roundRect ? ctx.roundRect(-w / 2, -hgt / 2, w, hgt, r) : ctx.rect(-w / 2, -hgt / 2, w, hgt);
      break;
    }
    case 'circle': ctx.arc(0, 0, p.r ?? w / 2, 0, Math.PI * 2); break;
    case 'ellipse': ctx.ellipse(0, 0, (p.rx ?? w / 2), (p.ry ?? hgt / 2), 0, 0, Math.PI * 2); break;
    case 'capsule': {
      const r = Math.min(w, hgt) / 2;
      ctx.roundRect ? ctx.roundRect(-w / 2, -hgt / 2, w, hgt, r) : ctx.rect(-w / 2, -hgt / 2, w, hgt);
      break;
    }
    case 'triangle': ctx.moveTo(0, -hgt / 2); ctx.lineTo(w / 2, hgt / 2); ctx.lineTo(-w / 2, hgt / 2); ctx.closePath(); break;
    case 'star': {
      const n = p.points || 5, ro = p.r ?? w / 2, ri = p.inner ?? ro * 0.45;
      for (let i = 0; i < n * 2; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / n;
        const r = i % 2 ? ri : ro;
        i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      break;
    }
    case 'polygon':
    case 'path': {
      const pts = p.points || [];
      if (pts.length < 2) break;
      if (p.smooth && pts.length > 2) {
        const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        const closed = p.shape === 'polygon';
        const start = closed ? mid(pts.at(-1), pts[0]) : pts[0];
        ctx.moveTo(start[0], start[1]);
        const n = closed ? pts.length : pts.length - 1;
        for (let i = closed ? 0 : 1; i < n; i++) {
          const m = mid(pts[i], pts[(i + 1) % pts.length]);
          ctx.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
        }
        if (!closed) ctx.lineTo(pts.at(-1)[0], pts.at(-1)[1]);
      } else {
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      }
      if (p.shape === 'polygon') ctx.closePath();
      break;
    }
    default: ctx.rect(-w / 2, -hgt / 2, w, hgt);
  }
}

function partBounds(p) {
  const [w, hgt] = p.size || [p.r ? p.r * 2 : 10, p.r ? p.r * 2 : 10];
  let rx = w / 2, ry = hgt / 2;
  if (p.shape === 'circle' || p.shape === 'star') rx = ry = p.r ?? w / 2;
  if (p.shape === 'ellipse') { rx = p.rx ?? rx; ry = p.ry ?? ry; }
  if (p.points?.length) {
    rx = Math.max(...p.points.map((q) => Math.abs(q[0])));
    ry = Math.max(...p.points.map((q) => Math.abs(q[1])));
  }
  const s = p.scale || 1;
  const rad = Math.hypot(rx, ry) * (Array.isArray(s) ? Math.max(...s) : s);
  const [x, y] = p.at || [0, 0];
  return [x - rad, y - rad, x + rad, y + rad];
}

export class SpriteKit {
  constructor({ style = 'outline', palette = {}, outline = 2, outlineColor = 'outline', resolution = 2 } = {}) {
    if (!['flat', 'outline', 'soft'].includes(style)) throw new Error(`SpriteKit style must be flat, outline or soft (got ${style})`);
    this.style = style;
    this.palette = { base: '#e76f51', dark: '#22223b', light: '#f2e9e4', outline: palette.dark || '#22223b', ...palette };
    this.outline = outline;
    this.outlineColor = outlineColor;
    this.resolution = resolution;
    this.report = report;
  }

  color(role, warnings) {
    if (!role) return this.palette.base;
    if (this.palette[role]) return this.palette[role];
    if (/^#|^rgb|^hsl/.test(role)) {
      warnings?.push(`raw colour ${role} used — prefer palette roles`);
      return role;
    }
    warnings?.push(`unknown palette role "${role}"`);
    return this.palette.base;
  }

  _paint(ctx, part, warnings) {
    const fill = this.color(part.fill || 'base', warnings);
    ctx.save();
    const [x, y] = part.at || [0, 0];
    ctx.translate(x, y);
    if (part.rot) ctx.rotate(part.rot * DEG);
    const s = part.scale || 1;
    Array.isArray(s) ? ctx.scale(s[0], s[1]) : s !== 1 && ctx.scale(s, s);
    ctx.globalAlpha = part.opacity ?? 1;
    ctx.beginPath();
    trace(ctx, part);
    const isLine = part.shape === 'path' && !part.closed;
    if (isLine) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = part.width || 3;
      ctx.strokeStyle = fill;
      if (this.style === 'outline') {
        ctx.save();
        ctx.lineWidth = (part.width || 3) + this.outline * 2;
        ctx.strokeStyle = this.color(this.outlineColor);
        ctx.stroke();
        ctx.restore();
      }
      ctx.stroke();
    } else {
      if (this.style === 'soft') {
        const [, top, , bottom] = partBounds({ ...part, at: [0, 0] });
        const g = ctx.createLinearGradient(0, top, 0, bottom);
        g.addColorStop(0, shade(fill, 0.22));
        g.addColorStop(0.55, fill);
        g.addColorStop(1, shade(fill, -0.18));
        ctx.fillStyle = g;
      } else ctx.fillStyle = fill;
      ctx.fill();
      if (this.style === 'outline' && part.outline !== false) {
        ctx.lineWidth = this.outline;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = this.color(this.outlineColor);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _buildNode(name, spec, mirrored, stats) {
    const parts = (spec.parts || []).map((p) => (mirrored ? { ...p, at: [-(p.at?.[0] || 0), p.at?.[1] || 0], rot: -(p.rot || 0), points: p.points?.map((q) => [-q[0], q[1]]) } : p));
    const node = { name, parts, children: [], at: [0, 0], rot: 0, cache: null, ox: 0, oy: 0, w: 0, h: 0 };
    stats.parts += parts.length;
    if (parts.length) {
      const b = parts.map(partBounds).reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])], [Infinity, Infinity, -Infinity, -Infinity]);
      const pad = this.outline + 2;
      node.ox = -b[0] + pad;
      node.oy = -b[1] + pad;
      node.w = Math.ceil(b[2] - b[0] + pad * 2);
      node.h = Math.ceil(b[3] - b[1] + pad * 2);
      if (Number.isFinite(node.w) && node.w > 0 && node.h > 0) {
        const r = this.resolution;
        const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(node.w * r, node.h * r) : Object.assign(document.createElement('canvas'), { width: node.w * r, height: node.h * r });
        const ctx = canvas.getContext('2d');
        ctx.scale(r, r);
        ctx.translate(node.ox, node.oy);
        for (const p of parts) this._paint(ctx, p, stats.warnings);
        node.cache = canvas;
      } else stats.warnings.push(`${name}: invalid part sizes`);
    }
    for (const [pname, pspec] of Object.entries(spec.pivots || {})) {
      const variants = [[pname, mirrored]];
      if (pspec.mirror === 'x') variants.push([mirrorName(pname), !mirrored]);
      for (const [vn, vm] of variants) {
        const child = this._buildNode(vn, pspec, vm, stats);
        const at = pspec.at || [0, 0];
        const flip = vm !== mirrored;
        child.at = [flip ? -at[0] : at[0], at[1]];
        child.rot = (flip ? -1 : 1) * (pspec.rot || 0);
        child.restRot = child.rot;
        child.restAt = [...child.at];
        child.mirrored = vm;
        node.children.push(child);
        stats.pivots.push(vn);
      }
    }
    return node;
  }

  /** Build a sprite from a spec: { name, height, parts: [...], pivots: { name: { at, rot, mirror, parts, pivots } } } */
  build(spec) {
    const stats = { name: spec.name || 'sprite', parts: 0, pivots: [], warnings: [] };
    const root = this._buildNode(stats.name, spec, false, stats);
    if (stats.parts > 80) stats.warnings.push(`${stats.parts} parts — keep sprites under 80 parts`);
    const sprite = new Sprite(root, spec, stats);
    report.push({ name: stats.name, parts: stats.parts, pivots: stats.pivots, warnings: stats.warnings });
    for (const w of stats.warnings) console.warn(`[spritekit] ${stats.name}: ${w}`);
    return sprite;
  }
}

class Sprite {
  constructor(root, spec, stats) {
    this.root = root;
    this.spec = spec;
    this.stats = stats;
    this.nodes = new Map();
    const walk = (n) => { this.nodes.set(n.name, n); n.children.forEach(walk); };
    walk(root);
  }
  /** Draw at (x, y) = feet position. opts: { scale, flip, rot (deg), alpha, rig } */
  draw(ctx, x, y, { scale = 1, flip = false, rot = 0, alpha = 1, rig = null } = {}) {
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot * DEG);
    ctx.scale(flip ? -scale : scale, scale);
    if (alpha !== 1) ctx.globalAlpha *= alpha;
    this._drawNode(ctx, this.root, rig?.pose || null);
    ctx.restore();
  }
  _drawNode(ctx, n, pose) {
    const p = pose?.get(n.name);
    ctx.save();
    if (n !== this.root || p) {
      ctx.translate(n.at[0] + (p?.x || 0), n.at[1] + (p?.y || 0));
      const r = n.rot + (p?.rot || 0) * (n.mirrored ? -1 : 1);
      if (r) ctx.rotate(r * DEG);
      if (p && (p.sx || p.sy)) ctx.scale(1 + (p.sx || 0), 1 + (p.sy || 0));
    }
    if (n.cache) ctx.drawImage(n.cache, -n.ox, -n.oy, n.w, n.h);
    for (const c of n.children) this._drawNode(ctx, c, pose);
    ctx.restore();
  }
}

/** 2D hierarchical procedural animation: additive motion layers on pivots. */
export class Rig2D {
  constructor(sprite) {
    this.sprite = sprite;
    this.layers = new Map();
    this.pose = new Map();
    this.params = { speed: 0, grounded: true, vy: 0, distance: 0 };
    this.time = 0;
    this.phase = 0;
    this.triggers = new Map();
    this.stepLength = sprite.spec.stepLength || (sprite.spec.height || 40) * 0.9;
  }
  add(name, motion, weight = 0) { this.layers.set(name, { motion, weight, target: weight, fade: 0.2 }); return this; }
  set(name, target, fade = 0.2) { const l = this.layers.get(name); if (l) Object.assign(l, { target, fade: Math.max(0.001, fade) }); return this; }
  play(name, group = [...this.layers.keys()], fade = 0.2) { for (const g of group) this.set(g, g === name ? 1 : 0, fade); return this; }
  trigger(name) { this.triggers.set(name, this.time); return this; }
  progress(name, duration) {
    const s = this.triggers.get(name);
    if (s === undefined) return -1;
    const p = (this.time - s) / duration;
    if (p >= 1) { this.triggers.delete(name); return -1; }
    return p;
  }
  update(dt, params = {}) {
    dt = Math.min(Math.max(dt, 0), 0.1);
    Object.assign(this.params, params);
    this.time += dt;
    const speed = Math.abs(this.params.speed || 0);
    this.params.distance += speed * dt;
    this.phase = (this.phase + (speed / (this.stepLength * 2)) * Math.PI * 2 * dt) % (Math.PI * 200);
    this.pose.clear();
    const out = {
      w: 1,
      rot: (bone, deg) => { if (!this.sprite.nodes.has(bone)) return out; const p = this._get(bone); p.rot += deg * out.w; return out; },
      pos: (bone, x = 0, y = 0) => { if (!this.sprite.nodes.has(bone)) return out; const p = this._get(bone); p.x += x * out.w; p.y += y * out.w; return out; },
      scale: (bone, sx = 0, sy = sx) => { if (!this.sprite.nodes.has(bone)) return out; const p = this._get(bone); p.sx += sx * out.w; p.sy += sy * out.w; return out; },
    };
    const ctx = { t: this.time, dt, phase: this.phase, params: this.params, rig: this };
    for (const l of this.layers.values()) {
      l.weight += (l.target - l.weight) * (1 - Math.exp(-dt / (l.fade / 3)));
      if (l.weight < 0.001) continue;
      out.w = l.weight;
      l.motion(out, ctx);
    }
  }
  _get(bone) {
    let p = this.pose.get(bone);
    if (!p) this.pose.set(bone, (p = { x: 0, y: 0, rot: 0, sx: 0, sy: 0 }));
    return p;
  }
}

const smooth = (x) => x * x * (3 - 2 * x);
/** Procedural 2D motions (pure functions of time, phase and params). */
export const motions2d = {
  idle({ body = null, amount = 1, rate = 0.3 } = {}) {
    return (out, { t, rig }) => {
      const target = body || rig.sprite.root.name;
      out.scale(target, 0, 0.03 * amount * Math.sin(t * Math.PI * 2 * rate));
    };
  },
  walk({ legL = 'legL', armL = 'armL', body = 'body', swing = 30, armSwing = 22, bob = 2 } = {}) {
    return (out, { phase }) => {
      const s = Math.sin(phase);
      out.rot(legL, swing * s).rot(mirrorName(legL), -swing * s);
      out.rot(armL, -armSwing * s).rot(mirrorName(armL), armSwing * s);
      out.pos(body, 0, -bob * Math.abs(Math.sin(phase)));
    };
  },
  hop({ body = 'body', height = 6, rate = 2 } = {}) {
    return (out, { t, params }) => {
      if (!(Math.abs(params.speed) > 1)) return;
      const k = Math.abs(Math.sin(t * Math.PI * rate));
      out.pos(body, 0, -height * k).scale(body, -0.06 * (1 - k), 0.06 * (1 - k));
    };
  },
  squash({ body = 'body', amount = 0.004 } = {}) {
    return (out, { params }) => {
      const k = Math.max(-0.18, Math.min(0.18, -(params.vy || 0) * amount));
      out.scale(body, -k * 0.6, k);
    };
  },
  flap({ wingL = 'wingL', rate = 3, angle = 35 } = {}) {
    return (out, { t }) => {
      const a = angle * Math.sin(t * Math.PI * 2 * rate);
      out.rot(wingL, a).rot(mirrorName(wingL), a);
    };
  },
  spin({ bone, rate = 1 } = {}) {
    return (out, { t }) => out.rot(bone, ((t * rate) % 1) * 360);
  },
  wave({ bones = [], amp = 12, rate = 1.2, lag = 0.6 } = {}) {
    return (out, { t }) => bones.forEach((b, i) => out.rot(b, amp * Math.sin(t * Math.PI * 2 * rate - i * lag)));
  },
  strike({ name = 'attack', bone = 'armR', angle = 120, duration = 0.32 } = {}) {
    return (out, { rig }) => {
      const p = rig.progress(name, duration);
      if (p < 0) return;
      const k = p < 0.35 ? smooth(p / 0.35) : 1 - smooth((p - 0.35) / 0.65);
      out.rot(bone, angle * k);
    };
  },
};

/** Smooth-follow camera with zoom; apply() before drawing the world, reset with ctx.restore(). */
export class Camera2D {
  constructor({ x = 0, y = 0, zoom = 1, lerp = 8, bounds = null } = {}) {
    Object.assign(this, { x, y, zoom, lerp, bounds, shakeX: 0, shakeY: 0 });
  }
  follow(target, dt, viewW, viewH) {
    const k = 1 - Math.exp(-this.lerp * dt);
    this.x += (target.x - this.x) * k;
    this.y += (target.y - this.y) * k;
    if (this.bounds && viewW) {
      const hw = viewW / 2 / this.zoom, hh = viewH / 2 / this.zoom;
      this.x = Math.max(this.bounds.x + hw, Math.min(this.bounds.x + this.bounds.w - hw, this.x));
      this.y = Math.max(this.bounds.y + hh, Math.min(this.bounds.y + this.bounds.h - hh, this.y));
    }
  }
  apply(ctx, viewW, viewH) {
    ctx.save();
    ctx.translate(Math.round(viewW / 2 + this.shakeX), Math.round(viewH / 2 + this.shakeY));
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x, -this.y);
  }
  screenToWorld(sx, sy, viewW, viewH) {
    return { x: (sx - viewW / 2) / this.zoom + this.x, y: (sy - viewH / 2) / this.zoom + this.y };
  }
}

/**
 * ASCII level maps (as produced by Sketch & Snap level analysis).
 * legend: { '#': { solid: true, fill: 'dark' }, '^': { hazard: true, fill: 'danger', shape: 'triangle' } }
 */
export function tilemap(text, { tile = 32, legend = {}, kit = null } = {}) {
  const rows = String(text).replace(/\r/g, '').split('\n').filter((r) => r.length);
  const height = rows.length;
  const width = Math.max(0, ...rows.map((r) => r.length));
  const grid = rows.map((r) => r.padEnd(width, '.').split(''));
  const info = (ch) => legend[ch] || (ch === '#' ? { solid: true, fill: 'dark' } : null);
  let cache = null;
  const map = {
    tile, width, height, grid,
    pixelWidth: width * tile,
    pixelHeight: height * tile,
    at: (cx, cy) => (cy < 0 || cy >= height || cx < 0 || cx >= width ? null : grid[cy][cx]),
    solidAt(px, py) {
      const ch = map.at(Math.floor(px / tile), Math.floor(py / tile));
      return ch === null ? true : Boolean(info(ch)?.solid);
    },
    /** All cells matching a character, as pixel centres. */
    find(ch) {
      const out = [];
      grid.forEach((row, y) => row.forEach((c, x) => { if (c === ch) out.push({ x: x * tile + tile / 2, y: y * tile + tile / 2, cx: x, cy: y }); }));
      return out;
    },
    set(cx, cy, ch) { if (map.at(cx, cy) !== null) { grid[cy][cx] = ch; cache = null; } },
    draw(ctx) {
      if (!cache) {
        cache = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(map.pixelWidth, map.pixelHeight) : Object.assign(document.createElement('canvas'), { width: map.pixelWidth, height: map.pixelHeight });
        const c = cache.getContext('2d');
        grid.forEach((row, y) => row.forEach((ch, x) => {
          const t = info(ch);
          if (!t || t.hidden) return;
          const part = { shape: t.shape || 'roundRect', size: [tile, tile], radius: t.radius ?? tile * 0.12, fill: t.fill || 'dark', at: [x * tile + tile / 2, y * tile + tile / 2] };
          if (kit) kit._paint(c, part, []);
          else { c.fillStyle = t.color || '#444'; c.fillRect(x * tile, y * tile, tile, tile); }
        }));
      }
      ctx.drawImage(cache, 0, 0);
    },
  };
  return map;
}

export default SpriteKit;
