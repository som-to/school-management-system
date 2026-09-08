import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: ReactNode;
  render?: (row: T) => ReactNode;
  sortable?: boolean;
  align?: "left" | "right" | "center";
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  onRowClick?: (row: T) => void;
  sort?: { by: string; order: "asc" | "desc" };
  onSortChange?: (key: string) => void;
  emptyState?: ReactNode;
  skeletonRows?: number;
}

const alignMap = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  onRowClick,
  sort,
  onSortChange,
  emptyState,
  skeletonRows = 6,
}: DataTableProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line">
            {columns.map((col) => {
              const isSorted = sort?.by === col.key;
              return (
                <th
                  key={col.key}
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-[11px] font-bold uppercase tracking-label text-muted",
                    alignMap[col.align ?? "left"],
                    col.sortable && "cursor-pointer select-none hover:text-ink",
                    col.headerClassName,
                  )}
                  onClick={col.sortable ? () => onSortChange?.(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {col.header}
                    {col.sortable &&
                      (isSorted ? (
                        sort?.order === "asc" ? (
                          <ArrowUp size={13} className="text-primary" />
                        ) : (
                          <ArrowDown size={13} className="text-primary" />
                        )
                      ) : (
                        <ArrowUpDown size={13} className="text-slate-300" />
                      ))}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: skeletonRows }).map((_, r) => (
              <tr key={r} className="border-b border-line/70">
                {columns.map((col) => (
                  <td key={col.key} className="px-4 py-3.5">
                    <div className="skeleton h-4 w-full max-w-[140px]" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-12">
                {emptyState ?? <p className="text-center text-sm text-muted">No records found.</p>}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  "border-b border-line/70 transition-colors",
                  onRowClick && "cursor-pointer hover:bg-primary-tint",
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      "px-4 py-3.5 text-ink",
                      alignMap[col.align ?? "left"],
                      col.className,
                    )}
                  >
                    {col.render ? col.render(row) : (row as Record<string, ReactNode>)[col.key]}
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
