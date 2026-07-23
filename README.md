# Ecommerce Dashboard

<img src="./docs/screenshot.png"/>

A pnpm monorepo with a minimal, dark-mode ecommerce dashboard built with **React 18**, **Vite 8**, **Tailwind CSS 4**, and **Chart.js**, backed by a **Hono** API with JWT authentication.

## Structure

```
apps/
  host/   # the dashboard app — React 18 + Vite 8 + Tailwind 4 (port 4173)
  remote/ # federated remote — React 19 "Revenue by day" widget (port 4174)
  api/    # Hono API server — JWT auth + data endpoints (port 3001)
packages/
  shared-ui/   # @shoply/shared-ui — shared components (DataTable, BarChart) + the cross-app event contract
```

## Getting started

```sh
pnpm install
pnpm dev
```

Open http://localhost:4173/ and sign in with **demo / demo**.

## Features

- **Orders** (landing page) — KPI tiles and an order table; clicking a row fetches per-order stats from the API and renders two Chart.js bar charts with that order's bars highlighted ("Orders by status" is host-local, "Revenue by day" is the federated React 19 remote). Clicking the row again clears the selection.
- **Products / Payments** — KPI tiles plus tables with status badges.
- **Profile** — open it from the user card in the sidebar; edit name/email (persisted via the API) and log out.
- Loading skeletons everywhere while requests are in flight; all data is served by the Hono API.

## Micro-frontend: mixing React 18 and React 19

The host runs **React 18**, the federated remote runs **React 19** — on purpose, to show two apps on different React majors composing in one page via `@module-federation/vite`.

Two React instances can never share one component tree: hooks resolve against whichever React copy the renderer belongs to, so rendering a React 19 component inside the React 18 host would crash. The trick is to never let a component cross the federation boundary:

- Both federation configs declare `shared: {}` — each app bundles its **own** React.
- The remote exposes a **framework-agnostic contract** instead of a component: `mount(el) => cleanup` (`apps/remote/src/expose.tsx`). Internally it calls its own React 19 `createRoot`; the host neither knows nor cares what renders inside the node it hands over.
- On the host side, `RemoteRevenueChart` dynamically imports `remote/RevenueChart`, mounts it into a `ref` div, and calls the returned cleanup on unmount (with a fallback card if the remote server isn't running).
- Because `BarChart` declares peers `react ^18.3.1 || ^19`, the same component compiles into both apps against their respective React — but that only works together with `resolve.dedupe` (see below).

If both sides ever land on the same major, this can be simplified to the classic setup: share `react`/`react-dom` as singletons, expose the component itself, and load it with `React.lazy`.

### Why `resolve.dedupe` is required

Both Vite configs contain:

```ts
resolve: {
  dedupe: ['react', 'react-dom', 'chart.js', 'react-chartjs-2'],
}
```

`@shoply/shared-ui` is consumed as **raw TypeScript source** (its `exports` points at `src/index.ts` — no build step), and it lists `react` in its own devDependencies so its typecheck works standalone. Under pnpm's strict, non-hoisted layout that devDependency is physically installed at `packages/shared-ui/node_modules/react`. When a bundler compiles `BarChart.tsx`, module resolution starts **from that file's location** — so `import 'react'` inside shared-ui naturally finds *shared-ui's* React copy, not the app's.

The failure mode is sneaky and asymmetric:

- **Host (React 18.3.1)**: shared-ui's devDependency is also 18.3.1, pnpm links both to the same store entry → one physical copy → works by luck.
- **Remote (React 19.2.8)**: shared-ui resolves to 18.3.1, the rest of the app to 19.2.8 → **two React copies in one bundle** → the widget's React 19 root renders a component whose hooks belong to the React 18 copy → runtime crash (minified React error #525), only in the remote, only at runtime.

`resolve.dedupe` fixes this by forcing every import of the listed packages — wherever the importing file lives — to resolve to the copy at the **app root**. Each app then bundles exactly one React (its own), which is what lets a single raw-TS component serve a React 18 app and a React 19 app at the same time. `chart.js`/`react-chartjs-2` are on the list for the same reason: shared-ui imports them too, and a duplicated Chart.js would register scales/elements on one copy and render with the other.

## Cross-app communication: custom events

The host and the remote never call each other directly — they talk through a DOM `CustomEvent`, with the contract owned by `@shoply/shared-ui` (`src/events.ts`):

- Clicking an order row, the host calls `emitOrderSelection({ orderId, date } | null)`, which dispatches `shoply:order-selected` on `window` (and `null` clears the selection — deselect, or leaving the Orders page).
- The remote subscribes with `onOrderSelection(listener)` and reacts by fetching `/api/orders/stats?orderId=…` **itself** and re-rendering its chart. The fetch needs no auth plumbing: it's a relative URL resolved against the host page's origin, so the httpOnly JWT cookie rides along automatically.
- The emitter also stashes the last selection on `window.__shoplyOrderSelection`, so a remote that finishes loading *after* the first click can catch up instead of missing the event.

Events keep the coupling one string wide: either side can be rebuilt, redeployed, or replaced independently, as long as the event name and payload shape hold.

## Auth flow

`POST /api/auth/login` verifies the demo credentials and sets a signed JWT in an **httpOnly cookie** (`shoply_token`, 8 h expiry). The Vite dev/preview server proxies `/api` to the Hono app, so the cookie rides along on every same-origin call. All data endpoints (`/api/products`, `/api/orders`, `/api/orders/stats`, `/api/payments`) plus `/api/auth/me` and `PUT /api/auth/profile` reject requests without a valid token (401). Session restore on reload goes through `/api/auth/me`; logout clears the cookie server-side.

## Scripts

- `pnpm dev` — start API + dashboard in dev mode
- `pnpm build` — typecheck and build all workspace projects
- `pnpm preview` — serve the production build (API + static preview)
- `pnpm typecheck` — run TypeScript checks

## Key versions

| Package | Version |
|---|---|
| react / react-dom (host) | 18.3.1 |
| react / react-dom (remote) | 19.2.8 |
| @module-federation/vite | 1.19.1 |
| vite | 8.1.5 |
| @vitejs/plugin-react | 6.0.4 |
| tailwindcss / @tailwindcss/vite | 4.3.3 |
| chart.js / react-chartjs-2 | 4.5.1 / 5.3.1 |
| hono / @hono/node-server | 4.12.31 / 2.0.11 |
| typescript | 5.9.3 |
