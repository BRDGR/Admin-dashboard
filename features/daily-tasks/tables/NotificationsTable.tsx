"use client";

import { ArrowUpRight, RefreshCw } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { Pagination } from "@/lib/types/common.types";
import type {
  DailyTaskNotification,
  DailyTaskNotificationStatus,
} from "../types/daily-tasks.types";

export function formatNotificationStatus(status: DailyTaskNotificationStatus | string): {
  label: string;
  tone: BadgeTone;
} {
  switch ((status ?? "").toLowerCase()) {
    case "sent":
      return { label: "Sent", tone: "success" };
    case "queued":
      return { label: "Queued", tone: "warning" };
    case "failed":
      return { label: "Failed", tone: "danger" };
    default:
      return { label: status || "Unknown", tone: "neutral" };
  }
}

export interface NotificationsTableProps {
  rows: DailyTaskNotification[];
  isLoading?: boolean;
  retryingId?: string | null;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectNotification: (n: DailyTaskNotification) => void;
  onRetry: (notificationId: string) => void;
}

export function NotificationsTable({
  rows,
  isLoading = false,
  retryingId,
  pagination,
  onPageChange,
  selectedId,
  onSelectNotification,
  onRetry,
}: NotificationsTableProps) {
  const columns: DataTableColumn<DailyTaskNotification>[] = [
    {
      id: "partner",
      header: "Partner",
      render: (n) => (
        <EntityIdentityCell
          name={n.partnerName}
          subtitle={`ID: ${n.partnerId.slice(0, 12)}…`}
        />
      ),
    },
    {
      id: "taskId",
      header: "Task ID",
      render: (n) => (
        <CopyableCode value={n.taskId} truncate maxChars={14} label="Task ID" />
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (n) => {
        const info = formatNotificationStatus(n.status);
        return (
          <StatusBadge tone={info.tone} dot>
            {info.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "error",
      header: "Error",
      render: (n) =>
        n.errorMessage ? (
          <span className="text-xs text-rose-600 dark:text-rose-400 font-mono truncate max-w-[160px] block">
            {n.errorMessage}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      id: "sentAt",
      header: "Sent At",
      render: (n) => (
        <DateTimeCell
          value={n.sentAt}
          includeTime
          fallback="—"
          className="text-xs"
        />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-24",
      render: (n) => {
        if (n.status === "Failed") {
          const isRetrying = retryingId === n.id;
          return (
            <button
              type="button"
              disabled={isRetrying}
              onClick={(e) => {
                e.stopPropagation();
                onRetry(n.id);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRetrying ? "animate-spin" : ""}`} />
              Retry
            </button>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
            Inspect
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(n) => n.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectNotification}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="notifications"
      emptyTitle="No notifications found"
      emptyDescription="No dispatch records matched your current filter."
    />
  );
}
