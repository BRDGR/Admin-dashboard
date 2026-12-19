"use client";

import { ArrowUpRight, Building2 } from "lucide-react";
import { CopyableCode } from "@ui/CopyableCode";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import type { AdminInviteCodeRecord } from "../types/invite-codes.types";

export type InviteCodeLifecycleState =
  | "active"
  | "exhausted"
  | "expired"
  | "disabled";

export function resolveInviteCodeState(
  record: AdminInviteCodeRecord,
  referenceNowMs: number
): {
  state: InviteCodeLifecycleState;
  label: string;
  tone: BadgeTone;
} {
  if (!record.isActive) {
    return { state: "disabled", label: "Disabled", tone: "danger" };
  }
  if (record.expiresAt) {
    const exp = new Date(record.expiresAt).getTime();
    if (!Number.isNaN(exp) && exp < referenceNowMs) {
      return { state: "expired", label: "Expired", tone: "warning" };
    }
  }
  if (
    record.maxUses !== null &&
    record.maxUses > 0 &&
    record.usedCount >= record.maxUses
  ) {
    return { state: "exhausted", label: "Exhausted", tone: "neutral" };
  }
  return { state: "active", label: "Active", tone: "success" };
}

export interface InviteCodesTableProps {
  rows: AdminInviteCodeRecord[];
  referenceNowMs: number;
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectCode: (record: AdminInviteCodeRecord) => void;
}

export function InviteCodesTable({
  rows,
  referenceNowMs,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectCode,
}: InviteCodesTableProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const columns: DataTableColumn<AdminInviteCodeRecord>[] = [
    {
      id: "code",
      header: "Invite Code",
      render: (rec) => (
        <span onClick={(e) => e.stopPropagation()}>
          <CopyableCode value={rec.code} label="Invite code" />
        </span>
      ),
    },
    {
      id: "organization",
      header: "Client Organization",
      render: (rec) => {
        const orgName = rec.organization?.name || `Org ${rec.orgId.slice(0, 8)}…`;
        return (
          <div className="space-y-0.5 min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (rec.orgId) openOrganizationProfile(rec.orgId);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{orgName}</span>
            </button>
            {rec.organization?.companyType && (
              <p className="text-[11px] text-muted-foreground truncate">
                {rec.organization.companyType}
              </p>
            )}
          </div>
        );
      },
    },
    {
      id: "usage",
      header: "Redemptions",
      render: (rec) => {
        const hasCap = rec.maxUses !== null && rec.maxUses > 0;
        const pct = hasCap
          ? Math.min(100, Math.round((rec.usedCount / (rec.maxUses ?? 1)) * 100))
          : 0;

        return (
          <div className="space-y-1.5 min-w-[110px]">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-semibold text-foreground">
                {rec.usedCount}
                <span className="text-muted-foreground font-normal">
                  {" "}
                  / {hasCap ? rec.maxUses : "∞"}
                </span>
              </span>
            </div>
            {hasCap && (
              <div className="h-1.5 w-24 rounded-full bg-secondary overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className="h-full rounded-full bg-[#0364FF]"
                />
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "createdAt",
      header: "Created",
      render: (rec) => (
        <DateTimeCell value={rec.createdAt} className="text-xs" />
      ),
    },
    {
      id: "expiresAt",
      header: "Expires",
      render: (rec) => (
        <DateTimeCell
          value={rec.expiresAt}
          includeTime
          fallback="Never"
          className="text-xs"
        />
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (rec) => {
        const info = resolveInviteCodeState(rec, referenceNowMs);
        return (
          <StatusBadge tone={info.tone} dot>
            {info.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-28",
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          Redemptions
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectCode}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="invite codes"
      emptyTitle="No invite codes found"
      emptyDescription="No organization invite codes matched your current filter or search."
    />
  );
}
