# GameKit API (import from 'gamekit')

```js
import { Game, Input, touchControls, fitCanvas, Sound, Particles, Shake, tween, timers, save, rng, ease, ui,
  clamp, lerp, damp, approach, dist, angleTo, wrapAngle, overlapRect, overlapCircle, overlapRectCircle, isTouch, reducedMotion } from 'gamekit';
```
- **Loop**: `const game = new Game({ input, update(dt, t) {…}, render(alpha, frameDt) {…}, step: 1/60 }); game.start();` fixed-step update, interpolated render. `game.pause()`, `game.resume()`, `game.togglePause()`, `game.paused`, `game.onPause(fn)`, `game.hitStop(0.06)`; auto-pauses when the tab is hidden. Tweens and timers update automatically.
- **Performance**: `game.fps`, `game.updateMs`, `game.renderMs` (smoothed JS cost per frame). Adaptive quality is on by default: wire it to the render resolution so weak devices stay smooth. Three.js: `game.onQuality((q) => { renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * q); resize(); });` Canvas 2D: `game.onQuality((q) => view.setScale(q));` (`view` from `fitCanvas`).
- **Input (Universal Input Wrapper — mandatory)**: `const input = new Input({ bindings: { dash: ['ShiftLeft', 'pad:b'] } })`. Default actions: left/right/up/down (arrows, WASD, d-pad, stick, touch stick), jump (Space/Z/pad A), action (X/J/pad X), confirm (Enter/Space), pause (Esc/P/start). Query in update: `input.down('left')`, `input.pressed('jump')` (this step only), `input.released('jump')`, `input.axis('left','right')` (-1..1), `input.vector()` → `{x, y}` normalised (keyboard + stick + touch stick), `input.pointer` `{x, y, down, pressed, released}`.
- **Touch** (every game): `touchControls(input, { stick: true, buttons: [{ action: 'jump', label: 'A' }, { action: 'action', label: 'B' }], pause: true })` — shown automatically on touch devices; buttons map to the same actions as keys.
- **Canvas**: `const view = fitCanvas(canvas, { maxDpr: 2, onResize })` → `view.width/height` in CSS px; call `view.begin(ctx)` each frame before drawing 2D.
- **Sound** (procedural, no files): `const sfx = new Sound(); sfx.play('jump'|'coin'|'pickup'|'powerup'|'hit'|'hurt'|'explosion'|'laser'|'shoot'|'click'|'blip'|'step'|'whoosh'|'lose'|'win', { pitch, volume })`; `sfx.define(name, { wave, freq:[from,to], dur, volume })`; `sfx.music({ mood: 'calm'|'upbeat'|'tense', tempo })`, `sfx.stopMusic()`, `sfx.muted`, `sfx.toggleMute()`, `sfx.volume`.
- **Juice**: `new Particles().burst({ x, y, count, speed, color, life, size, shape: 'circle'|'square'|'spark' })` then `.update(dt)` / `.draw(ctx)`; `const shake = new Shake(); shake.add(0.4); shake.update(dt) → {x, y, angle}`; `tween(obj, { x: 100 }, 0.3, { ease: ease.outBack, yoyo, repeat }).then(fn)`; `timers.after(1, fn)`, `timers.every(0.5, fn)`.
- **Persistence**: `save.get(key, fallback)`, `save.set(key, value)`, `save.highScore('best', score)` → `{ best, isNew }`.
- **Random**: `const r = rng(seed)`; `r()`, `r.range(a, b)`, `r.int(a, b)`, `r.pick(arr)`, `r.chance(p)`, `r.shuffle(arr)`.
- **Math**: clamp, lerp, invLerp, damp(a, b, lambda, dt), approach, dist, angleTo, wrapAngle, overlapRect({x,y,w,h}), overlapCircle({x,y,r}), overlapRectCircle.
- **HUD**: `ui.text('#score', n)`, `ui.show(sel)`, `ui.hide(sel)`, `ui.on(sel, 'click', fn)`.
- `window.__GAMEKIT` exposes state for the studio's QA; set `window.__GAMEKIT.state = 'title'|'playing'|'paused'|'over'` as your state machine changes.
