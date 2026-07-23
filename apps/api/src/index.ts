import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import { jwt, sign } from 'hono/jwt';
import type { JwtVariables } from 'hono/jwt';
import { orders, payments, products } from './data';

const JWT_SECRET = process.env.JWT_SECRET ?? 'shoply-dev-secret-change-me';
const COOKIE_NAME = 'shoply_token';
const TOKEN_TTL_SECONDS = 60 * 60 * 8;
const PORT = Number(process.env.PORT ?? 3001);

const app = new Hono<{ Variables: JwtVariables }>().basePath('/api');

// Small artificial latency so the dashboard's loading skeletons stay visible locally.
app.use(async (_c, next) => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  await next();
});

// Mutable in-memory profile for the demo user; edits last until restart.
const profile = { username: 'demo', name: 'Demo User', email: 'demo@shoply.dev' };

app.post('/auth/login', async (c) => {
  const body = await c.req.json<{ username?: string; password?: string }>().catch(() => null);
  if (body?.username !== 'demo' || body.password !== 'demo') {
    return c.json({ error: 'Invalid credentials — try demo / demo.' }, 401);
  }
  const token = await sign(
    { sub: profile.username, exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS },
    JWT_SECRET
  );
  setCookie(c, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
    maxAge: TOKEN_TTL_SECONDS,
  });
  return c.json(profile);
});

app.post('/auth/logout', (c) => {
  deleteCookie(c, COOKIE_NAME, { path: '/' });
  return c.json({ ok: true });
});

// Everything below requires a valid JWT read from the cookie.
app.use('/*', jwt({ secret: JWT_SECRET, cookie: COOKIE_NAME, alg: 'HS256' }));

app.get('/auth/me', (c) => c.json(profile));

app.put('/auth/profile', async (c) => {
  const body = await c.req.json<{ name?: string; email?: string }>().catch(() => null);
  const name = body?.name?.trim();
  const email = body?.email?.trim();
  if (!name) return c.json({ error: 'Name cannot be empty.' }, 400);
  if (!email || !/^\S+@\S+\.\S+$/.test(email))
    return c.json({ error: 'Enter a valid email address.' }, 400);
  profile.name = name;
  profile.email = email;
  return c.json(profile);
});

app.get('/products', (c) => c.json(products));
app.get('/orders', (c) => c.json(orders));
app.get('/payments', (c) => c.json(payments));

// Deterministic PRNG seeded from the order id, so each order gets its own
// stats but repeated requests for the same order return identical data.
function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Chart data for the orders page, generated per order. Fetched when a row is
// selected; `highlight` tells the client which bars belong to that order.
app.get('/orders/stats', (c) => {
  const orderId = c.req.query('orderId');
  const selected = orders.find((o) => o.id === orderId);
  if (!selected) return c.json({ error: 'Unknown order id.' }, 404);

  const rand = mulberry32(hashSeed(selected.id));

  // Six days ending on the order's date; its own day carries the real total,
  // the surrounding days get seeded values scaled around it.
  const end = new Date(`${selected.date}T00:00:00Z`);
  const revenueByDay = Array.from({ length: 6 }, (_, i) => {
    const day = new Date(end);
    day.setUTCDate(end.getUTCDate() - (5 - i));
    const date = day.toISOString().slice(0, 10);
    const total =
      date === selected.date ? selected.total : Math.round(selected.total * (0.4 + rand() * 1.2));
    return { date, total };
  });

  const statuses = ['processing', 'shipped', 'delivered', 'cancelled'] as const;
  const countByStatus = statuses.map((status) => ({
    status,
    count: Math.floor(rand() * 7) + (status === selected.status ? 1 : 0),
  }));

  return c.json({
    revenueByDay,
    countByStatus,
    highlight: { date: selected.date, status: selected.status },
  });
});

serve({ fetch: app.fetch, port: PORT }, (info) => {
  console.log(`api listening on http://localhost:${info.port}`);
});
