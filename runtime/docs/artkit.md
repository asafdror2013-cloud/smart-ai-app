# ArtKit API — Special Art runtime (import from 'artkit')

```js
import { shader, generative, gallery, loadManifest, noise, makeNoise, rng, palettes, snapshot, record, measureFlicker, remember } from 'artkit';
```
- `shader(canvas, FRAG, { palette: ['#hex'×5], seed, speed, dpr, uniforms, title })` → piece. Write only `void main() { vec2 uv = gl_FragCoord.xy / uResolution; … fragColor = vec4(col, 1.0); }` — the header supplies `uTime`, `uResolution`, `uMouse` (0..1), `uPalette[5]`, `uSeed`, `palette(t,a,b,c,d)`, `paletteRamp(t)`, `hash(vec2)`, `snoise(vec3)`, `fbm(vec3)`. GLSL ES 3.00 (WebGL2).
- `generative(canvas, (ctx, { t, dt, w, h, rand, noise, palette, frame }) => { … }, { seed, speed, dpr, title })` → piece. `ctx` is in CSS px; `rand()` is re-seeded EVERY frame (stable per-element randomness — no flicker); animate only with `t`, `noise.n2/n3/fbm`.
- Pieces: `.start()`, `.stop()`, `.render(t)`, `.snapshot(type, quality)`, `.dispose()`; they pause off-screen and in hidden tabs; reduced-motion users get a still frame.
- `gallery(el, items, { title, columns })` — items `{ type: 'image'|'video'|'shader'|'canvas', src, poster, title, caption, alt, mount: (canvas) => shader(canvas, FRAG) }`; responsive grid, full-screen viewer (swipe/arrows/Esc), downloads, lazy media.
- `await loadManifest('./media/manifest.json')` → studio-generated media items `{ type, src, poster, title, caption, width, height }` (images are WebP, videos MP4/WebM with posters).
- `palettes.ramp(['#0b0d12', '#ff006e'])(t)`, `palettes.cosine(a, b, c, d)(t)`, `palettes.css(rgb, a)`, `palettes.fromTokens()` (reads `--art-1..5`).
- `await record(canvas, { seconds, fps })` → WebM Blob; `await snapshot(canvas, 'image/webp', 0.92)` → Blob; `await measureFlicker(canvasOrVideo)` → `{ mean, spike, flickers }`.
- `const seed = remember('seed', 7)` → `seed.value`, `seed.set(42)`: a viewer's choice (seed, palette, slider, the work they were on) kept between visits.
