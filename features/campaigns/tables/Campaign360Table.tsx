"use client";

import Link from "next/link";
import { ArrowUpRight, Building2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import { safeFormatDate } from "@/lib/utils";
import { formatCampaignStatus } from "../components/campaign-status";
import type { Campaign360CampaignItem } from "../types/campaigns.types";

export interface Campaign360TableProps {
  rows: Campaign360CampaignItem[];
  isLoading?: boolean;
  pagination?: Pagination;
  onSelectCampaign: (item: Campaign360CampaignItem) => void;
}

export function Campaign360Table({
  rows,
  isLoading = false,
  pagination,
  onSelectCampaign,
}: Campaign360TableProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const columns: DataTableColumn<Campaign360CampaignItem>[] = [
    {
      id: "campaign",
      header: "Campaign",
      render: (c) => (
        <div className="min-w-0">
          <Link
            href={`/campaigns/${encodeURIComponent(c.id)}`}
            onClick={(e) => e.stopPropagation()}
            className="text-[13px] font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate block max-w-[230px]"
          >
            {c.name}
          </Link>
          <p className="text-xs text-muted-foreground truncate">
            {c.category || "Campaign"}
          </p>
        </div>
      ),
    },
    {
      id: "organization",
      header: "Organization",
      render: (c) =>
        c.organization?.id ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openOrganizationProfile(c.organization!.id);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate max-w-[180px] cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{c.organization.name}</span>
          </button>
        ) : (
          <span className="text-xs text-muted-foreground">
            {c.organization?.name || "—"}
          </span>
        ),
    },
    {
      id: "flight",
      header: "Flight Window",
      render: (c) => {
        const start = safeFormatDate(c.startDate, "MMM d", "");
        const end = safeFormatDate(c.endDate, "MMM d, yyyy", "");
        return (
          <span className="text-xs text-foreground tabular-nums whitespace-nowrap">
            {start || end ? `${start || "TBD"} – ${end || "TBD"}` : "—"}
          </span>
        );
      },
    },
    {
      id: "partners",
      header: "Active Partners",
      render: (c) => (
        <span className="text-xs font-semibold text-foreground tabular-nums">
          {c.activePartners ?? 0}
          <span className="text-muted-foreground font-normal">
            {" "}
            / {c.partnersAssigned ?? 0} assigned
          </span>
        </span>
      ),
    },
    {
      id: "traffic",
      header: "Traffic Attainment",
      render: (c) => {
        const total = c.totalTraffic ?? 0;
        const target = c.targetTraffic ?? 0;
        const pct = Math.min(
          100,
          Math.max(
            0,
            Math.round(
              c.achievementPct ?? (target > 0 ? (total / target) * 100 : 0)
            )
          )
        );
        return (
          <div className="space-y-1 min-w-[140px]">
            <div className="flex items-center justify-between text-xs tabular-nums">
              <span className="font-semibold text-foreground">
                {total.toLocaleString()}
                <span className="text-muted-foreground font-normal">
                  {" "}
                  / {target > 0 ? target.toLocaleString() : "∞"}
                </span>
              </span>
              <span className="text-[11px] font-bold text-[#0364FF] dark:text-[#6FA6FF]">
                {pct}%
              </span>
            </div>
            <div className="h-1.5 w-36 rounded-full bg-secondary overflow-hidden">
              <div
                style={{ width: `${pct}%` }}
                className="h-full rounded-full bg-[#0364FF]"
              />
            </div>
          </div>
        );
      },
    },
    {
      id: "position",
      header: "Rank",
      render: (c) =>
        c.actualPosition !== undefined || c.targetPosition !== undefined ? (
          <span className="text-xs font-medium text-foreground tabular-nums">
            #{c.actualPosition ?? "—"}
            <span className="text-muted-foreground">
              {" "}
              (target #{c.targetPosition ?? "—"})
            </span>
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      id: "status",
      header: "Stage",
      render: (c) => {
        const badge = formatCampaignStatus(c.status);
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
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          Open
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(c) => c.id}
      isLoading={isLoading}
      onRowClick={onSelectCampaign}
      pagination={pagination}
      itemLabel="campaigns"
      emptyTitle="No campaign telemetry records"
      emptyDescription="No campaigns matched the selected period or stage filters."
    />
  );
}
