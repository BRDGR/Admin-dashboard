"use client";

import { ArrowUpRight, Monitor } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { Pagination } from "@/lib/types/common.types";
import type { DailyTask, DailyTaskStatus } from "../types/daily-tasks.types";

export function formatTaskStatus(status: DailyTaskStatus | string): {
  label: string;
  tone: BadgeTone;
} {
  switch ((status ?? "").toLowerCase()) {
    case "pending approval":
      return { label: "Pending Approval", tone: "warning" };
    case "approved":
      return { label: "Approved", tone: "brand" };
    case "published":
      return { label: "Published", tone: "success" };
    case "rejected":
      return { label: "Rejected", tone: "danger" };
    case "cancelled":
      return { label: "Cancelled", tone: "neutral" };
    case "draft":
      return { label: "Draft", tone: "neutral" };
    default:
      return { label: status || "Unknown", tone: "neutral" };
  }
}

export interface DailyTasksTableProps {
  rows: DailyTask[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectTask: (task: DailyTask) => void;
}

export function DailyTasksTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectTask,
}: DailyTasksTableProps) {
  const columns: DataTableColumn<DailyTask>[] = [
    {
      id: "task",
      header: "Task / Client",
      render: (task) => (
        <EntityIdentityCell
          name={task.title}
          subtitle={`${task.clientName} · ${task.id}`}
        />
      ),
    },
    {
      id: "platform",
      header: "Platform",
      render: (task) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <Monitor className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
          {task.platform}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (task) => {
        const info = formatTaskStatus(task.status);
        return (
          <StatusBadge tone={info.tone} dot>
            {info.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "version",
      header: "Version",
      align: "center",
      render: (task) => (
        <span className="text-xs font-mono text-foreground tabular-nums">
          v{task.version}
          {task.publishedVersion != null &&
            task.publishedVersion !== task.version && (
              <span className="text-muted-foreground">
                {" "}/ pub v{task.publishedVersion}
              </span>
            )}
        </span>
      ),
    },
    {
      id: "deadline",
      header: "Deadline",
      render: (task) => (
        <div className="space-y-0.5">
          <DateTimeCell
            value={task.deadlineAt ?? task.deadline}
            includeTime
            className="text-xs"
          />
          <p className="text-[11px] text-muted-foreground">{task.timezone}</p>
        </div>
      ),
    },
    {
      id: "createdAt",
      header: "Created",
      render: (task) => (
        <DateTimeCell value={task.createdAt} className="text-xs" />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-24",
      render: (task) => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          {task.status === "Pending Approval" ? "Review" : "Inspect"}
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(t) => t.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectTask}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="daily tasks"
      emptyTitle="No daily tasks found"
      emptyDescription="No tasks matched your current status filter or search."
    />
  );
}
