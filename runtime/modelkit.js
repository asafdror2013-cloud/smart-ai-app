// ModelKit — Smart AI Studio's single, consistent 3D modeling method.
//
// Models are declarative specs (data). ModelKit turns them into clean meshes using one
// procedural polygon-modeling approach: quad-based primitives (cube-spheres, lathes, tubes,
// beveled boxes), uniform triangulation, one shading style, one detail level, one bevel ratio,
// palette-only PBR materials, and automatic validation (budgets, degenerate faces, pivots).
//
//   import * as THREE from 'three';
//   import { ModelKit } from 'modelkit';
//   const kit = new ModelKit({ style: 'faceted', detail: 'medium', palette: { base: '#e76f51', dark: '#264653' } });
//   const tree = kit.build({ name: 'tree', budget: 'prop', height: 3, parts: [...] });
//   scene.add(kit.instance(tree));
import * as THREE from 'three';

const DETAIL = {
  low: { sphere: 4, radial: 10, bevelSeg: 1, ring: 6, path: 6, terrain: 24 },
  medium: { sphere: 7, radial: 16, bevelSeg: 2, ring: 8, path: 10, terrain: 40 },
  high: { sphere: 10, radial: 24, bevelSeg: 3, ring: 12, path: 16, terrain: 64 },
};
export const BUDGETS = { hero: 6000, prop: 1500, env: 3000 };
export const PRESETS = {
  matte: { roughness: 0.92, metalness: 0.0 },
  satin: { roughness: 0.6, metalness: 0.04 },
  gloss: { roughness: 0.28, metalness: 0.05 },
  metal: { roughness: 0.34, metalness: 0.9 },
  glow: { roughness: 0.6, metalness: 0.0, emissiveIntensity: 1.8 },
};
const DEG = Math.PI / 180;

// ---------------------------------------------------------------------------------------
// Mesh data accumulator (positions, normals, indices) in part-local space.
class MeshData {
  constructor() {
    this.p = [];
    this.n = [];
    this.i = [];
  }
  get count() {
    return this.p.length / 3;
  }
  vert(x, y, z, nx, ny, nz) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    return this.p.length / 3 - 1;
  }
  tri(a, b, c) {
    this.i.push(a, b, c);
  }
  quad(a, b, c, d) {
    // a→b→c→d counter-clockwise seen from outside; split along a–c consistently.
    this.i.push(a, b, c, a, c, d);
  }
  append(other, matrix, reflect = false) {
    const base = this.count;
    const v = new THREE.Vector3();
    const nm = new THREE.Matrix3().getNormalMatrix(matrix);
    const nv = new THREE.Vector3();
    for (let k = 0; k < other.p.length; k += 3) {
      v.set(other.p[k], other.p[k + 1], other.p[k + 2]).applyMatrix4(matrix);
      nv.set(other.n[k], other.n[k + 1], other.n[k + 2]).applyMatrix3(nm).normalize();
      this.p.push(v.x, v.y, v.z);
      this.n.push(nv.x, nv.y, nv.z);
    }
    for (let k = 0; k < other.i.length; k += 3) {
      if (reflect) this.i.push(base + other.i[k], base + other.i[k + 2], base + other.i[k + 1]);
      else this.i.push(base + other.i[k], base + other.i[k + 1], base + other.i[k + 2]);
    }
  }
  toGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

// ---------------------------------------------------------------------------------------
// Primitive builders. All return MeshData centred as documented.

// Face frames: normal axis, u axis, v axis with u × v = normal (CCW from outside).
const FACES = [
  { n: [1, 0, 0], u: 1, v: 2, a: 0, s: 1 },
  { n: [-1, 0, 0], u: 2, v: 1, a: 0, s: -1 },
  { n: [0, 1, 0], u: 2, v: 0, a: 1, s: 1 },
  { n: [0, -1, 0], u: 0, v: 2, a: 1, s: -1 },
  { n: [0, 0, 1], u: 0, v: 1, a: 2, s: 1 },
  { n: [0, 0, -1], u: 1, v: 0, a: 2, s: -1 },
];

function bevelCoords(half, r, seg) {
  if (r <= 1e-6) return [-half, half];
  const inner = half - r;
  const out = [];
  for (let k = seg; k >= 1; k--) out.push(-inner - r * Math.tan((k / seg) * (Math.PI / 4)));
  out.push(-inner, inner);
  for (let k = 1; k <= seg; k++) out.push(inner + r * Math.tan((k / seg) * (Math.PI / 4)));
  return out;
}

/** Beveled (rounded-edge) box centred at the origin. */
function buildBox(size, radius, seg) {
  const half = size.map((s) => s / 2);
  const r = Math.min(radius, ...half.map((h) => h * 0.98));
  const inner = half.map((h) => h - r);
  const m = new MeshData();
  for (const f of FACES) {
    const cu = bevelCoords(half[f.u], r, seg);
    const cv = bevelCoords(half[f.v], r, seg);
    const start = m.count;
    for (let j = 0; j < cv.length; j++) {
      for (let i = 0; i < cu.length; i++) {
        const p = [0, 0, 0];
        p[f.a] = f.s * half[f.a];
        p[f.u] = cu[i];
        p[f.v] = cv[j];
        let n = f.n;
        if (r > 1e-6) {
          const d = p.map((x, k) => x - Math.max(-inner[k], Math.min(inner[k], x)));
          const len = Math.hypot(d[0], d[1], d[2]);
          if (len > 1e-9) {
            n = d.map((x) => x / len);
            for (let k = 0; k < 3; k++) p[k] = Math.max(-inner[k], Math.min(inner[k], p[k])) + n[k] * r;
          }
        }
        m.vert(p[0], p[1], p[2], n[0], n[1], n[2]);
      }
    }
    const w = cu.length;
    for (let j = 0; j < cv.length - 1; j++) {
      for (let i = 0; i < w - 1; i++) {
        const a = start + j * w + i;
        m.quad(a, a + 1, a + 1 + w, a + w);
      }
    }
  }
  return m;
}

/** Quad-based cube-sphere (no poles), optionally ellipsoidal. */
function buildSphere(radii, n) {
  const m = new MeshData();
  for (const f of FACES) {
    const start = m.count;
    for (let j = 0; j <= n; j++) {
      for (let i = 0; i <= n; i++) {
        const c = [0, 0, 0];
        c[f.a] = f.s;
        c[f.u] = -1 + (2 * i) / n;
        c[f.v] = -1 + (2 * j) / n;
        const [x, y, z] = c;
        const sx = x * Math.sqrt(Math.max(0, 1 - (y * y) / 2 - (z * z) / 2 + (y * y * z * z) / 3));
        const sy = y * Math.sqrt(Math.max(0, 1 - (z * z) / 2 - (x * x) / 2 + (z * z * x * x) / 3));
        const sz = z * Math.sqrt(Math.max(0, 1 - (x * x) / 2 - (y * y) / 2 + (x * x * y * y) / 3));
        const nx = sx / radii[0], ny = sy / radii[1], nz = sz / radii[2];
        const nl = Math.hypot(nx, ny, nz) || 1;
        m.vert(sx * radii[0], sy * radii[1], sz * radii[2], nx / nl, ny / nl, nz / nl);
      }
    }
    const w = n + 1;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = start + j * w + i;
      m.quad(a, a + 1, a + 1 + w, a + w);
    }
  }
  return m;
}

/**
 * Surface of revolution around +Y. profile: [[radius, y], ...] from bottom to top.
 * Corners sharper than ~40° keep hard normals; gentler bends are smoothed.
 */
function buildLathe(profile, radial, { arc = 360 } = {}) {
  const pts = profile.map(([r, y]) => [Math.max(0, r), y]);
  const m = new MeshData();
  const segN = [];
  for (let k = 0; k < pts.length - 1; k++) {
    const dr = pts[k + 1][0] - pts[k][0];
    const dy = pts[k + 1][1] - pts[k][1];
    const l = Math.hypot(dr, dy) || 1;
    segN.push([dy / l, -dr / l]); // outward normal in (r, y)
  }
  // Expand profile into vertex rows with (r, y, nr, ny) — split rows at hard corners.
  const rows = [];
  for (let k = 0; k < pts.length; k++) {
    const nIn = segN[k - 1];
    const nOut = segN[k];
    if (nIn && nOut) {
      const dot = nIn[0] * nOut[0] + nIn[1] * nOut[1];
      if (dot < Math.cos(40 * DEG)) {
        rows.push({ p: pts[k], n: nIn, end: true });
        rows.push({ p: pts[k], n: nOut, start: true });
        continue;
      }
      const a = [nIn[0] + nOut[0], nIn[1] + nOut[1]];
      const l = Math.hypot(a[0], a[1]) || 1;
      rows.push({ p: pts[k], n: [a[0] / l, a[1] / l] });
    } else {
      rows.push({ p: pts[k], n: nIn || nOut });
    }
  }
  const full = arc >= 360;
  const cols = radial + (full ? 1 : 1);
  const span = Math.min(arc, 360) * DEG;
  const idx = [];
  for (const row of rows) {
    const line = [];
    for (let j = 0; j < cols; j++) {
      const phi = (j / radial) * span;
      const s = Math.sin(phi), c = Math.cos(phi);
      line.push(m.vert(row.p[0] * s, row.p[1], row.p[0] * c, row.n[0] * s, row.n[1], row.n[0] * c));
    }
    idx.push(line);
  }
  for (let k = 0; k < rows.length - 1; k++) {
    if (rows[k].end && rows[k + 1].start) continue; // split pair at a hard corner
    const r0 = rows[k].p[0], r1 = rows[k + 1].p[0];
    if (r0 < 1e-6 && r1 < 1e-6) continue;
    for (let j = 0; j < cols - 1; j++) {
      const a = idx[k][j], b = idx[k][j + 1], c = idx[k + 1][j + 1], d = idx[k + 1][j];
      if (r0 < 1e-6) m.tri(a, c, d);
      else if (r1 < 1e-6) m.tri(a, b, c);
      else m.quad(a, b, c, d);
    }
  }
  return m;
}

function arcPoints(cx, cy, r, a0, a1, seg) {
  const out = [];
  for (let k = 0; k <= seg; k++) {
    const a = (a0 + ((a1 - a0) * k) / seg) * DEG;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

function cylinderProfile(rb, rt, h, bevel, seg) {
  const y0 = -h / 2, y1 = h / 2;
  const b = Math.min(bevel, rb * 0.95, rt * 0.95 || bevel, h * 0.45);
  if (b <= 1e-6 || Math.abs(rb - rt) > 1e-6) {
    const prof = [[0, y0], [rb, y0], [rt, y1], [0, y1]];
    return rt < 1e-6 ? prof.slice(0, 3) : prof;
  }
  return [
    [0, y0],
    ...arcPoints(rb - b, y0 + b, b, 270, 360, seg),
    ...arcPoints(rt - b, y1 - b, b, 0, 90, seg),
    [0, y1],
  ];
}

function capsuleProfile(r, len, seg) {
  const half = len / 2;
  return [...arcPoints(0, -half, r, 270, 360, seg), ...arcPoints(0, half, r, 0, 90, seg)];
}

function domeProfile(r, seg) {
  return [[0, 0], [r, 0], ...arcPoints(0, 0, r, 0, 90, seg).slice(1)];
}

function buildTorus(R, r, ringSeg, radialSeg, arc = 360) {
  const m = new MeshData();
  const span = Math.min(arc, 360) * DEG;
  const w = ringSeg + 1;
  for (let j = 0; j <= radialSeg; j++) {
    const phi = (j / radialSeg) * span;
    const cp = Math.cos(phi), sp = Math.sin(phi);
    for (let i = 0; i <= ringSeg; i++) {
      const th = (i / ringSeg) * Math.PI * 2;
      const ct = Math.cos(th), st = Math.sin(th);
      const nx = ct * sp, ny = st, nz = ct * cp;
      m.vert((R + r * ct) * sp, r * st, (R + r * ct) * cp, nx, ny, nz);
    }
  }
  for (let j = 0; j < radialSeg; j++) for (let i = 0; i < ringSeg; i++) {
    const a = j * w + i;
    m.quad(a, a + w, a + w + 1, a + 1);
  }
  return m;
}

function buildTube(path, radius, radialSeg, perSpan, closed = false, caps = true) {
  const pts = path.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal');
  const segs = Math.max(2, Math.round(perSpan * (pts.length - 1)));
  const frames = curve.computeFrenetFrames(segs, closed);
  const radii = Array.isArray(radius) ? radius : [radius];
  const radiusAt = (t) => {
    if (radii.length === 1) return radii[0];
    const x = t * (radii.length - 1);
    const k = Math.min(radii.length - 2, Math.floor(x));
    return radii[k] + (radii[k + 1] - radii[k]) * (x - k);
  };
  const m = new MeshData();
  const w = radialSeg + 1;
  const P = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, P);
    const N = frames.normals[i], B = frames.binormals[i];
    const r = radiusAt(t);
    for (let j = 0; j <= radialSeg; j++) {
      const th = (j / radialSeg) * Math.PI * 2;
      const c = Math.cos(th), s = Math.sin(th);
      const nx = c * N.x + s * B.x, ny = c * N.y + s * B.y, nz = c * N.z + s * B.z;
      m.vert(P.x + r * nx, P.y + r * ny, P.z + r * nz, nx, ny, nz);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radialSeg; j++) {
    const a = i * w + j;
    m.quad(a, a + 1, a + 1 + w, a + w);
  }
  if (caps && !closed) {
    for (const end of [0, segs]) {
      const t = end / segs;
      curve.getPointAt(t, P);
      const T = frames.tangents[end].clone().multiplyScalar(end === 0 ? -1 : 1);
      const N = frames.normals[end], B = frames.binormals[end];
      const r = radiusAt(t);
      const center = m.vert(P.x, P.y, P.z, T.x, T.y, T.z);
      const ring = [];
      for (let j = 0; j <= radialSeg; j++) {
        const th = (j / radialSeg) * Math.PI * 2;
        const c = Math.cos(th), s = Math.sin(th);
        ring.push(m.vert(P.x + r * (c * N.x + s * B.x), P.y + r * (c * N.y + s * B.y), P.z + r * (c * N.z + s * B.z), T.x, T.y, T.z));
      }
      for (let j = 0; j < radialSeg; j++) {
        if (end === 0) m.tri(center, ring[j + 1], ring[j]);
        else m.tri(center, ring[j], ring[j + 1]);
      }
    }
  }
  return m;
}

/** Extruded polygon (shape in XY, depth along Z, centred). Gentle corners are smoothed. */
function buildPrism(points, depth) {
  let contour = points.map((p) => new THREE.Vector2(p[0], p[1]));
  if (THREE.ShapeUtils.isClockWise(contour)) contour = contour.reverse();
  const m = new MeshData();
  const z0 = -depth / 2, z1 = depth / 2;
  const faces = THREE.ShapeUtils.triangulateShape(contour, []);
  const top = contour.map((p) => m.vert(p.x, p.y, z1, 0, 0, 1));
  const bottom = contour.map((p) => m.vert(p.x, p.y, z0, 0, 0, -1));
  for (const [a, b, c] of faces) {
    m.tri(top[a], top[b], top[c]);
    m.tri(bottom[a], bottom[c], bottom[b]);
  }
  const n = contour.length;
  const edgeN = [];
  for (let k = 0; k < n; k++) {
    const a = contour[k], b = contour[(k + 1) % n];
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    edgeN.push([dy / l, -dx / l]);
  }
  const vertN = (k, e) => {
    // Normal at contour vertex k for edge e (k is an end of e): smooth when the turn is gentle.
    const prev = edgeN[(k - 1 + n) % n], next = edgeN[k];
    const dot = prev[0] * next[0] + prev[1] * next[1];
    if (dot > Math.cos(35 * DEG)) {
      const x = prev[0] + next[0], y = prev[1] + next[1], l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    }
    return edgeN[e];
  };
  for (let k = 0; k < n; k++) {
    const k2 = (k + 1) % n;
    const a = contour[k], b = contour[k2];
    const na = vertN(k, k), nb = vertN(k2, k);
    const v0 = m.vert(a.x, a.y, z0, na[0], na[1], 0);
    const v1 = m.vert(b.x, b.y, z0, nb[0], nb[1], 0);
    const v2 = m.vert(b.x, b.y, z1, nb[0], nb[1], 0);
    const v3 = m.vert(a.x, a.y, z1, na[0], na[1], 0);
    m.quad(v0, v1, v2, v3);
  }
  return m;
}

/** Ramp: full height at the back (-Z), sloping down to the front (+Z). Centred. */
function buildWedge([w, h, d]) {
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, z0 = -d / 2, z1 = d / 2;
  const m = new MeshData();
  const face = (verts, n) => {
    const ids = verts.map((v) => m.vert(v[0], v[1], v[2], n[0], n[1], n[2]));
    if (ids.length === 3) m.tri(ids[0], ids[1], ids[2]);
    else m.quad(ids[0], ids[1], ids[2], ids[3]);
  };
  const sl = Math.hypot(h, d);
  face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]);
  face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1]);
  face([[x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z0]], [0, d / sl, h / sl]);
  face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z0]], [-1, 0, 0]);
  face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0]], [1, 0, 0]);
  return m;
}

function hash2(x, y, seed) {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function valueNoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Ground / terrain in XZ, y = height noise. Optional flat area near the origin. */
function buildTerrain([w, d], seg, { amp = 0, scale = 0.15, seed = 1, octaves = 3, flat = 0 } = {}) {
  const sx = Math.max(1, Math.round(seg * Math.min(1, w / Math.max(w, d))));
  const sz = Math.max(1, Math.round(seg * Math.min(1, d / Math.max(w, d))));
  const height = (x, z) => {
    if (!amp) return 0;
    let h = 0, a = 1, f = scale, norm = 0;
    for (let o = 0; o < octaves; o++) {
      h += a * (valueNoise(x * f, z * f, seed + o * 17) - 0.5);
      norm += a;
      a *= 0.5;
      f *= 2;
    }
    h = (h / norm) * 2 * amp;
    if (flat > 0) {
      const r = Math.hypot(x, z);
      const k = Math.min(1, Math.max(0, (r - flat) / Math.max(flat, 1e-6)));
      h *= k * k * (3 - 2 * k);
    }
    return h;
  };
  const m = new MeshData();
  const e = 0.01;
  for (let i = 0; i <= sx; i++) {
    for (let j = 0; j <= sz; j++) {
      const x = -w / 2 + (i * w) / sx, z = -d / 2 + (j * d) / sz;
      const y = height(x, z);
      const nx = height(x - e, z) - height(x + e, z);
      const nz = height(x, z - e) - height(x, z + e);
      const l = Math.hypot(nx, 2 * e, nz);
      m.vert(x, y, z, nx / l, (2 * e) / l, nz / l);
    }
  }
  const w1 = sz + 1;
  for (let i = 0; i < sx; i++) for (let j = 0; j < sz; j++) {
    const a = i * w1 + j;
    m.quad(a, a + 1, a + 1 + w1, a + w1);
  }
  m.heightAt = height;
  return m;
}

// ---------------------------------------------------------------------------------------

const S = new THREE.Matrix4().makeScale(-1, 1, 1);

function toonGradient() {
  const data = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function vec3(v, d = 0) {
  if (v == null) return [d, d, d];
  if (typeof v === 'number') return [v, v, v];
  return [v[0] ?? d, v[1] ?? d, v[2] ?? d];
}

export class ModelKit {
  /**
   * @param {object} o
   * @param {'faceted'|'smooth'|'toon'} [o.style]
   * @param {'low'|'medium'|'high'} [o.detail]
   * @param {number} [o.bevel] bevel radius as a fraction of a part's smallest dimension
   * @param {Record<string,string|{color:string,preset?:string}>} o.palette named materials
   */
  constructor({ style = 'smooth', detail = 'medium', bevel = 0.08, palette = {} } = {}) {
    this.style = ['faceted', 'smooth', 'toon'].includes(style) ? style : 'smooth';
    this.detailName = DETAIL[detail] ? detail : 'medium';
    this.detail = DETAIL[this.detailName];
    this.bevel = Math.max(0, Math.min(0.3, bevel));
    this.materials = new Map();
    this.report = [];
    this._gradient = null;
    const pal = { base: '#9aa5b1', dark: '#2b2f36', light: '#eef1f4', ...palette };
    for (const [name, def] of Object.entries(pal)) this.defineMaterial(name, def);
    if (typeof window !== 'undefined') window.__MODELKIT_REPORT = window.__MODELKIT_REPORT || [];
  }

  defineMaterial(name, def) {
    const d = typeof def === 'string' ? { color: def } : { ...def };
    const preset = PRESETS[d.preset] ? d.preset : /metal|steel|gold|chrome|iron/.test(name) ? 'metal' : /glow|neon|lamp|emissive/.test(name) ? 'glow' : this.style === 'faceted' ? 'matte' : 'satin';
    const p = PRESETS[preset];
    let mat;
    if (this.style === 'toon') {
      this._gradient = this._gradient || toonGradient();
      mat = new THREE.MeshToonMaterial({ color: d.color, gradientMap: this._gradient });
    } else {
      mat = new THREE.MeshStandardMaterial({
        color: d.color,
        roughness: d.roughness ?? p.roughness,
        metalness: d.metalness ?? p.metalness,
        flatShading: this.style === 'faceted',
      });
    }
    if (preset === 'glow') {
      mat.emissive = new THREE.Color(d.color);
      mat.emissiveIntensity = p.emissiveIntensity;
    }
    mat.name = name;
    this.materials.set(name, mat);
    return mat;
  }

  material(name) {
    const m = this.materials.get(name);
    if (m) return m;
    this._warn(`unknown material "${name}" — add it to the palette (using "base")`);
    return this.materials.get('base');
  }

  _warn(msg) {
    console.warn(`[ModelKit] ${msg}`);
  }

  /** Geometry for one part in part-local space. */
  shape(part) {
    const D = this.detail;
    const seg = D.bevelSeg;
    // Bevels thinner than ~1.5 mm only create sliver triangles: build those edges sharp.
    const bevelFor = (minDim) => { const b = (part.bevel != null ? part.bevel : this.bevel) * minDim; return b < 0.0015 ? 0 : b; };
    // Size-aware detail: small parts get fewer segments so budgets go where the eye looks.
    const sc = Math.max(...vec3(part.scale ?? 1, 1).map(Math.abs));
    const lod = (n, size, min = 3) => Math.max(min, Math.round(n * Math.min(1, Math.max(0.45, (size * sc) / 0.3))));
    switch (part.shape) {
      case 'box': {
        const size = vec3(part.size, 1);
        return buildBox(size, bevelFor(Math.min(...size)), seg);
      }
      case 'sphere': {
        const radii = part.size ? vec3(part.size).map((s) => s / 2) : vec3(part.radius ?? 0.5);
        return buildSphere(radii, part.segments ?? lod(D.sphere, Math.max(...radii), 3));
      }
      case 'cylinder': {
        const r = part.radius ?? 0.5;
        const rb = part.radiusBottom ?? r, rt = part.radiusTop ?? r, h = part.height ?? 1;
        return buildLathe(cylinderProfile(rb, rt, h, bevelFor(Math.min(2 * Math.max(rb, rt), h)), seg), part.segments ?? lod(D.radial, Math.max(rb, rt) * 2, 6));
      }
      case 'cone': {
        const r = part.radius ?? 0.5, h = part.height ?? 1;
        return buildLathe([[0, -h / 2], [r, -h / 2], [0, h / 2]], part.segments ?? lod(D.radial, r * 2, 6));
      }
      case 'capsule': {
        const r = part.radius ?? 0.3, len = part.length ?? 0.6;
        return buildLathe(capsuleProfile(r, len, lod(Math.round(D.sphere * 0.75), r * 2, 2)), part.segments ?? lod(D.radial, r * 2, 6));
      }
      case 'dome': {
        return buildLathe(domeProfile(part.radius ?? 0.5, lod(Math.round(D.sphere * 0.75), (part.radius ?? 0.5) * 2, 2)), part.segments ?? lod(D.radial, (part.radius ?? 0.5) * 2, 6));
      }
      case 'torus':
        return buildTorus(part.radius ?? 0.5, part.tube ?? 0.15, part.ringSegments ?? lod(D.ring, (part.tube ?? 0.15) * 4, 4), part.segments ?? lod(D.radial, (part.radius ?? 0.5) * 2, 8), part.arc ?? 360);
      case 'lathe':
        if (!Array.isArray(part.profile) || part.profile.length < 2) throw new Error('lathe needs profile: [[radius, y], ...]');
        return buildLathe(part.profile, part.segments ?? D.radial, { arc: part.arc ?? 360 });
      case 'tube':
        if (!Array.isArray(part.path) || part.path.length < 2) throw new Error('tube needs path: [[x,y,z], ...]');
        return buildTube(part.path, part.radius ?? 0.1, part.ringSegments ?? D.ring, D.path, part.closed, part.caps !== false);
      case 'prism':
        if (!Array.isArray(part.points) || part.points.length < 3) throw new Error('prism needs points: [[x,y], ...]');
        return buildPrism(part.points, part.depth ?? 0.2);
      case 'wedge':
        return buildWedge(vec3(part.size, 1));
      case 'terrain':
        return buildTerrain(part.size || [20, 20], part.segments ?? D.terrain, part.noise || {});
      default:
        throw new Error(`unknown shape "${part.shape}"`);
    }
  }

  _partMatrices(part) {
    const at = vec3(part.at, 0);
    const rot = vec3(part.rot, 0).map((a) => a * DEG);
    const scale = vec3(part.scale ?? 1, 1);
    const base = new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, 'XYZ')), new THREE.Vector3(...scale));
    const list = [];
    const count = part.repeat?.count ?? 1;
    const step = vec3(part.repeat?.step, 0);
    for (let k = 0; k < count; k++) {
      const m = new THREE.Matrix4().makeTranslation(step[0] * k, step[1] * k, step[2] * k).multiply(base);
      if (part.radial) {
        const n = part.radial.count ?? 6;
        const axis = part.radial.axis === 'x' ? new THREE.Vector3(1, 0, 0) : part.radial.axis === 'z' ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
        for (let r = 0; r < n; r++) {
          const rm = new THREE.Matrix4().makeRotationAxis(axis, ((part.radial.start ?? 0) * DEG) + (r * Math.PI * 2) / n);
          list.push(rm.multiply(m.clone()));
        }
      } else list.push(m);
    }
    return list;
  }

  _buildNode(name, spec, reflect, stats) {
    const node = new THREE.Group();
    node.name = name;
    const buckets = new Map();
    for (const part of spec.parts || []) {
      let geo;
      try {
        geo = this.shape(part);
      } catch (err) {
        this._warn(`${stats.name}: ${err.message}`);
        continue;
      }
      const mirrors = [false];
      if (part.mirror === 'x' && Math.abs(vec3(part.at, 0)[0]) > 1e-6) mirrors.push(true);
      for (const mirrored of mirrors) {
        for (const M of this._partMatrices(part)) {
          // Mirror copy = conjugate by S (keeps transforms proper) + reflected geometry.
          const flip = mirrored !== reflect;
          let mat = M;
          if (flip) mat = S.clone().multiply(M).multiply(S);
          const finalM = flip ? mat.clone().multiply(S) : mat;
          const key = part.mat || 'base';
          if (!buckets.has(key)) buckets.set(key, new MeshData());
          buckets.get(key).append(geo, finalM, flip);
        }
      }
    }
    for (const [matName, data] of buckets) {
      if (!data.i.length) continue;
      const mesh = new THREE.Mesh(data.toGeometry(), this.material(matName));
      mesh.name = `${name}:${matName}`;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      stats.triangles += data.i.length / 3;
      node.add(mesh);
    }
    for (const [pname, pspec] of Object.entries(spec.pivots || {})) {
      const variants = [[pname, reflect]];
      if (pspec.mirror === 'x') variants.push([mirrorName(pname), !reflect]);
      for (const [vn, vr] of variants) {
        const child = this._buildNode(vn, pspec, vr, stats);
        const at = vec3(pspec.at, 0);
        const rot = vec3(pspec.rot, 0);
        // A reflected subtree places its pivots with conjugated transforms (S·P·S).
        const flip = vr;
        child.position.set(flip ? -at[0] : at[0], at[1], at[2]);
        child.rotation.set(rot[0] * DEG, (flip ? -rot[1] : rot[1]) * DEG, (flip ? -rot[2] : rot[2]) * DEG);
        stats.pivots.push(vn);
        node.add(child);
      }
    }
    return node;
  }

  /** Build a model from a spec. Returns a THREE.Group (use kit.instance() for copies). */
  build(spec) {
    const name = spec.name || 'model';
    const stats = { name, triangles: 0, pivots: [] };
    const group = this._buildNode(name, spec, false, stats);
    group.userData.modelkit = { name, budget: spec.budget || 'prop', stats };
    this.validate(group, spec);
    return group;
  }

  /** Cheap copy sharing geometry and materials. */
  instance(model) {
    return model.clone(true);
  }

  validate(model, spec = {}) {
    const name = spec.name || model.name;
    const warnings = [];
    let tris = 0, degenerate = 0, nan = 0;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (!o.isMesh) return;
      const pos = o.geometry.attributes.position;
      const idx = o.geometry.index;
      for (let k = 0; k < pos.array.length; k++) if (!Number.isFinite(pos.array[k])) nan++;
      for (let k = 0; k < idx.count; k += 3) {
        a.fromBufferAttribute(pos, idx.getX(k));
        b.fromBufferAttribute(pos, idx.getX(k + 1));
        c.fromBufferAttribute(pos, idx.getX(k + 2));
        if (b.sub(a).cross(c.sub(a)).lengthSq() < 1e-14) degenerate++;
      }
      tris += idx.count / 3;
    });
    const budgetName = spec.budget || 'prop';
    const budget = (BUDGETS[budgetName] || BUDGETS.prop) * (this.detailName === 'high' ? 1.5 : 1);
    if (tris > budget) warnings.push(`${tris} triangles exceeds the ${budgetName} budget of ${budget}`);
    if (nan) warnings.push(`${nan} invalid (NaN) vertex values`);
    if (degenerate > tris * 0.01) warnings.push(`${degenerate} degenerate triangles`);
    const box = new THREE.Box3().setFromObject(model);
    const height = box.max.y - box.min.y;
    if (!spec.floating && Number.isFinite(box.min.y) && Math.abs(box.min.y) > Math.max(0.03, height * 0.04)) {
      warnings.push(`base is at y=${box.min.y.toFixed(2)} — models must rest on y=0 (or set floating: true)`);
    }
    if (spec.height && Math.abs(height - spec.height) / spec.height > 0.35) {
      warnings.push(`height ${height.toFixed(2)} m differs from declared ${spec.height} m`);
    }
    if (tris === 0) warnings.push('model has no geometry');
    const entry = { name, triangles: tris, size: [+(box.max.x - box.min.x).toFixed(2), +height.toFixed(2), +(box.max.z - box.min.z).toFixed(2)], warnings };
    this.report.push(entry);
    if (typeof window !== 'undefined') window.__MODELKIT_REPORT.push(entry);
    for (const w of warnings) this._warn(`${name}: ${w}`);
    return { ok: warnings.length === 0, warnings, triangles: tris };
  }

  /** Height of a terrain part spec at (x, z) in part space. */
  terrainHeight(part, x, z) {
    const m = buildTerrain(part.size || [20, 20], 1, part.noise || {});
    return m.heightAt(x, z);
  }

  /** Consistent renderer settings for every scene. */
  setupRenderer(renderer, { shadows = true, exposure = 1.0 } = {}) {
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = exposure;
    renderer.shadowMap.enabled = shadows;
    renderer.shadowMap.type = THREE.PCFShadowMap; // three r18x folded PCFSoft into PCF (and warns when asked for it)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    return renderer;
  }

  /** The standard light rig: sky/ground hemisphere + one soft-shadowed sun. */
  addLights(scene, { sky = '#cfe8ff', ground = '#4a4038', intensity = 1, sun = [6, 12, 8], sunColor = '#fff4e0', shadowSize = 18, background, fog } = {}) {
    const hemi = new THREE.HemisphereLight(sky, ground, 1.1 * intensity);
    const light = new THREE.DirectionalLight(sunColor, 2.2 * intensity);
    light.position.set(...sun);
    light.castShadow = true;
    light.shadow.mapSize.set(2048, 2048);
    const cam = light.shadow.camera;
    cam.left = cam.bottom = -shadowSize;
    cam.right = cam.top = shadowSize;
    cam.near = 0.5;
    cam.far = 120;
    light.shadow.bias = -0.0004;
    light.shadow.normalBias = 0.025;
    scene.add(hemi, light, light.target);
    if (background) scene.background = new THREE.Color(background);
    if (fog) scene.fog = new THREE.Fog(fog.color || background || sky, fog.near ?? 20, fog.far ?? 70);
    const offset = new THREE.Vector3(...sun);
    return {
      hemi,
      sun: light,
      /** Keep crisp shadows around a moving focus point (e.g. the player). */
      follow(p) {
        light.position.set(p.x + offset.x, p.y + offset.y, p.z + offset.z);
        light.target.position.set(p.x, p.y, p.z);
      },
    };
  }

  /** Additive point-particle effects (sparks, dust, magic). Not models. */
  particles(scene, { max = 600, size = 0.18 } = {}) {
    const positions = new Float32Array(max * 3);
    const colors = new Float32Array(max * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const g = canvas.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    const mat = new THREE.PointsMaterial({ size, map: new THREE.CanvasTexture(canvas), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);
    const live = [];
    const col = new THREE.Color();
    return {
      points,
      burst({ at = [0, 0, 0], count = 20, speed = 4, up = 2, life = 0.8, color = '#ffffff', gravity = -9.8, drag = 1.5 } = {}) {
        const p = Array.isArray(at) ? at : [at.x, at.y, at.z];
        const cols = Array.isArray(color) ? color : [color];
        for (let k = 0; k < count && live.length < max; k++) {
          const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
          const s = speed * (0.4 + Math.random() * 0.6);
          col.set(cols[k % cols.length]);
          live.push({ x: p[0], y: p[1], z: p[2], vx: Math.sin(ph) * Math.cos(th) * s, vy: Math.cos(ph) * s * 0.5 + up, vz: Math.sin(ph) * Math.sin(th) * s, life, max: life, r: col.r, g: col.g, b: col.b, gravity, drag });
        }
      },
      update(dt) {
        for (let k = live.length - 1; k >= 0; k--) {
          const q = live[k];
          q.life -= dt;
          if (q.life <= 0) { live.splice(k, 1); continue; }
          const damp = Math.exp(-q.drag * dt);
          q.vx *= damp; q.vz *= damp; q.vy = q.vy * damp + q.gravity * dt;
          q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        }
        for (let k = 0; k < max; k++) {
          const q = live[k];
          if (q) {
            const f = q.life / q.max;
            positions.set([q.x, q.y, q.z], k * 3);
            colors.set([q.r * f, q.g * f, q.b * f], k * 3);
          } else {
            positions.set([0, -9999, 0], k * 3);
          }
        }
        geo.attributes.position.needsUpdate = true;
        geo.attributes.color.needsUpdate = true;
        geo.setDrawRange(0, Math.max(1, live.length));
      },
      get count() {
        return live.length;
      },
    };
  }
}

function mirrorName(n) {
  if (/L$/.test(n)) return n.slice(0, -1) + 'R';
  if (/Left$/.test(n)) return n.slice(0, -4) + 'Right';
  if (/_l$/i.test(n)) return n.slice(0, -2) + '_r';
  return n + 'Mirror';
}

// ---------------------------------------------------------------------------------------
// Hierarchical Procedural Animation.
//
// Every animated model is rigged with the parent-child pivots declared in its spec. Motion is
// never keyframed: each motion is a function of a phase clock, delta time and gameplay params
// (speed, grounded, vy, …) built from smooth periodic curves (sine/cosine) and easing pulses.
// Motions blend additively on top of the rest pose, then two-bone IK plants feet on the ground.
//
//   const rig = new Rig(heroInstance);
//   rig.add('idle', motions.idle(), 1);
//   rig.add('walk', motions.walk({ stride: 0.55 }));
//   rig.ik({ hip: 'legL', knee: 'kneeL', end: [0, -0.42, 0], ground: (x, z) => 0 });
//   // every frame:
//   rig.update(dt, { speed, grounded: true });
export class Rig {
  constructor(model, { cycleLength = 1.1 } = {}) {
    this.model = model;
    this.bones = new Map();
    model.traverse((o) => {
      if (o === model || !o.isGroup || !o.name || o.isMesh) return;
      this.bones.set(o.name, {
        obj: o,
        rest: { px: o.position.x, py: o.position.y, pz: o.position.z, rx: o.rotation.x, ry: o.rotation.y, rz: o.rotation.z, sx: o.scale.x, sy: o.scale.y, sz: o.scale.z },
      });
    });
    this.layers = new Map();
    this.chains = [];
    this.params = { speed: 0, grounded: true, vy: 0, distance: 0 };
    this.time = 0;
    this.phase = 0; // gait phase in radians, advanced by speed so blended motions stay in sync
    this.cycleLength = cycleLength; // metres per full gait cycle (two steps) at weight 1
    this.triggers = new Map();
    this._acc = new Map();
    if (typeof window !== 'undefined') (window.__MODELKIT_RIGS ||= []).push(this);
  }

  has(name) {
    return this.bones.has(name);
  }

  bone(name) {
    return this.bones.get(name)?.obj || null;
  }

  /** Register a motion layer. weight 0..1; use set()/play() to fade layers in and out. */
  add(name, motion, weight = 0) {
    this.layers.set(name, { motion, weight, target: weight, fade: 0.25 });
    return this;
  }

  set(name, target, fade = 0.25) {
    const l = this.layers.get(name);
    if (l) Object.assign(l, { target, fade: Math.max(0.001, fade) });
    return this;
  }

  /** Fade one layer of a group in and the others out, e.g. play('run', ['walk','run']). */
  play(name, group = [...this.layers.keys()], fade = 0.25) {
    for (const g of group) this.set(g, g === name ? 1 : 0, fade);
    return this;
  }

  /** Start a one-shot motion (attack, hit, cheer). The motion reads its own progress 0..1. */
  trigger(name) {
    this.triggers.set(name, this.time);
    return this;
  }

  progress(name, duration) {
    const start = this.triggers.get(name);
    if (start === undefined) return -1;
    const p = (this.time - start) / duration;
    if (p >= 1) {
      this.triggers.delete(name);
      return -1;
    }
    return p;
  }

  /** Two-bone IK chain solved after motions, keeping feet planted on the ground. */
  ik(chain) {
    this.chains.push({ weight: 1, footHeight: 0, ...chain });
    return this;
  }

  update(dt, params = {}) {
    dt = Math.min(Math.max(dt, 0), 0.1);
    Object.assign(this.params, params);
    this.time += dt;
    const speed = Math.abs(this.params.speed || 0);
    this.params.distance += speed * dt;
    this.phase = (this.phase + (speed / this.cycleLength) * Math.PI * 2 * dt) % (Math.PI * 200);
    const acc = this._acc;
    acc.clear();
    const out = makeWriter(acc, this);
    const ctx = { t: this.time, dt, phase: this.phase, params: this.params, rig: this };
    for (const layer of this.layers.values()) {
      layer.weight += (layer.target - layer.weight) * (1 - Math.exp(-dt / (layer.fade / 3)));
      if (layer.weight < 0.001) continue;
      out.w = layer.weight;
      layer.motion(out, ctx);
    }
    for (const [name, b] of this.bones) {
      const a = acc.get(name);
      const o = b.obj;
      const r = b.rest;
      if (!a) {
        o.position.set(r.px, r.py, r.pz);
        o.rotation.set(r.rx, r.ry, r.rz);
        o.scale.set(r.sx, r.sy, r.sz);
        continue;
      }
      o.position.set(r.px + a.px, r.py + a.py, r.pz + a.pz);
      o.rotation.set(r.rx + a.rx, r.ry + a.ry, r.rz + a.rz);
      o.scale.set(r.sx * (1 + a.sx), r.sy * (1 + a.sy), r.sz * (1 + a.sz));
    }
    if (this.chains.length) this._solveIK();
  }

  _solveIK() {
    this.model.updateMatrixWorld(true);
    for (const c of this.chains) {
      const hip = this.bone(c.hip);
      const knee = this.bone(c.knee);
      if (!hip || !knee || !hip.parent || !c.weight) continue;
      const endLocal = c.foot && this.bone(c.foot) ? this.bone(c.foot).position.clone() : new THREE.Vector3(...(c.end || [0, -0.4, 0]));
      const footWorld = knee.localToWorld(endLocal.clone());
      const groundY = c.ground ? c.ground(footWorld.x, footWorld.z) : 0;
      const minY = groundY + c.footHeight;
      if (footWorld.y >= minY && !(this.params.grounded && c.snap && footWorld.y - minY < c.snap)) continue;
      const target = footWorld.clone();
      target.y = minY;
      solvePlanarTwoBone(hip, knee, endLocal, target, c.weight);
    }
  }
}

function makeWriter(acc, rig) {
  const get = (bone) => {
    let a = acc.get(bone);
    if (!a) acc.set(bone, (a = { px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, sx: 0, sy: 0, sz: 0 }));
    return a;
  };
  const out = {
    w: 1,
    /** Rotation offset in degrees. */
    rot(bone, x = 0, y = 0, z = 0) {
      if (!rig.bones.has(bone)) return out;
      const a = get(bone);
      a.rx += x * DEG * out.w; a.ry += y * DEG * out.w; a.rz += z * DEG * out.w;
      return out;
    },
    /** Mirror-symmetric rotation for a Left bone and its mirrored Right twin (y and z negate). */
    sym(bone, x = 0, y = 0, z = 0) {
      out.rot(bone, x, y, z);
      out.rot(mirrorName(bone), x, -y, -z);
      return out;
    },
    pos(bone, x = 0, y = 0, z = 0) {
      if (!rig.bones.has(bone)) return out;
      const a = get(bone);
      a.px += x * out.w; a.py += y * out.w; a.pz += z * out.w;
      return out;
    },
    /** Scale offset: 0 = unchanged, 0.05 = +5 %. */
    scale(bone, x = 0, y = x, z = x) {
      if (!rig.bones.has(bone)) return out;
      const a = get(bone);
      a.sx += x * out.w; a.sy += y * out.w; a.sz += z * out.w;
      return out;
    },
  };
  return out;
}

/** Analytic two-bone IK in the hip's sagittal (Y-Z) plane, for limbs that hinge about X. */
export function solvePlanarTwoBone(hip, knee, endLocal, targetWorld, weight = 1) {
  const parent = hip.parent;
  const t = parent.worldToLocal(targetWorld.clone());
  const l1 = knee.position.length();
  const l2 = endLocal.length();
  if (l1 < 1e-5 || l2 < 1e-5) return;
  const dy = t.y - hip.position.y;
  const dz = t.z - hip.position.z;
  const d = Math.min(Math.max(Math.hypot(dy, dz), Math.abs(l1 - l2) + 1e-4), l1 + l2 - 1e-4);
  const thetaT = Math.atan2(-dz, -dy);
  const alpha = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const gamma = Math.acos(Math.min(1, Math.max(-1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))));
  const rest1 = Math.atan2(-knee.position.z, -knee.position.y);
  const rest2 = Math.atan2(-endLocal.z, -endLocal.y);
  const hipX = thetaT - alpha - rest1;
  const kneeX = Math.PI - gamma - rest2 + rest1;
  hip.rotation.x += (hipX - hip.rotation.x) * weight;
  knee.rotation.x += (kneeX - knee.rotation.x) * weight;
}

const smooth = (x) => x * x * (3 - 2 * x);
/** Smooth 0→1→0 pulse over progress p with a quick strike and slower recovery. */
const strikeCurve = (p, peak = 0.35) => (p < peak ? smooth(p / peak) : 1 - smooth((p - peak) / (1 - peak)));

/** Library of procedural motions. Every motion is a pure function of time/phase/params. */
export const motions = {
  /** Breathing and a slow head drift. */
  idle({ chest = 'body', head = 'head', amount = 1, rate = 0.28 } = {}) {
    return (out, { t }) => {
      const b = Math.sin(t * Math.PI * 2 * rate);
      out.scale(chest, 0, 0.018 * amount * b, 0.01 * amount * b);
      out.rot(head, 2.5 * amount * Math.sin(t * Math.PI * 2 * rate * 0.5), 4 * amount * Math.sin(t * 0.37), 0);
    };
  },
  /** Gait cycle for legs/knees/arms with body bob and sway; phase advances with params.speed. */
  walk({ legL = 'legL', kneeL = 'kneeL', armL = 'armL', body = 'body', swing = 28, kneeBend = 42, armSwing = 24, bob = 0.04, sway = 3, lean = 6, maxSpeed = 6 } = {}) {
    const legR = mirrorName(legL), kneeR = mirrorName(kneeL), armR = mirrorName(armL);
    return (out, { phase, params }) => {
      const s = Math.sin(phase);
      const intensity = Math.min(1, Math.abs(params.speed || 0) / maxSpeed);
      out.rot(legL, -swing * s).rot(legR, swing * s);
      out.rot(kneeL, kneeBend * Math.max(0, s)).rot(kneeR, kneeBend * Math.max(0, -s));
      out.rot(armL, armSwing * s).rot(armR, -armSwing * s);
      out.pos(body, 0, bob * (1 - Math.cos(2 * phase)) * 0.5, 0);
      out.rot(body, lean * intensity, 0, sway * s);
    };
  },
  run(opts = {}) {
    return motions.walk({ swing: 42, kneeBend: 70, armSwing: 40, bob: 0.08, sway: 4, lean: 12, ...opts });
  },
  /** Squash and stretch from vertical velocity, legs tucked while airborne. */
  jump({ body = 'body', legL = 'legL', kneeL = 'kneeL', stretch = 0.03, tuck = 35 } = {}) {
    return (out, { params }) => {
      const vy = params.vy || 0;
      const k = Math.max(-0.16, Math.min(0.2, vy * stretch));
      out.scale(body, -k * 0.5, k, -k * 0.5);
      if (!params.grounded) out.sym(legL, -tuck * 0.6).sym(kneeL, tuck);
    };
  },
  /** Gentle floating bob (spirits, drones, pickups). */
  hover({ bone = 'body', height = 0.12, rate = 0.45, tilt = 4 } = {}) {
    return (out, { t }) => {
      out.pos(bone, 0, height * Math.sin(t * Math.PI * 2 * rate), 0);
      out.rot(bone, tilt * Math.sin(t * Math.PI * 2 * rate * 0.5), 0, tilt * Math.cos(t * Math.PI * 2 * rate * 0.7));
    };
  },
  /** Wing flapping on mirrored wing pivots (rotation about Z). */
  flap({ wingL = 'wingL', rate = 2.6, angle = 38, bias = 8 } = {}) {
    return (out, { t }) => out.sym(wingL, 0, 0, bias + angle * Math.sin(t * Math.PI * 2 * rate));
  },
  /** Continuous spin: propellers, coins, gears. axis 'x'|'y'|'z', rate in turns per second. */
  spin({ bone, axis = 'y', rate = 1 } = {}) {
    return (out, { t }) => {
      const a = ((t * rate) % 1) * 360;
      out.rot(bone, axis === 'x' ? a : 0, axis === 'y' ? a : 0, axis === 'z' ? a : 0);
    };
  },
  /** Wheels rolling from distance travelled (no sliding). */
  wheels({ bones = [], radius = 0.3 } = {}) {
    return (out, { params }) => {
      const a = ((params.distance || 0) / radius) * (180 / Math.PI);
      for (const b of bones) out.rot(b, a % 360);
    };
  },
  /** Head/torso look-at driven by params.lookYaw / lookPitch (degrees). */
  look({ head = 'head', maxYaw = 60, maxPitch = 30 } = {}) {
    return (out, { params }) => {
      const y = Math.max(-maxYaw, Math.min(maxYaw, params.lookYaw || 0));
      const p = Math.max(-maxPitch, Math.min(maxPitch, params.lookPitch || 0));
      out.rot(head, p, y, 0);
    };
  },
  /** Travelling wave down a chain of bones (tails, tentacles, antennae). */
  wave({ bones = [], amp = 14, rate = 1.2, lag = 0.6, axis = 'y' } = {}) {
    return (out, { t }) => {
      bones.forEach((b, i) => {
        const a = amp * Math.sin(t * Math.PI * 2 * rate - i * lag) * (1 + i * 0.25);
        out.rot(b, axis === 'x' ? a : 0, axis === 'y' ? a : 0, axis === 'z' ? a : 0);
      });
    };
  },
  /** One-shot swing (attack, chop, wave hello). Call rig.trigger(name) to fire. */
  strike({ name = 'attack', bone = 'armR', angle = -110, duration = 0.38, body = 'body', twist = 14 } = {}) {
    return (out, { rig }) => {
      const p = rig.progress(name, duration);
      if (p < 0) return;
      const k = strikeCurve(p);
      out.rot(bone, angle * k, 0, 0);
      out.rot(body, 0, twist * k, 0);
    };
  },
  /** One-shot recoil when hit. */
  hit({ name = 'hit', body = 'body', angle = -14, duration = 0.3 } = {}) {
    return (out, { rig }) => {
      const p = rig.progress(name, duration);
      if (p < 0) return;
      out.rot(body, angle * Math.sin(p * Math.PI), 0, 0);
    };
  },
};

export default ModelKit;
