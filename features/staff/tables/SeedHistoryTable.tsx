"use client";

import { ArrowUpRight, Terminal } from "lucide-react";
import { CopyableCode } from "@ui/CopyableCode";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge } from "@ui/StatusBadge";
import type { Pagination } from "@/lib/types/common.types";
import type { SeedHistoryRecord } from "../types/seed-history.types";

export interface SeedHistoryTableProps {
  rows: SeedHistoryRecord[];
  isLoading?: boolean;
  pagination?: Pagination;
  selectedId?: string | number | null;
  onSelectSeed: (record: SeedHistoryRecord) => void;
}

export function SeedHistoryTable({
  rows,
  isLoading = false,
  pagination,
  selectedId,
  onSelectSeed,
}: SeedHistoryTableProps) {
  const columns: DataTableColumn<SeedHistoryRecord>[] = [
    {
      id: "id",
      header: "Execution ID",
      cellClassName: "w-36",
      render: (seed) => (
        <CopyableCode
          value={String(seed.id)}
          displayValue={`#${seed.id}`}
          label="Execution ID"
        />
      ),
    },
    {
      id: "name",
      header: "Seed Script",
      render: (seed) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-lg border border-border bg-secondary/50 text-muted-foreground flex items-center justify-center shrink-0">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <span className="font-mono text-xs font-semibold text-foreground truncate">
            {seed.name}
          </span>
        </div>
      ),
    },
    {
      id: "version",
      header: "Version",
      cellClassName: "w-28",
      render: (seed) =>
        seed.version !== undefined && seed.version !== null ? (
          <StatusBadge tone="brand">v{seed.version}</StatusBadge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "executedAt",
      header: "Executed At",
      render: (seed) => (
        <DateTimeCell
          value={seed.executedAt}
          includeTime
          className="text-xs font-medium"
        />
      ),
    },
    {
      id: "inspect",
      header: "",
      align: "right",
      cellClassName: "w-24",
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          Details
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(s, idx) => s.id ?? idx}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectSeed}
      pagination={pagination}
      itemLabel="seed executions"
      emptyTitle="No seed executions recorded"
      emptyDescription="No database seed scripts matched your filter or have been logged on this environment yet."
    />
  );
}
