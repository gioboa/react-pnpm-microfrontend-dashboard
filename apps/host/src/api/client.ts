import type { Order, OrderStats, Payment, Product, User } from '../types';

// The JWT lives in an httpOnly cookie set by the API on login; same-origin
// fetches (via the Vite /api proxy) send it automatically on every call.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, init);
  if (!res.ok) {
    const message = await res
      .json()
      .then((body: { error?: string }) => body.error)
      .catch(() => null);
    throw new Error(message ?? `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  login: (username: string, password: string) =>
    request<User>('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request<{ ok: boolean }>('/auth/logout', { method: 'POST' }),
  me: () => request<User>('/auth/me'),
  updateProfile: (data: { name: string; email: string }) =>
    request<User>('/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  getProducts: () => request<Product[]>('/products'),
  getOrders: () => request<Order[]>('/orders'),
  getOrderStats: (orderId: string) =>
    request<OrderStats>(`/orders/stats?orderId=${encodeURIComponent(orderId)}`),
  getPayments: () => request<Payment[]>('/payments'),
};
