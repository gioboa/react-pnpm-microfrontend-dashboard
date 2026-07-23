import { version as reactVersion, useEffect, useState } from 'react';
import { BarChart, onOrderSelection, type OrderSelection } from '@shoply/shared-ui';

interface OrderStats {
  revenueByDay: { date: string; total: number }[];
  highlight: { date: string; status: string };
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const currency = (value: number) => usd.format(value);

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function RevenueChart() {
  const [selection, setSelection] = useState<OrderSelection | null>(
    window.__shoplyOrderSelection ?? null
  );
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => onOrderSelection(setSelection), []);

  // Relative /api call: resolved against the embedding page's origin, so the
  // httpOnly JWT cookie set by the host's login rides along automatically.
  useEffect(() => {
    if (!selection) {
      setStats(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/orders/stats?orderId=${encodeURIComponent(selection.orderId)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        return res.json() as Promise<OrderStats>;
      })
      .then((result) => !cancelled && setStats(result))
      .catch(() => !cancelled && setStats(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [selection]);

  if (!selection) {
    return (
      <div className="rounded-xl border border-hairline bg-surface p-5">
        <p className="text-sm font-medium">Revenue by day</p>
        <p className="mt-0.5 text-xs text-ink-muted">Remote widget — React {reactVersion}</p>
        <div className="mt-4 flex h-48 items-center justify-center rounded-lg border border-dashed border-hairline text-sm text-ink-muted">
          Click an order row to load chart data
        </div>
      </div>
    );
  }

  return (
    <BarChart
      title="Revenue by day"
      hint={`Highlighting ${selection.orderId} — ${formatDate(selection.date)} · React ${reactVersion}`}
      data={stats?.revenueByDay.map((d) => ({ label: formatDate(d.date), value: d.total })) ?? []}
      loading={loading}
      formatValue={currency}
      highlightLabel={stats ? formatDate(stats.highlight.date) : null}
    />
  );
}
