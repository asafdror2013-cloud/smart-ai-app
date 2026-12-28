# HubKit API — Business Command Center (import from 'hubkit')

Business and custom-purpose apps are built on HubKit. It renders the full operational hub from one config:
PIN sign-in with roles, dashboard (KPIs with trends + charts), CRUD screens with relations, search, filters,
CSV import/export, workflows, reports, activity/audit log, team & roles, operations console (health, storage,
backup/restore), settings, notifications. You write the domain model (`js/hub.config.js`) and optional custom pages.

The sign-in survives reloads and closing the app: it is kept on the device until `lockAfterMinutes` (default 30) pass
without activity, or until the person signs out.

```js
// js/main.js
import { createHub } from 'hubkit';
import config from './hub.config.js';
const hub = await createHub(config, { mount: '#app' });
```
`index.html` needs `<div id="app"></div>`; link `css/styles.css` (tokens) — HubKit styles itself from the tokens.

## Config shape
```js
export default {
  name: 'Bloom Florist HQ', icon: 'flower-2', currency: 'USD', lockAfterMinutes: 30,
  entities: {
    customers: {
      label: 'Customers', singular: 'Customer', icon: 'users', display: 'name',
      fields: {
        name: { type: 'text', required: true },
        email: { type: 'email' },
        tier: { type: 'select', options: ['standard', 'vip'], default: 'standard' },
        lifetimeValue: { type: 'money', label: 'Lifetime value' },
        notes: { type: 'longtext' },
      },
      columns: ['name', 'email', 'tier', 'lifetimeValue'], // list columns (optional)
      seed: [{ id: 'c1', name: 'Ava Lopez', email: 'ava@example.com', tier: 'vip', lifetimeValue: 1240 }],
    },
    orders: {
      label: 'Orders', icon: 'shopping-bag', display: 'number', dateField: 'date',
      fields: {
        number: { type: 'text', required: true },
        customer: { type: 'ref', to: 'customers', required: true }, // relation → shows on the customer page
        date: { type: 'date', default: '{{today}}' },
        total: { type: 'money', min: 0 },
        status: { type: 'select', options: [{ value: 'new', label: 'New', color: '#3b82f6' }, 'paid', 'delivered'] },
        margin: { type: 'percent', compute: (r) => r.total ? Math.round(((r.total - (r.cost || 0)) / r.total) * 100) : null },
      },
      seed: [{ number: 'A-1001', customer: 'c1', date: '2026-05-02', total: 180, status: 'paid' }],
    },
  },
  roles: { // optional; defaults: owner(*), manager, staff, viewer
    owner: { label: 'Owner', can: ['*'] },
    manager: { label: 'Manager', can: ['*:read', '*:create', '*:update', '*:export', 'reports:read', 'workflows:manage', 'audit:read', 'ops:read'] },
    staff: { label: 'Staff', can: ['customers:*', 'orders:read', 'orders:create'] },
  },
  dashboard: {
    kpis: [
      { label: 'Revenue (30d)', entity: 'orders', metric: 'sum', field: 'total', format: 'money', filter: { field: 'status', op: '!=', value: 'new' } },
      { label: 'Customers', entity: 'customers', metric: 'count' },
    ],
    charts: [
      { type: 'line', title: 'Revenue per day', entity: 'orders', groupBy: 'date:day', metric: 'sum', field: 'total', format: 'money' },
      { type: 'donut', title: 'Orders by status', entity: 'orders', groupBy: 'status', metric: 'count' },
      { type: 'bar', title: 'Top customers', entity: 'orders', groupBy: 'customer', metric: 'sum', field: 'total', format: 'money' },
    ],
  },
  workflows: [
    { id: 'vip', name: 'Flag big spenders', when: { entity: 'customers', event: 'update', condition: { field: 'lifetimeValue', op: '>=', value: 1000 } },
      then: [{ action: 'set', field: 'tier', value: 'vip' }, { action: 'notify', message: '{{name}} is now a VIP', level: 'success' }] },
    { id: 'followup', name: 'Follow up unpaid orders', when: { every: 'day', entity: 'orders', condition: { all: [{ field: 'status', op: '=', value: 'new' }, { field: 'date', op: 'before_today' }] } },
      then: [{ action: 'notify', message: 'Order {{number}} is still unpaid', level: 'warning' }] },
  ],
  pages: [{ id: 'today', label: 'Today', icon: 'sun', render: (el, hub) => { /* custom screen with AppKit h()/mount() */ } }],
};
```
- Field types: text, longtext, email, phone, url, number, money, percent, date, datetime, bool, select, ref, rating, color, tags. Options: `required`, `default` (value, `'{{today}}'`, `'{{today+7}}'`, `'{{now}}'` or function), `min`, `max`, `help`, `readonly`, `compute(record, hub)`.
- Conditions: `{ field, op, value }` with ops `= != > >= < <= contains empty not_empty changed before_today within_days`, combine with `{ all: [...] }` / `{ any: [...] }`.
- Workflow triggers: `{ entity, event: 'create'|'update'|'delete', condition }` or `{ every: 'hour'|'day'|'week', entity?, condition? }` (scheduled ones run while the app is open and catch up on launch).
- Actions: `notify` (message template `{{field}}`), `set` (field, value), `create` (entity, values, `link` = ref field to point at the triggering record), `webhook` (connector, path, method, body — via the secure proxy), `eco` (topic), or `{ run: async (record, hub) => … }`.
- Permissions: `entity:read|create|update|delete|export`, `reports:read`, `workflows:manage`, `audit:read`, `team:manage`, `ops:read`, `settings:manage`; wildcards `*`, `entity:*`, `*:read`.
- Seed 6–15 realistic records per entity (ids only where refs need them) so the hub looks alive on first launch.
- `hub` API for custom pages: `hub.entity('orders').list()/get(id)/create(values)/update(id, patch)/remove(id)` (permission-checked, audited, triggers workflows), `hub.can('orders:update')`, `hub.user`, `hub.notify(msg, { level })`, `hub.metric(kpiSpec)`, `hub.go('/e/orders')`.
- Automations can push records into an entity via the ecosystem collection `hub:<appId>:<entity>`.
