"use client";

import { ArrowUpRight, Building2, CheckCircle2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import { safeFormatDate } from "@/lib/utils";
import type { ByopRelationship } from "../types/byop.types";

export function getByopPartnerName(rel: ByopRelationship): string {
  const p = rel.partner;
  const full = `${p?.firstName ?? ""} ${p?.lastName ?? ""}`.trim();
  return full || p?.email || "Partner";
}

export function isByopRelationshipActive(rel: ByopRelationship): boolean {
  if (typeof rel.status === "string" && rel.status.trim() !== "") {
    return rel.status.toLowerCase() === "active";
  }
  return Boolean(rel.partner?.isActive);
}

export interface ByopRelationshipsTableProps {
  rows: ByopRelationship[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectRelationship: (rel: ByopRelationship) => void;
}

export function ByopRelationshipsTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectRelationship,
}: ByopRelationshipsTableProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const columns: DataTableColumn<ByopRelationship>[] = [
    {
      id: "partner",
      header: "BYOP Partner",
      render: (rel) => (
        <EntityIdentityCell
          name={getByopPartnerName(rel)}
          subtitle={rel.partner?.email || "—"}
          avatarUrl={rel.partner?.avatarUrl ?? rel.partner?.imageUrl}
        />
      ),
    },
    {
      id: "organization",
      header: "Client Organization",
      render: (rel) => {
        const orgId = rel.clientOrganization?.id ?? rel.clientOrgId ?? "";
        const orgName =
          rel.clientOrganization?.name ||
          (orgId ? `Org ${orgId.slice(0, 8)}…` : "—");

        if (!orgId) {
          return <span className="text-xs text-muted-foreground">{orgName}</span>;
        }

        return (
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openOrganizationProfile(orgId);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">{orgName}</span>
            </button>
          </div>
        );
      },
    },
    {
      id: "standing",
      header: "Partner Standing",
      render: (rel) => {
        const active = isByopRelationshipActive(rel);
        return (
          <div className="flex items-center gap-2">
            <StatusBadge tone={active ? "success" : "neutral"} dot>
              {active ? "Active" : "Inactive"}
            </StatusBadge>
            {rel.partner?.emailVerifiedAt && (
              <Tooltip
                content={`Email verified ${safeFormatDate(
                  rel.partner.emailVerifiedAt,
                  "MMM d, yyyy"
                )}`}
                side="top"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      id: "createdAt",
      header: "Linked Since",
      render: (rel) => (
        <DateTimeCell
          value={rel.createdAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "updatedAt",
      header: "Last Updated",
      render: (rel) => (
        <DateTimeCell value={rel.updatedAt} className="text-xs" />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-24",
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          Inspect
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.relationshipId}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectRelationship}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="BYOP relationships"
      emptyTitle="No BYOP relationships found"
      emptyDescription="No client-brought partner relationships matched your current search or organization filter."
    />
  );
}
