"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { Button } from "./Button";
import { useUiPreferences } from "@/context/UiPreferencesContext";
import type { Pagination } from "@/lib/types/common.types";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  id: string;
  header: ReactNode;
  align?: "left" | "right" | "center";
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T, index: number) => ReactNode;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string | number;
  isLoading?: boolean;
  skeletonRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRowClick?: (row: T) => void;
  activeRowKey?: string | number | null;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  itemLabel?: string;
  className?: string;
}

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading = false,
  skeletonRows = 6,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria.",
  emptyAction,
  onRowClick,
  activeRowKey,
  pagination,
  onPageChange,
  itemLabel = "records",
  className,
}: DataTableProps<T>) {
  const { tableDensity } = useUiPreferences();
  const isCompact = tableDensity === "compact";

  const cellPy = isCompact ? "py-2" : "py-3.5";

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card shadow-2xs overflow-hidden",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border bg-secondary/40 dark:bg-slate-900/50">
              {columns.map((col) => (
                <th
                  key={col.id}
                  scope="col"
                  className={cn(
                    "px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground whitespace-nowrap select-none",
                    col.align === "right" && "text-right",
                    col.align === "center" && "text-center",
                    col.headerClassName
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-border/70">
            {isLoading ? (
              Array.from({ length: skeletonRows }).map((_, rIdx) => (
                <tr key={`skeleton-${rIdx}`} className="animate-pulse">
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn("px-4", cellPy, col.cellClassName)}
                    >
                      <div className="h-4 w-full max-w-[160px] rounded bg-secondary" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-6 py-14 text-center"
                >
                  <div className="max-w-xs mx-auto flex flex-col items-center">
                    <div className="w-10 h-10 rounded-xl border border-border bg-secondary/50 text-muted-foreground flex items-center justify-center mb-3">
                      <Inbox className="w-4 h-4" />
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {emptyTitle}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      {emptyDescription}
                    </p>
                    {emptyAction && <div className="mt-4">{emptyAction}</div>}
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => {
                const key = rowKey(row, idx);
                const isSelected =
                  activeRowKey !== undefined &&
                  activeRowKey !== null &&
                  key === activeRowKey;

                return (
                  <tr
                    key={key}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      "group/row transition-colors",
                      onRowClick && "cursor-pointer",
                      isSelected
                        ? "bg-[#0364FF]/[0.06] dark:bg-[#0364FF]/[0.14]"
                        : "hover:bg-secondary/45 dark:hover:bg-slate-800/40"
                    )}
                  >
                    {columns.map((col) => (
                      <td
                        key={col.id}
                        className={cn(
                          "px-4 text-xs text-foreground align-middle",
                          cellPy,
                          col.align === "right" && "text-right",
                          col.align === "center" && "text-center",
                          col.cellClassName
                        )}
                      >
                        {col.render(row, idx)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-border/80 bg-secondary/20 text-xs text-muted-foreground">
          <span>
            Page{" "}
            <strong className="font-semibold text-foreground tabular-nums">
              {pagination.currentPage}
            </strong>{" "}
            of{" "}
            <strong className="font-semibold text-foreground tabular-nums">
              {Math.max(1, pagination.totalPages)}
            </strong>{" "}
            ·{" "}
            <span className="tabular-nums">{pagination.totalRecords}</span>{" "}
            {itemLabel}
          </span>

          {onPageChange && pagination.totalPages > 1 && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasPrev}
                leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
                onClick={() =>
                  onPageChange(
                    pagination.prevPage ?? Math.max(1, pagination.currentPage - 1)
                  )
                }
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!pagination.hasNext}
                rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                onClick={() =>
                  onPageChange(
                    pagination.nextPage ?? pagination.currentPage + 1
                  )
                }
              >
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
