"use client";

import { ArrowUpRight, BellRing, FileCheck2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import type { Pagination } from "@/lib/types/common.types";
import { formatKycStatus } from "./OrgKycTable";
import type { PartnerKycRecord } from "../types/partner-kyc.types";

export function getPartnerKycFullName(record: PartnerKycRecord): string {
  const u = record.partnerUser;
  const full = `${u?.firstName ?? ""} ${u?.lastName ?? ""}`.trim();
  return full || u?.email || "Partner Applicant";
}

export interface PartnerKycTableProps {
  rows: PartnerKycRecord[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  remindingUserId?: string | null;
  onSelectRecord: (record: PartnerKycRecord) => void;
  onSendReminder: (record: PartnerKycRecord) => void;
}

export function PartnerKycTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  remindingUserId,
  onSelectRecord,
  onSendReminder,
}: PartnerKycTableProps) {
  const columns: DataTableColumn<PartnerKycRecord>[] = [
    {
      id: "partner",
      header: "Partner Applicant",
      render: (record) => (
        <EntityIdentityCell
          name={getPartnerKycFullName(record)}
          subtitle={record.partnerUser?.email || "—"}
        />
      ),
    },
    {
      id: "provider",
      header: "Provider & Ref",
      render: (record) => (
        <div className="space-y-0.5 min-w-0">
          <p className="text-xs font-semibold text-foreground">
            {record.provider || "SumSub"}
          </p>
          <p className="font-mono text-[11px] text-muted-foreground truncate max-w-[160px]">
            {record.providerReferenceId || "—"}
          </p>
        </div>
      ),
    },
    {
      id: "documents",
      header: "Identity Files",
      render: (record) => {
        const docs = record.normalizedDocuments ?? [];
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
      render: (record) => (
        <DateTimeCell
          value={record.submittedAt || record.createdAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "decidedAt",
      header: "Decided",
      render: (record) => (
        <DateTimeCell
          value={record.decidedAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (record) => {
        const info = formatKycStatus(record.status, record.decisionNotes);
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
      render: (record) => {
        const info = formatKycStatus(record.status, record.decisionNotes);
        const canRemind = info.bucket !== "verified";
        const isReminding = remindingUserId === record.partnerUser?.id;

        return (
          <div className="inline-flex items-center justify-end gap-2">
            {canRemind && record.partnerUser?.id && (
              <Tooltip content="Send KYC reminder" side="top">
                <button
                  type="button"
                  disabled={isReminding}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSendReminder(record);
                  }}
                  aria-label="Send KYC reminder to partner"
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
      rowKey={(r) => r.kycRecordId}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectRecord}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="partner KYC records"
      emptyTitle="No partner KYC records"
      emptyDescription="No partner identity verification records matched your current filter or search."
    />
  );
}
