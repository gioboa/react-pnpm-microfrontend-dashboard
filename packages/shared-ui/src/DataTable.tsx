import type { ReactNode } from 'react';

export interface Column<T> {
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | null;
  rowKey: (row: T) => string;
  loading: boolean;
  onRowClick?: (row: T) => void;
  selectedKey?: string | null;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  onRowClick,
  selectedKey,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-hairline">
            {columns.map((col) => (
              <th
                key={col.header}
                className={`px-4 py-3 text-xs font-medium tracking-wide text-ink-muted uppercase ${
                  col.align === 'right' ? 'text-right' : ''
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: 5 }, (_, i) => (
              <tr key={i} className="border-b border-hairline last:border-b-0">
                {columns.map((col) => (
                  <td key={col.header} className="px-4 py-3.5">
                    <div className="h-3 w-2/3 animate-pulse rounded bg-ink/5" />
                  </td>
                ))}
              </tr>
            ))}
          {rows?.map((row) => {
            const selected = selectedKey != null && rowKey(row) === selectedKey;
            return (
              <tr
                key={rowKey(row)}
                onClick={onRowClick && (() => onRowClick(row))}
                aria-selected={onRowClick ? selected : undefined}
                className={`border-b border-hairline transition-colors last:border-b-0 ${
                  selected ? 'bg-accent/10 hover:bg-accent/10' : 'hover:bg-ink/4'
                } ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map((col) => (
                  <td
                    key={col.header}
                    className={`px-4 py-3 ${col.align === 'right' ? 'text-right tabular-nums' : ''}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
