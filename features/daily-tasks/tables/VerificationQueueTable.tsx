"use client";

import { ArrowUpRight, ExternalLink } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { Pagination } from "@/lib/types/common.types";
import type {
  DailyTaskSubmissionStatus,
  DailyTaskVerificationItem,
} from "../types/daily-tasks.types";

export function formatVerificationStatus(status: DailyTaskSubmissionStatus | string): {
  label: string;
  tone: BadgeTone;
} {
  switch ((status ?? "").toLowerCase()) {
    case "verified":
      return { label: "Verified", tone: "success" };
    case "submitted":
      return { label: "Submitted", tone: "brand" };
    case "under verification":
      return { label: "Under Verification", tone: "warning" };
    case "changes required":
      return { label: "Changes Required", tone: "warning" };
    case "failed verification":
      return { label: "Failed Verification", tone: "danger" };
    case "evidence requested":
      return { label: "Evidence Requested", tone: "purple" };
    case "pending":
      return { label: "Pending", tone: "neutral" };
    default:
      return { label: status || "Unknown", tone: "neutral" };
  }
}

export interface VerificationQueueTableProps {
  rows: DailyTaskVerificationItem[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectItem: (item: DailyTaskVerificationItem) => void;
}

export function VerificationQueueTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectItem,
}: VerificationQueueTableProps) {
  const columns: DataTableColumn<DailyTaskVerificationItem>[] = [
    {
      id: "partner",
      header: "Partner / Task",
      render: (item) => (
        <EntityIdentityCell
          name={item.submission.partnerName}
          subtitle={`${item.task.title} · ${item.task.platform}`}
        />
      ),
    },
    {
      id: "attempt",
      header: "Attempt",
      align: "center",
      render: (item) => (
        <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
          #{item.submission.attemptNumber}
        </span>
      ),
    },
    {
      id: "postUrl",
      header: "Post URL",
      render: (item) =>
        item.submission.postUrl ? (
          <a
            href={item.submission.postUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
          >
            View Post
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      id: "status",
      header: "Status",
      render: (item) => {
        const info = formatVerificationStatus(item.submission.status);
        return (
          <StatusBadge tone={info.tone} dot>
            {info.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "submittedAt",
      header: "Submitted",
      render: (item) => (
        <DateTimeCell
          value={item.submission.submittedAt}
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
      cellClassName: "w-20",
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          Review
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(item) => item.submission.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectItem}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="submissions"
      emptyTitle="No submissions found"
      emptyDescription="No submissions matched your current status filter."
    />
  );
}
