import type { OrderStatus, PaymentStatus, ProductStatus } from '../types';

type Status = ProductStatus | OrderStatus | PaymentStatus;

type Tone = 'good' | 'warning' | 'serious' | 'critical' | 'neutral';

const TONES: Record<Status, Tone> = {
  active: 'good',
  'low-stock': 'warning',
  'out-of-stock': 'critical',
  delivered: 'good',
  shipped: 'neutral',
  processing: 'warning',
  cancelled: 'critical',
  succeeded: 'good',
  pending: 'warning',
  failed: 'critical',
  refunded: 'serious',
};

const TONE_CLASSES: Record<Tone, string> = {
  good: 'bg-good/10 text-good-text',
  warning: 'bg-warning/15 text-warning-text',
  serious: 'bg-serious/15 text-serious-text',
  critical: 'bg-critical/10 text-critical-text',
  neutral: 'bg-ink/5 text-ink-secondary',
};

export function StatusBadge({ status }: { status: Status }) {
  const tone = TONES[status];
  const label = status.replace(/-/g, ' ');
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${TONE_CLASSES[tone]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}
