# SpriteKit API — the single 2D art + animation method (import from 'spritekit')

```js
import { SpriteKit, Rig2D, motions2d, Camera2D, tilemap } from 'spritekit';
const kit = new SpriteKit({ style: 'flat'|'outline'|'soft', palette: { base, dark, light, accent, outline, …roles }, outline: 2 });
```
- Every character, prop and tile comes from `kit.build(spec)` — no image files, no ad-hoc canvas drawing for game art (UI text/HUD excepted).
- Coordinates in CSS pixels, origin at the sprite's feet (bottom-centre), x right, **y down** (parts above the feet have negative y). Angles in degrees.
- Spec: `{ name, height, stepLength?, parts: [...], pivots: { legL: { at:[x,y], rot, mirror: 'x', parts:[...], pivots:{…} } } }`.
- Part: `{ shape, fill: 'paletteRole', at:[x,y], rot, scale, opacity, outline: false? }` with shape params: `rect { size:[w,h] }`, `roundRect { size, radius }`, `circle { r }`, `ellipse { rx, ry }`, `capsule { size }`, `triangle { size }`, `star { r, inner, points }`, `polygon { points:[[x,y]…], smooth? }`, `path { points, width, smooth? }` (stroked line).
- Draw: `sprite.draw(ctx, x, y, { scale, flip, rot, alpha, rig })` (each pivot is cached offscreen once — fast).
- Animation = `Rig2D` only (hierarchical procedural, never frame-by-frame):
```js
const rig = new Rig2D(hero).add('idle', motions2d.idle(), 1).add('walk', motions2d.walk({ legL: 'legL', armL: 'armL', body: 'body' })).add('squash', motions2d.squash({ body: 'body' }), 1);
rig.set('walk', Math.abs(vx) > 5 ? 1 : 0); rig.update(dt, { speed: vx, vy, grounded });
hero.draw(ctx, p.x, p.y, { rig, flip: p.facing < 0 });
```
  Motions: idle, walk, hop, squash, flap, spin, wave, strike (`rig.trigger('attack')`). Custom: `(out, { t, phase, params }) => out.rot('tail', 15 * Math.sin(t * 6))`; writers `out.rot(bone, deg)`, `out.pos(bone, x, y)`, `out.scale(bone, sx, sy)`.
- Camera: `const cam = new Camera2D({ zoom, lerp, bounds: { x, y, w, h } }); cam.follow(player, dt, view.width, view.height); cam.apply(ctx, view.width, view.height); … ctx.restore();`
- Levels: `const map = tilemap(LEVEL, { tile: 32, kit, legend: { '#': { solid: true, fill: 'dark' }, '^': { hazard: true, fill: 'danger', shape: 'triangle' } } })` — ASCII rows; `map.solidAt(px, py)`, `map.find('P')` (spawn points), `map.draw(ctx)`, `map.pixelWidth/Height`, `map.set(cx, cy, ch)`.
- Warnings (unknown palette roles, >80 parts) go to the console and `window.__SPRITEKIT_REPORT`.
