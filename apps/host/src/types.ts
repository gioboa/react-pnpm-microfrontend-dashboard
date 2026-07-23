export type Page = 'products' | 'orders' | 'payments' | 'profile';

export interface User {
  name: string;
  username: string;
  email: string;
}

export type ProductStatus = 'active' | 'low-stock' | 'out-of-stock';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
}

export type OrderStatus = 'delivered' | 'shipped' | 'processing' | 'cancelled';

export interface Order {
  id: string;
  customer: string;
  date: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export interface OrderStats {
  revenueByDay: { date: string; total: number }[];
  countByStatus: { status: OrderStatus; count: number }[];
  highlight: { date: string; status: OrderStatus };
}

export type PaymentStatus = 'succeeded' | 'pending' | 'failed' | 'refunded';
export type PaymentMethod = 'card' | 'paypal' | 'bank-transfer';

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  date: string;
  status: PaymentStatus;
}
