import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  Tooltip,
  type ScriptableScaleContext,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip);
ChartJS.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Mirrors the CSS theme tokens in index.css (canvas can't read Tailwind classes).
const COLORS = {
  accent: '#3987e5',
  accentDim: 'rgba(57, 135, 229, 0.25)',
  ink: '#ffffff',
  tooltipBg: '#0d0d0d',
  muted: '#898781',
  hairline: '#2c2c2a',
  baseline: '#383835',
};

export interface BarDatum {
  label: string;
  value: number;
}

interface BarChartProps {
  title: string;
  hint?: string;
  data: BarDatum[];
  loading: boolean;
  formatValue: (value: number) => string;
  /** When set, bars whose label doesn't match are dimmed. */
  highlightLabel?: string | null;
}

export function BarChart({
  title,
  hint,
  data,
  loading,
  formatValue,
  highlightLabel,
}: BarChartProps) {
  const tickColor = (ctx: ScriptableScaleContext) =>
    highlightLabel != null && ctx.tick?.label === highlightLabel ? COLORS.ink : COLORS.muted;

  return (
    <div className="rounded-xl border border-hairline bg-surface p-5">
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="mt-0.5 text-xs text-ink-muted">{hint}</p>}
      {loading ? (
        <div className="mt-4 h-48 animate-pulse rounded bg-ink/5" />
      ) : (
        <div className="mt-4 h-48">
          <Bar
            data={{
              labels: data.map((d) => d.label),
              datasets: [
                {
                  data: data.map((d) => d.value),
                  backgroundColor: data.map((d) =>
                    highlightLabel != null && d.label !== highlightLabel
                      ? COLORS.accentDim
                      : COLORS.accent
                  ),
                  borderRadius: 4,
                  maxBarThickness: 32,
                },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                tooltip: {
                  backgroundColor: COLORS.tooltipBg,
                  borderColor: COLORS.baseline,
                  borderWidth: 1,
                  displayColors: false,
                  padding: 8,
                  callbacks: {
                    label: (item) => formatValue(item.parsed.y ?? 0),
                  },
                },
              },
              scales: {
                x: {
                  grid: { display: false },
                  border: { color: COLORS.baseline },
                  ticks: {
                    color: tickColor,
                    font: { size: 11 },
                  },
                },
                y: {
                  beginAtZero: true,
                  grid: { color: COLORS.hairline },
                  border: { display: false },
                  ticks: {
                    color: COLORS.muted,
                    font: { size: 11 },
                    maxTicksLimit: 5,
                    callback: (value) => formatValue(Number(value)),
                  },
                },
              },
            }}
          />
        </div>
      )}
    </div>
  );
}
