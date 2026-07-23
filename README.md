# Ecommerce Dashboard

A pnpm monorepo with a minimal, dark-mode ecommerce dashboard built with **React 18**, **Vite 8**, **Tailwind CSS 4**, and **Chart.js**, backed by a **Hono** API with JWT authentication.

## Structure

```
apps/
  host/   # the dashboard app — React 18 + Vite 8 + Tailwind 4 (port 4173)
  api/    # Hono API server — JWT auth + data endpoints (port 3001)
packages/
  shared-ui/   # @shoply/shared-ui — shared React components (DataTable)
```

## Getting started

```sh
pnpm install
pnpm dev
```

Open http://localhost:4173/ and sign in with **demo / demo**.

## Features

- **Orders** (landing page) — KPI tiles and an order table; clicking a row fetches per-order stats from the API and renders two Chart.js bar charts (revenue by day, orders by status) with that order's bars highlighted. Clicking the row again clears the selection.
- **Products / Payments** — KPI tiles plus tables with status badges.
- **Profile** — open it from the user card in the sidebar; edit name/email (persisted via the API) and log out.
- Loading skeletons everywhere while requests are in flight; all data is served by the Hono API.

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
| react / react-dom | 18.3.1 |
| vite | 8.1.5 |
| @vitejs/plugin-react | 6.0.4 |
| tailwindcss / @tailwindcss/vite | 4.3.3 |
| chart.js / react-chartjs-2 | 4.5.1 / 5.3.1 |
| hono / @hono/node-server | 4.12.31 / 2.0.11 |
| typescript | 5.9.3 |
