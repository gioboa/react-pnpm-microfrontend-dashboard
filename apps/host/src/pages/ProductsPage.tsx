import { api } from '../api/client';
import { DataTable, type Column } from '@shoply/shared-ui';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { currency } from '../format';
import { useQuery } from '../hooks/useQuery';
import type { Product } from '../types';

const columns: Column<Product>[] = [
  { header: 'Product', render: (p) => <span className="font-medium">{p.name}</span> },
  { header: 'ID', render: (p) => <span className="text-ink-muted">{p.id}</span> },
  { header: 'Category', render: (p) => p.category },
  { header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
  { header: 'Stock', align: 'right', render: (p) => p.stock },
  { header: 'Price', align: 'right', render: (p) => currency(p.price) },
];

export function ProductsPage() {
  const { data, loading } = useQuery(api.getProducts);

  const total = data?.length ?? 0;
  const lowStock = data?.filter((p) => p.status !== 'active').length ?? 0;
  const inventoryValue = data?.reduce((sum, p) => sum + p.price * p.stock, 0) ?? 0;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total products"
          value={loading ? '—' : String(total)}
          hint="Across all categories"
        />
        <StatCard
          label="Needs attention"
          value={loading ? '—' : String(lowStock)}
          hint="Low or out of stock"
        />
        <StatCard
          label="Inventory value"
          value={loading ? '—' : currency(inventoryValue)}
          hint="At current prices"
        />
      </div>
      <DataTable columns={columns} rows={data} rowKey={(p) => p.id} loading={loading} />
    </>
  );
}
