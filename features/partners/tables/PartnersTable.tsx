"use client";

import {
  ArrowUpRight,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import {
  formatPartnerCapacity,
  getPartnerAvatar,
  getPartnerChannel,
  getPartnerFullName,
  getPartnerUserId,
  type PartnerScopeTab,
} from "../components/partner-display";
import type { PartnerRecord } from "../types/partners.types";

export interface PartnersTableProps {
  rows: PartnerRecord[];
  scope: PartnerScopeTab;
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectPartner: (partner: PartnerRecord) => void;
  onVetRequest: (partner: PartnerRecord) => void;
}

export function PartnersTable({
  rows,
  scope,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectPartner,
  onVetRequest,
}: PartnersTableProps) {
  const { openPartnerProfile } = useEntityProfile();

  const columns: DataTableColumn<PartnerRecord>[] = [
    {
      id: "partner",
      header: "Partner",
      render: (record) => {
        const location = record.partnerProfile?.location?.trim();
        return (
          <div className="space-y-1 min-w-0">
            <EntityIdentityCell
              name={getPartnerFullName(record)}
              subtitle={
                record.user?.email ||
                record.partnerProfile?.contactEmail ||
                "—"
              }
              avatarUrl={getPartnerAvatar(record)}
            />
            {location && (
              <div className="inline-flex items-center gap-1 pl-10 text-[11px] text-muted-foreground">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate max-w-44">{location}</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "channel",
      header: "Origin & Readiness",
      render: (record) => {
        const channel = getPartnerChannel(record);
        const matchReady =
          scope === "unmatched" || Boolean(record.partnerProfile?.isVetted);

        return (
          <div className="flex flex-col items-start gap-1">
            <StatusBadge tone={channel.tone}>{channel.label}</StatusBadge>
            {matchReady && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-3 h-3" />
                Match Ready
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "focus",
      header: "Focus & Capacity",
      render: (record) => {
        const industries = record.partnerProfile?.industries ?? [];
        const shown = industries.slice(0, 2);
        const overflow = industries.length - shown.length;
        const capacity = formatPartnerCapacity(record.partnerProfile?.capacity);
        const years = record.partnerProfile?.yearsExperience ?? 0;

        return (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {shown.length > 0 ? (
                shown.map((ind) => (
                  <span
                    key={ind}
                    className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-secondary text-foreground border border-border"
                  >
                    {ind}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-muted-foreground">
                  No industries listed
                </span>
              )}
              {overflow > 0 && (
                <Tooltip content={industries.slice(2).join(", ")} side="top">
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-secondary/70 text-muted-foreground border border-border">
                    +{overflow}
                  </span>
                </Tooltip>
              )}
            </div>
            <div className="text-[11px] text-muted-foreground">
              {capacity}
              {years > 0 ? ` · ${years} yr${years === 1 ? "" : "s"} exp` : ""}
            </div>
          </div>
        );
      },
    },
    {
      id: "vetting",
      header: "Vetting",
      render: (record) => {
        const vetted = Boolean(record.partnerProfile?.isVetted);
        return (
          <StatusBadge tone={vetted ? "success" : "warning"} dot>
            {vetted ? "Vetted" : "Pending Vetting"}
          </StatusBadge>
        );
      },
    },
    {
      id: "status",
      header: "Account",
      render: (record) => {
        const active = Boolean(record.user?.isActive);
        return (
          <StatusBadge tone={active ? "success" : "danger"} dot>
            {active ? "Active" : "Inactive"}
          </StatusBadge>
        );
      },
    },
    {
      id: "joined",
      header: "Joined",
      render: (record) => (
        <DateTimeCell
          value={record.user?.createdAt || record.partnerProfile?.createdAt}
          className="text-xs"
        />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-44",
      render: (record) => {
        const userId = getPartnerUserId(record);
        return (
          <div
            className="inline-flex items-center justify-end gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {userId && (
              <Tooltip content="Open Partner 360° Profile" side="top">
                <button
                  type="button"
                  onClick={() => openPartnerProfile(userId)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3 h-3 text-[#0364FF] dark:text-[#6FA6FF]" />
                  360°
                </button>
              </Tooltip>
            )}

            <Tooltip content="Review partner vetting" side="top">
              <button
                type="button"
                onClick={() => onVetRequest(record)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                Vet
              </button>
            </Tooltip>

            <button
              type="button"
              onClick={() => onSelectPartner(record)}
              className="inline-flex items-center gap-0.5 px-1.5 py-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-80 group-hover/row:opacity-100 transition-opacity cursor-pointer"
            >
              Inspect
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => getPartnerUserId(r) || r.partnerProfile?.id || r.user?.email}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectPartner}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="partners"
      emptyTitle="No matching partners"
      emptyDescription="No partner profiles matched your active scope, search, or filters."
    />
  );
}
