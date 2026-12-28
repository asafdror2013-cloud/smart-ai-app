# ModelKit API — the single 3D modeling + animation method (import from 'modelkit')

```js
import * as THREE from 'three';
import { ModelKit, Rig, motions, solvePlanarTwoBone, BUDGETS, PRESETS } from 'modelkit';
const kit = new ModelKit({ style: 'faceted'|'smooth'|'toon', detail: 'low'|'medium'|'high', bevel: 0.08, palette: { base, dark, light, accent, …named roles } });
```
- Geometry ONLY from `kit.build(spec)`; reuse with `kit.instance(model)` (shares geometry/materials). Never create THREE geometries, load model files or use AnimationClip/keyframes.
- Spec: `{ name, budget: 'hero'|'prop'|'env', height (m), floating?, parts: [...], pivots: { name: { at:[x,y,z], rot:[x,y,z] (deg), mirror?: 'x', parts:[...], pivots:{…} } } }`. Units are metres, +Y up, models face +Z, origin at the base centre (rests on y=0).
- Part: `{ shape, mat: 'paletteRole', at:[x,y,z], rot:[deg…], scale, mirror: 'x', repeat: { count, step:[x,y,z] }, radial: { count, axis: 'y', start } }` (radial copies the part around the axis — offset it with `at`) plus shape params:
  - `box { size:[w,h,d], bevel? }` · `sphere { radius }` or `{ size:[w,h,d] }` ellipsoid (quad cube-sphere) · `cylinder { radius, height, radiusTop?, radiusBottom? }` · `cone { radius, height }` · `capsule { radius, length }` (length of the straight middle) · `dome { radius }` · `torus { radius, tube }` (lies in XZ) · `lathe { profile: [[r, y], …] }` · `tube { path: [[x,y,z], …], radius }` · `prism { points: [[x,y], …], depth }` (2D outline extruded along Z) · `wedge { size:[w,h,d] }` · `terrain { size:[w,d], noise: { amp, scale, octaves, seed, flat } }`.
- Materials: palette roles become PBR materials; preset inferred from the role name (metal*, gloss*, glow*, matte*) or `kit.defineMaterial(name, { color, preset: 'matte'|'satin'|'gloss'|'metal'|'glow' })`.
- Budgets (triangles): hero 6000, prop 1500, env 3000 (×1.5 at detail 'high'). Validation warnings (budget, NaN, degenerate, base not on y=0, height mismatch) go to the console and `window.__MODELKIT_REPORT` — QA fails games with warnings.
- Scene helpers: `kit.setupRenderer(renderer, { shadows, exposure })`, `kit.addLights(scene, { sky, ground, sun:[x,y,z], background, fog })` → `{ sun, follow(target) }`, `kit.particles(scene, { max, size })` → `{ burst({ at:[x,y,z], count, speed, up, life, color, gravity }), update(dt) }`, `kit.terrainHeight(part, x, z)`.

## Hierarchical Procedural Animation (mandatory for anything that moves)
Rig every animated model with named pivots (parent → child chains: body → legL → kneeL, body → armL, head…; use `mirror: 'x'` for the right side). Animate ONLY through `Rig`:
```js
const hero = kit.instance(MODELS.hero);
const rig = new Rig(hero, { cycleLength: 1.1 });            // metres per gait cycle
rig.add('idle', motions.idle({ chest: 'body', head: 'head' }), 1)
   .add('walk', motions.walk({ legL: 'legL', kneeL: 'kneeL', armL: 'armL', body: 'body' }))
   .add('run', motions.run())
   .add('jump', motions.jump(), 1)
   .add('attack', motions.strike({ name: 'attack', bone: 'armR' }), 1);
rig.ik({ hip: 'legL', knee: 'kneeL', end: [0, -0.42, 0], ground: (x, z) => terrainY(x, z), footHeight: 0.02, snap: 0.05 });
rig.ik({ hip: 'legR', knee: 'kneeR', end: [0, -0.42, 0], ground: (x, z) => terrainY(x, z) });
// every frame (dt from the game loop):
rig.play(speed > 4 ? 'run' : 'walk', ['walk', 'run']);  rig.set('walk', speed > 0.1 ? 1 : 0);
rig.update(dt, { speed, grounded, vy });
if (attackPressed) rig.trigger('attack');
```
- Motions (all sine/cosine or eased pulses of time/phase): `idle`, `walk`, `run`, `jump` (squash/stretch from vy), `hover`, `flap` (wings), `spin` (props/wheels/coins), `wheels` (roll from distance), `look` (params.lookYaw), `wave` (tails/tentacles chain), `strike` (one-shot attack via trigger), `hit`.
- Custom motion: `rig.add('wag', (out, { t, phase, dt, params }) => out.rot('tail', 0, 20 * Math.sin(t * 8), 0), 1)`; writers: `out.rot(bone, xDeg, yDeg, zDeg)`, `out.sym(boneL, …)` (mirrored pair), `out.pos(bone, x, y, z)`, `out.scale(bone, s)`.
- Layers blend additively over the rest pose with smooth fades (`rig.set(name, weight, fade)`, `rig.play(name, group)`); the gait phase advances with `speed`, so feet never slide. IK plants feet on uneven ground after the motions run.
