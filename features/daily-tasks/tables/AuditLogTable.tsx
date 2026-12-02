"use client";

import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { Pagination } from "@/lib/types/common.types";
import type {
  DailyTaskAuditActor,
  DailyTaskAuditEntry,
} from "../types/daily-tasks.types";

function formatActor(actor: DailyTaskAuditActor | string): { label: string; tone: BadgeTone } {
  switch ((actor ?? "").toLowerCase()) {
    case "client":
      return { label: "Client", tone: "brand" };
    case "reviewer":
      return { label: "Reviewer", tone: "purple" };
    case "partner":
      return { label: "Partner", tone: "success" };
    case "system":
      return { label: "System", tone: "neutral" };
    default:
      return { label: actor || "Unknown", tone: "neutral" };
  }
}

export interface AuditLogTableProps {
  rows: DailyTaskAuditEntry[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
}

export function AuditLogTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
}: AuditLogTableProps) {
  const columns: DataTableColumn<DailyTaskAuditEntry>[] = [
    {
      id: "timestamp",
      header: "Timestamp",
      render: (entry) => (
        <DateTimeCell
          value={entry.timestamp || entry.createdAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "actor",
      header: "Actor",
      render: (entry) => {
        const info = formatActor(entry.actor);
        return (
          <div className="space-y-0.5">
            <StatusBadge tone={info.tone}>{info.label}</StatusBadge>
            {entry.actorName && (
              <p className="text-[11px] text-muted-foreground">{entry.actorName}</p>
            )}
          </div>
        );
      },
    },
    {
      id: "action",
      header: "Action",
      render: (entry) => (
        <span className="text-xs font-semibold text-foreground">{entry.action}</span>
      ),
    },
    {
      id: "target",
      header: "Target",
      render: (entry) => (
        <span className="text-xs text-muted-foreground font-mono">{entry.targetObject}</span>
      ),
    },
    {
      id: "taskId",
      header: "Task ID",
      render: (entry) =>
        entry.taskId ? (
          <CopyableCode value={entry.taskId} truncate maxChars={14} label="Task ID" />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      id: "reason",
      header: "Reason",
      render: (entry) =>
        entry.reason ? (
          <span className="text-xs text-foreground truncate max-w-[180px] block">
            {entry.reason}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(entry, idx) => entry.id ?? `${entry.timestamp}-${idx}`}
      isLoading={isLoading}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="audit entries"
      emptyTitle="No audit entries found"
      emptyDescription="No log entries matched your current filter."
    />
  );
}
