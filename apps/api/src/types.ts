export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'active' | 'low-stock' | 'out-of-stock';
}

export interface Order {
  id: string;
  customer: string;
  date: string;
  items: number;
  total: number;
  status: 'delivered' | 'shipped' | 'processing' | 'cancelled';
}

export interface Payment {
  id: string;
  orderId: string;
  method: 'card' | 'paypal' | 'bank-transfer';
  amount: number;
  date: string;
  status: 'succeeded' | 'pending' | 'failed' | 'refunded';
}
