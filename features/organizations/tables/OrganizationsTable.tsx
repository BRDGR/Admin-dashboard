"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe2,
  Landmark,
  SlidersHorizontal,
  TrendingUp,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import {
  formatOrganizationCategory,
  getOrganizationOwnerName,
} from "../components/org-display";
import type { OrganizationRecord } from "../types/organizations.types";

export interface OrganizationsTableProps {
  rows: OrganizationRecord[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectOrganization: (record: OrganizationRecord) => void;
  onEditStatus: (record: OrganizationRecord) => void;
}

export function OrganizationsTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectOrganization,
  onEditStatus,
}: OrganizationsTableProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const columns: DataTableColumn<OrganizationRecord>[] = [
    {
      id: "organization",
      header: "Organization",
      render: ({ organization }) => {
        const { bucket } = formatOrganizationCategory(organization.companyType);
        return (
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                bucket === "broker"
                  ? "bg-blue-500/10 text-[#0364FF] dark:text-[#6FA6FF] border-blue-500/20"
                  : bucket === "prop_firm"
                    ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                    : "bg-secondary text-muted-foreground border-border"
              }`}
            >
              {bucket === "broker" ? (
                <Landmark className="w-4 h-4" />
              ) : bucket === "prop_firm" ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <Building2 className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-foreground truncate max-w-52">
                {organization.name}
              </p>
              <p className="text-[11px] text-muted-foreground truncate max-w-52">
                {organization.email || organization.legalEntityName || "—"}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: "category",
      header: "Category & Regulator",
      render: ({ organization }) => {
        const category = formatOrganizationCategory(organization.companyType);
        const regulator = organization.regulatoryInfo?.regulator;

        return (
          <div className="space-y-1">
            <StatusBadge tone={category.tone}>{category.label}</StatusBadge>
            {regulator && (
              <div className="text-[11px] text-muted-foreground">
                Reg: {regulator}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "jurisdiction",
      header: "Jurisdiction",
      render: ({ organization }) => {
        const regions = organization.operatingRegions ?? [];
        if (!organization.country && regions.length === 0) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <div className="space-y-0.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
              <Globe2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              {organization.country || "Global"}
            </span>
            {regions.length > 0 && (
              <div className="text-[11px] text-muted-foreground pl-5">
                {regions.length} region{regions.length === 1 ? "" : "s"}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "status",
      header: "Status",
      render: (record) => {
        const active = Boolean(record.organization.isActive);
        return (
          <Tooltip content="Click to update active / KYC status" side="top">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditStatus(record);
              }}
              className="cursor-pointer hover:opacity-85 transition-opacity"
            >
              <StatusBadge tone={active ? "success" : "danger"} dot>
                {active ? "Active" : "Suspended"}
              </StatusBadge>
            </button>
          </Tooltip>
        );
      },
    },
    {
      id: "verified",
      header: "Verification",
      render: (record) => {
        const verified = Boolean(record.organization.isVerified);
        return (
          <Tooltip content="Click to toggle KYC verification" side="top">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditStatus(record);
              }}
              className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:underline ${
                verified
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-amber-600 dark:text-amber-400"
              }`}
            >
              {verified ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Clock className="w-3.5 h-3.5 shrink-0" />
              )}
              {verified ? "Verified" : "Unverified"}
            </button>
          </Tooltip>
        );
      },
    },
    {
      id: "owner",
      header: "Signatory Owner",
      render: ({ owner }) => {
        const name = getOrganizationOwnerName(owner);
        return (
          <div className="min-w-0">
            {owner?.id ? (
              <Link
                href={`/clients?inspect=${encodeURIComponent(owner.id)}`}
                onClick={(e) => e.stopPropagation()}
                className="text-xs font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] truncate block max-w-44 transition-colors"
              >
                {name}
              </Link>
            ) : (
              <p className="text-xs font-semibold text-foreground truncate max-w-44">
                {name}
              </p>
            )}
            <p className="text-[11px] text-muted-foreground truncate max-w-44">
              {owner?.email || "—"}
            </p>
          </div>
        );
      },
    },
    {
      id: "created",
      header: "Created",
      render: ({ organization }) => (
        <DateTimeCell value={organization.createdAt} className="text-xs" />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-44",
      render: (record) => (
        <div
          className="inline-flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <Tooltip content="Open Organization 360° Profile" side="top">
            <button
              type="button"
              onClick={() => openOrganizationProfile(record.organization.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
            >
              <Building2 className="w-3 h-3 text-[#0364FF] dark:text-[#6FA6FF]" />
              360°
            </button>
          </Tooltip>

          <Tooltip content="Update organization status" side="top">
            <button
              type="button"
              onClick={() => onEditStatus(record)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="w-3 h-3 text-muted-foreground" />
              Status
            </button>
          </Tooltip>

          <button
            type="button"
            onClick={() => onSelectOrganization(record)}
            className="inline-flex items-center gap-0.5 px-1.5 py-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-80 group-hover/row:opacity-100 transition-opacity cursor-pointer"
          >
            Inspect
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.organization.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectOrganization}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="organizations"
      emptyTitle="No matching organizations"
      emptyDescription="No corporate entities matched your active category, search, or filters."
    />
  );
}
