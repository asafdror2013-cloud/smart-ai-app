# AppKit API (import from 'appkit')

```js
import { store, router, remember, ui, h, mount, fmt, uid, input, chart, theme, api, eco } from 'appkit';
```

## store — offline-first data (IndexedDB, schema-less)
- `await store.ready` once at startup (register `store.migrate()` calls BEFORE awaiting).
- `const tasks = store.collection('tasks')` — any name `[\w:-]{1,64}`; no schema, no DB upgrades ever needed.
- Reads are synchronous after ready: `tasks.all({ sort: 'dueDate', desc: false, limit })`, `tasks.get(id)`, `tasks.find(fn)`, `tasks.filter(fn)`, `tasks.where({ status: 'open' })`, `tasks.count(fn?)`.
- Writes are async (memory updates immediately): `await tasks.add({...})` → record with `id`, `createdAt`, `updatedAt`; `await tasks.update(id, patch | (rec) => patch)`; `await tasks.put(record)`; `await tasks.remove(id)`; `await tasks.clear()`.
- Change events: `tasks.subscribe(({ type, id, record, previous }) => …)`; easiest re-render: `store.watch(['tasks','tags'], render)` (batched per frame, also fires for changes from other tabs).
- Small settings: `store.kv.get('theme', 'dark')`, `await store.kv.set('theme', 'light')`.
- Data evolution: `store.migrate(2, async (s) => { for (const t of s.collection('tasks').all()) await s.collection('tasks').update(t.id, { priority: t.priority ?? 'normal' }) })` — runs once, in order, never deletes data unless you do.
- Backup: `store.export()` → JSON; `await store.import(json, { mode: 'merge'|'replace' })`.
- State around the data, kept between visits: `const tab = remember('tab', 'today')` → `tab.value`, `tab.set('week')`, `tab.clear()` — open tab, filters, sort, form drafts (save on input, clear on submit). `router.start('/')` reopens the last screen the person was on (screens without ids); pass `{ remember: false }` to always start at '/'.

## router — hash routes
`router.on('/', home).on('/task/:id', ({ id }, query) => …).notFound(fn).start('/')`; navigate with `<a href="#/task/42">` or `router.go('/task/42', { replace })`; `router.back()`; `router.path`, `router.params`; `router.onChange(fn)`.

## ui — safe DOM
- `h(tag, attrs, ...children)` builds elements; text children are never parsed as HTML. attrs: `class`, `style` (object; supports `--vars`), `onclick`/`oninput` handlers, `value`/`checked`/`disabled` as properties, `aria-*`, `data-*`, `ref: (el) => …`. SVG tags supported.
- `mount(target, ...nodes)` replaces a container's content.
- `ui.icon('plus', { size: 20, label })` → Lucide SVG icon (names: plus, trash-2, check, x, search, settings, calendar, clock, star, heart, bell, user, users, home→house, chart-column, filter, edit/pencil, download, upload, share-2, sparkles, …).
- `ui.toast(msg, { type: 'success'|'error'|'info', action: { label, onClick } })`
- `await ui.confirm(msg, { title, confirmLabel, danger })` → boolean; `await ui.prompt(msg, { value })` → string|null
- `ui.sheet(content, { title })` → `{ el, close }` bottom sheet (phones) / dialog (desktop)
- `ui.empty({ icon, title, text, action: { label, onClick } })` → empty-state node
- `ui.announce(msg)` screen-reader live region; `ui.download(name, dataOrBlob, type)`; `await ui.pickFile({ accept })`; `ui.debounce(fn, ms)`; `ui.parseCSV(text)`; `ui.toCSV(records, columns)`.
- Built-in classes you may use: `ak-btn ak-btn-primary|ak-btn-ghost|ak-btn-danger`, `ak-icon-btn`, `ak-input`, `ak-label`, `ak-card`, `ak-switch` (+`on`).

## fmt — formatting (user's locale)
`fmt.date(d)`, `fmt.time(d)`, `fmt.datetime(d)`, `fmt.relative(d)` ("3 minutes ago"), `fmt.number(n, opts)`, `fmt.compact(n)` ("1.2K"), `fmt.currency(n, 'EUR')`, `fmt.percent(0.42)`, `fmt.duration(ms)`, `fmt.bytes(n)`, `fmt.plural(3, 'task')`, `fmt.dayKey(date)` ("2026-05-01").

## input — Universal Input Wrapper
- `input.shortcut('mod+k', fn, 'Search')` (`mod` = ⌘ on Mac, Ctrl elsewhere; single keys like `'n'` are ignored while typing). `?` opens the shortcut help automatically.
- `input.gestures(el, { tap, doubleTap, longPress, swipeLeft, swipeRight, swipeUp, swipeDown })` → dispose fn. Every swipe/long-press action must ALSO have a visible button.

## chart — accessible SVG charts themed from tokens
`chart.line(el, { series: [{ name, values }], labels, height, format })`, `chart.bar(el, { items: [{ label, value }] })`, `chart.donut(el, { items, center })`, `chart.spark(values)` → SVG node. Charts resize with their container.

## api — external services via the secure connector proxy
`const weather = api('weather'); const data = await weather.get('/v1/forecast', { query: { q: 'Paris' } });` also `.post(path, body)`, `.put`, `.patch`, `.delete`. Keys live in the studio's Connections vault and are added server-side — NEVER put API keys in app code. Errors throw `ApiError` (`status`, `message`); handle offline gracefully.

## eco — cross-app ecosystem (other Smart AI apps on this computer)
`await eco.available()`; `await eco.publish('orders.created', data)`; `eco.on(['orders.created'], (msg) => …)`; shared collections: `await eco.put('contacts', record)`, `await eco.list('contacts')`, `await eco.remove('contacts', id)`. Always check `available()` first and keep working when it is false.

## Misc
`uid()` time-sortable id; `theme.get('--color-primary')`, `theme.set(name, value)`, `theme.colors()`; `isTouch`, `reducedMotion`; `window.__APPKIT` is used by the studio's QA.
