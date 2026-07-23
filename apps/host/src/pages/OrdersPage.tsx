import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { BarChart } from '../components/BarChart';
import { DataTable, type Column } from '@shoply/shared-ui';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { currency, formatDate } from '../format';
import { useQuery } from '../hooks/useQuery';
import type { Order, OrderStats } from '../types';

const columns: Column<Order>[] = [
  { header: 'Order', render: (o) => <span className="font-medium">{o.id}</span> },
  { header: 'Customer', render: (o) => o.customer },
  { header: 'Date', render: (o) => <span className="text-ink-muted">{formatDate(o.date)}</span> },
  { header: 'Status', render: (o) => <StatusBadge status={o.status} /> },
  { header: 'Items', align: 'right', render: (o) => o.items },
  { header: 'Total', align: 'right', render: (o) => currency(o.total) },
];

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function ChartPlaceholder({ title }: { title: string }) {
  return (
    <div className="rounded-xl border border-hairline bg-surface p-5">
      <p className="text-sm font-medium">{title}</p>
      <p className="mt-0.5 text-xs text-ink-muted">Waiting for a selection</p>
      <div className="mt-4 flex h-48 items-center justify-center rounded-lg border border-dashed border-hairline text-sm text-ink-muted">
        Click an order row to load chart data
      </div>
    </div>
  );
}

export function OrdersPage() {
  const { data, loading } = useQuery(api.getOrders);
  const [selected, setSelected] = useState<Order | null>(null);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // Chart data is fetched from the API only once an order row is selected.
  useEffect(() => {
    if (!selected) {
      setStats(null);
      return;
    }
    let cancelled = false;
    setStatsLoading(true);
    api
      .getOrderStats(selected.id)
      .then((result) => !cancelled && setStats(result))
      .catch(() => !cancelled && setStats(null))
      .finally(() => !cancelled && setStatsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const open = data?.filter((o) => o.status === 'processing' || o.status === 'shipped').length ?? 0;
  const revenue =
    data?.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0) ?? 0;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total orders"
          value={loading ? '—' : String(data?.length ?? 0)}
          hint="Last 7 days"
        />
        <StatCard
          label="Open orders"
          value={loading ? '—' : String(open)}
          hint="Processing or shipped"
        />
        <StatCard
          label="Revenue"
          value={loading ? '—' : currency(revenue)}
          hint="Excluding cancellations"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {selected ? (
          <>
            <BarChart
              title="Revenue by day"
              hint={`Highlighting ${selected.id} — ${formatDate(selected.date)}`}
              data={
                stats?.revenueByDay.map((d) => ({ label: formatDate(d.date), value: d.total })) ??
                []
              }
              loading={statsLoading}
              formatValue={currency}
              highlightLabel={stats ? formatDate(stats.highlight.date) : null}
            />
            <BarChart
              title="Orders by status"
              hint={`Highlighting ${selected.id} — ${capitalize(selected.status)}`}
              data={
                stats?.countByStatus.map((d) => ({
                  label: capitalize(d.status),
                  value: d.count,
                })) ?? []
              }
              loading={statsLoading}
              formatValue={String}
              highlightLabel={stats ? capitalize(stats.highlight.status) : null}
            />
          </>
        ) : (
          <>
            <ChartPlaceholder title="Revenue by day" />
            <ChartPlaceholder title="Orders by status" />
          </>
        )}
      </div>
      <DataTable
        columns={columns}
        rows={data}
        rowKey={(o) => o.id}
        loading={loading}
        selectedKey={selected?.id ?? null}
        onRowClick={(o) => setSelected((current) => (current?.id === o.id ? null : o))}
      />
    </>
  );
}
