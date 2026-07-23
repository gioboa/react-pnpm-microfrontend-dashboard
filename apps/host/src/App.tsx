import { useState } from 'react';
import { useAuth } from './auth';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './pages/LoginPage';
import { OrdersPage } from './pages/OrdersPage';
import { PaymentsPage } from './pages/PaymentsPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProfilePage } from './pages/ProfilePage';
import type { Page } from './types';

const PAGES: Record<Page, { title: string; subtitle: string; component: () => JSX.Element }> = {
  products: {
    title: 'Products',
    subtitle: 'Catalog and inventory overview',
    component: ProductsPage,
  },
  orders: {
    title: 'Orders',
    subtitle: 'Recent orders and fulfilment status',
    component: OrdersPage,
  },
  payments: {
    title: 'Payments',
    subtitle: 'Transactions and settlement status',
    component: PaymentsPage,
  },
  profile: {
    title: 'Profile',
    subtitle: 'Account and session settings',
    component: ProfilePage,
  },
};

export default function App() {
  const { user, checking } = useAuth();
  const [page, setPage] = useState<Page>('orders');
  const { title, subtitle, component: PageComponent } = PAGES[page];

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-ink-muted">
        Loading…
      </div>
    );
  }
  if (!user) return <LoginPage />;

  return (
    <div className="flex min-h-screen">
      <Sidebar current={page} onNavigate={setPage} />
      <main className="flex-1 px-8 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>
        </header>
        <div className="flex max-w-5xl flex-col gap-4">
          <PageComponent />
        </div>
      </main>
    </div>
  );
}
