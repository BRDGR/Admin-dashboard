"use client";

import { ArrowUpRight } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { Pagination } from "@/lib/types/common.types";
import type { PendingChangeItem } from "../types/pending-changes.types";

export function getMethodBadgeTone(method?: string): BadgeTone {
  const m = (method ?? "").toUpperCase();
  if (m === "DELETE") return "danger";
  if (m === "PATCH") return "warning";
  if (m === "POST") return "brand";
  if (m === "PUT") return "purple";
  return "neutral";
}

export function getStatusBadgeInfo(
  item: PendingChangeItem,
  isExpired: boolean
): { label: string; tone: BadgeTone } {
  const s = (item.status ?? "pending").toLowerCase();
  if (s === "approved") return { label: "Approved", tone: "success" };
  if (s === "rejected") return { label: "Rejected", tone: "danger" };
  if (isExpired) return { label: "Expired", tone: "neutral" };
  return { label: "Pending", tone: "warning" };
}

export function formatActorName(actor?: {
  firstName?: string;
  lastName?: string;
  email?: string;
} | null): string {
  if (!actor) return "System Admin";
  const full = `${actor.firstName ?? ""} ${actor.lastName ?? ""}`.trim();
  return full || actor.email || "Admin";
}

export function isChangeExpired(
  item: PendingChangeItem,
  referenceMs: number
): boolean {
  if ((item.status ?? "").toLowerCase() !== "pending" || !item.expiresAt) {
    return false;
  }
  const exp = new Date(item.expiresAt).getTime();
  return !Number.isNaN(exp) && exp < referenceMs;
}

export interface PendingChangesTableProps {
  rows: PendingChangeItem[];
  referenceNowMs: number;
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectChange: (change: PendingChangeItem) => void;
}

export function PendingChangesTable({
  rows,
  referenceNowMs,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectChange,
}: PendingChangesTableProps) {
  const columns: DataTableColumn<PendingChangeItem>[] = [
    {
      id: "operation",
      header: "Operation & Route",
      render: (change) => {
        const method = (change.method ?? "MUTATION").toUpperCase();
        return (
          <div className="flex items-center gap-2.5 min-w-0">
            <StatusBadge tone={getMethodBadgeTone(method)}>
              {method}
            </StatusBadge>
            <span className="font-mono text-xs font-semibold text-foreground truncate max-w-[280px]">
              {change.routeKey || "—"}
            </span>
          </div>
        );
      },
    },
    {
      id: "requester",
      header: "Requested By",
      render: (change) => (
        <EntityIdentityCell
          size="sm"
          name={formatActorName(change.requester)}
          subtitle={change.requester?.email ?? "Internal administrator"}
        />
      ),
    },
    {
      id: "createdAt",
      header: "Submitted",
      render: (change) => (
        <DateTimeCell
          value={change.createdAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "expiresAt",
      header: "Expires",
      render: (change) => {
        const expired = isChangeExpired(change, referenceNowMs);
        return (
          <div className="flex items-center gap-1.5">
            <DateTimeCell
              value={change.expiresAt}
              includeTime
              className={expired ? "text-xs text-muted-foreground line-through" : "text-xs"}
            />
          </div>
        );
      },
    },
    {
      id: "status",
      header: "Status",
      render: (change) => {
        const expired = isChangeExpired(change, referenceNowMs);
        const badge = getStatusBadgeInfo(change, expired);
        return (
          <StatusBadge tone={badge.tone} dot>
            {badge.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-24",
      render: (change) => {
        const actionable =
          (change.status ?? "").toLowerCase() === "pending" &&
          !isChangeExpired(change, referenceNowMs);
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
            {actionable ? "Review" : "Inspect"}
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
      rowKey={(c) => c.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectChange}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="change requests"
      emptyTitle="No pending changes found"
      emptyDescription="No maker-checker requests matched your current status filter or search query."
    />
  );
}
