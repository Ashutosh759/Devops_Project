import React from 'react';

interface Column<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

interface DataDenseTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export function DataDenseTable<T>({
  columns,
  data,
  onRowClick,
  isLoading,
  emptyMessage = 'No data available.'
}: DataDenseTableProps<T>) {
  if (isLoading) {
    return (
      <div className="w-full space-y-2 py-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="h-8 bg-brand-card border border-brand-border animate-pulse w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto border border-brand-border bg-brand-card font-mono text-xs">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-brand-bg border-b border-brand-border">
            {columns.map((col, idx) => (
              <th
                key={idx}
                className={`px-3 py-2 text-[10px] font-bold text-brand-muted uppercase tracking-wider ${col.className || ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-border">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-6 text-center text-brand-muted">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, rowIdx) => (
              <tr
                key={rowIdx}
                onClick={() => onRowClick?.(item)}
                className={`hover:bg-[#202a45]/40 transition-colors duration-100 ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className={`px-3 py-2 text-brand-text truncate max-w-[200px] ${col.className || ''}`}>
                    {col.accessor(item)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
export default DataDenseTable;
