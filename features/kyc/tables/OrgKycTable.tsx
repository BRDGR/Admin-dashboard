"use client";

import { ArrowUpRight, BellRing, FileCheck2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import type { Pagination } from "@/lib/types/common.types";
import type { KycRecordWithOrg, KycStatus } from "../types/org-kyc.types";

export type KycStatusBucket = "pending" | "verified" | "failed";

export function formatKycStatus(
  status?: KycStatus | string,
  decisionNotes?: string | null
): {
  label: string;
  tone: BadgeTone;
  bucket: KycStatusBucket;
} {
  const raw = (status ?? "pending").toLowerCase();
  if (raw === "verified" || raw === "approved") {
    return { label: "Verified", tone: "success", bucket: "verified" };
  }
  if (raw === "failed" || raw === "rejected") {
    if (decisionNotes?.startsWith("Action Required:")) {
      return { label: "Action Required", tone: "warning", bucket: "failed" };
    }
    return {
      label: raw === "rejected" ? "Rejected" : "Failed",
      tone: "danger",
      bucket: "failed",
    };
  }
  return { label: "Pending", tone: "warning", bucket: "pending" };
}

export interface OrgKycTableProps {
  rows: KycRecordWithOrg[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  remindingOrgId?: string | null;
  onSelectRecord: (item: KycRecordWithOrg) => void;
  onSendReminder: (orgId: string) => void;
}

export function OrgKycTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  remindingOrgId,
  onSelectRecord,
  onSendReminder,
}: OrgKycTableProps) {
  const columns: DataTableColumn<KycRecordWithOrg>[] = [
    {
      id: "organization",
      header: "Organization",
      render: ({ organization }) => (
        <EntityIdentityCell
          name={organization.name || "Unnamed Organization"}
          subtitle={
            <span className="font-mono text-[11px]">
              {organization.id.slice(0, 14)}…
            </span>
          }
        />
      ),
    },
    {
      id: "provider",
      header: "Provider & Ref",
      render: ({ kycRecord }) => (
        <div className="space-y-0.5 min-w-0">
          <p className="text-xs font-semibold text-foreground">
            {kycRecord.provider || "SumSub"}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground truncate max-w-[160px]">
            {kycRecord.providerReferenceId || "—"}
          </p>
        </div>
      ),
    },
    {
      id: "documents",
      header: "Documents",
      render: ({ kycRecord }) => {
        const docs = kycRecord.normalizedDocuments ?? [];
        if (docs.length === 0) {
          return <span className="text-muted-foreground text-xs">None</span>;
        }
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
            <FileCheck2 className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF] shrink-0" />
            {docs.length === 1
              ? docs[0].documentType
              : `${docs.length} documents`}
          </span>
        );
      },
    },
    {
      id: "submittedAt",
      header: "Submitted",
      render: ({ kycRecord }) => (
        <DateTimeCell
          value={kycRecord.submittedAt || kycRecord.createdAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "decidedAt",
      header: "Decided",
      render: ({ kycRecord }) => (
        <DateTimeCell
          value={kycRecord.decidedAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "status",
      header: "Status",
      render: ({ kycRecord }) => {
        const info = formatKycStatus(
          kycRecord.status,
          kycRecord.decisionNotes
        );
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
      cellClassName: "w-32",
      render: ({ organization, kycRecord }) => {
        const info = formatKycStatus(
          kycRecord.status,
          kycRecord.decisionNotes
        );
        const canRemind = info.bucket !== "verified";
        const isReminding = remindingOrgId === organization.id;

        return (
          <div className="inline-flex items-center justify-end gap-2">
            {canRemind && (
              <Tooltip content="Send KYC reminder" side="top">
                <button
                  type="button"
                  disabled={isReminding}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSendReminder(organization.id);
                  }}
                  aria-label="Send KYC reminder to organization"
                  className="w-7 h-7 rounded-lg border border-border bg-card hover:bg-secondary text-muted-foreground hover:text-foreground flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-all disabled:opacity-40 cursor-pointer"
                >
                  <BellRing className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
            )}

            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
              {info.bucket === "pending" ? "Review" : "Inspect"}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(item) => item.kycRecord.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectRecord}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="organization KYC records"
      emptyTitle="No organization KYC records"
      emptyDescription="No corporate verification records matched your current filter or search."
    />
  );
}
