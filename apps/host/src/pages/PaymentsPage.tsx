import { api } from '../api/client';
import { DataTable, type Column } from '@shoply/shared-ui';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { currency, formatDate } from '../format';
import { useQuery } from '../hooks/useQuery';
import type { Payment } from '../types';

const METHOD_LABELS: Record<Payment['method'], string> = {
  card: 'Card',
  paypal: 'PayPal',
  'bank-transfer': 'Bank transfer',
};

const columns: Column<Payment>[] = [
  { header: 'Payment', render: (p) => <span className="font-medium">{p.id}</span> },
  { header: 'Order', render: (p) => <span className="text-ink-muted">{p.orderId}</span> },
  { header: 'Method', render: (p) => METHOD_LABELS[p.method] },
  { header: 'Date', render: (p) => <span className="text-ink-muted">{formatDate(p.date)}</span> },
  { header: 'Status', render: (p) => <StatusBadge status={p.status} /> },
  { header: 'Amount', align: 'right', render: (p) => currency(p.amount) },
];

export function PaymentsPage() {
  const { data, loading } = useQuery(api.getPayments);

  const collected =
    data?.filter((p) => p.status === 'succeeded').reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const pending =
    data?.filter((p) => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const issues = data?.filter((p) => p.status === 'failed' || p.status === 'refunded').length ?? 0;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected"
          value={loading ? '—' : currency(collected)}
          hint="Succeeded payments"
        />
        <StatCard
          label="Pending"
          value={loading ? '—' : currency(pending)}
          hint="Awaiting settlement"
        />
        <StatCard label="Issues" value={loading ? '—' : String(issues)} hint="Failed or refunded" />
      </div>
      <DataTable columns={columns} rows={data} rowKey={(p) => p.id} loading={loading} />
    </>
  );
}
