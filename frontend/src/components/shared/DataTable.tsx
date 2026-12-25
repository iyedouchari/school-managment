import React from 'react';
import { EmptyState } from './ui';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  headerClassName?: string;
  cellClassName?: string;
  render: (item: T) => React.ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (item: T) => string;
  emptyMessage?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  minWidthClass?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = 'Aucune donnée disponible.',
  emptyActionLabel,
  onEmptyAction,
  minWidthClass = '',
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left border-collapse ${minWidthClass}`}>
        <thead>
          <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-3 px-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                } ${col.headerClassName ?? ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {data.map((item) => (
            <tr
              key={keyExtractor(item)}
              className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-high/40 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 px-3 ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  } ${col.cellClassName ?? ''}`}
                >
                  {col.render(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length === 0 ? (
        <EmptyState
          message={emptyMessage}
          actionLabel={emptyActionLabel}
          onAction={onEmptyAction}
        />
      ) : null}
    </div>
  );
}
