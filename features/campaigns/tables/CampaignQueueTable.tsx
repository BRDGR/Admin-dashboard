"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, Megaphone } from "lucide-react";
import { CurrencyCell } from "@ui/CurrencyCell";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import { safeFormatDate } from "@/lib/utils";
import {
  formatCampaignStatus,
  isCampaignReviewable,
  resolveCampaignOrg,
} from "../components/campaign-status";
import type { AdminCampaignQueueItem } from "../types/campaigns.types";

export interface CampaignQueueTableProps {
  rows: AdminCampaignQueueItem[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectCampaign: (campaign: AdminCampaignQueueItem) => void;
}

export function CampaignQueueTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectCampaign,
}: CampaignQueueTableProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const columns: DataTableColumn<AdminCampaignQueueItem>[] = [
    {
      id: "campaign",
      header: "Campaign",
      render: (c) => (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl border border-border bg-[#0364FF]/[0.08] dark:bg-[#0364FF]/[0.16] text-[#0364FF] dark:text-[#6FA6FF] flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <Link
              href={`/campaigns/${encodeURIComponent(c.id)}`}
              onClick={(e) => e.stopPropagation()}
              className="text-[13px] font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate block max-w-[240px]"
            >
              {c.name || "Untitled Campaign"}
            </Link>
            <p className="text-xs text-muted-foreground truncate">
              {c.category || c.partnershipModel || "Performance Campaign"}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "organization",
      header: "Client Organization",
      render: (c) => {
        const org = resolveCampaignOrg(c);
        if (!org.id) {
          return (
            <span className="text-xs text-muted-foreground">{org.name}</span>
          );
        }
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openOrganizationProfile(org.id);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate max-w-[200px] cursor-pointer"
          >
            <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="truncate">{org.name}</span>
          </button>
        );
      },
    },
    {
      id: "budget",
      header: "Budget",
      render: (c) => (
        <CurrencyCell
          amount={c.normalizedBudget}
          currency={c.normalizedCurrency}
          className="text-xs"
        />
      ),
    },
    {
      id: "flight",
      header: "Flight Window",
      render: (c) => {
        const start = safeFormatDate(c.startDate, "MMM d", "");
        const end = safeFormatDate(c.endDate, "MMM d, yyyy", "");
        if (!start && !end) {
          return (
            <DateTimeCell
              value={c.submittedAt || c.createdAt}
              className="text-xs"
            />
          );
        }
        return (
          <div className="space-y-0.5 text-xs">
            <p className="font-medium text-foreground tabular-nums whitespace-nowrap">
              {start || "TBD"} – {end || "TBD"}
            </p>
            {(c.submittedAt || c.createdAt) && (
              <div className="text-[11px] text-muted-foreground">
                Submitted <DateTimeCell value={c.submittedAt || c.createdAt} />
              </div>
            )}
          </div>
        );
      },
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
      cellClassName: "w-36",
      render: (c) => {
        const reviewable = isCampaignReviewable(c.status);
        return (
          <div className="inline-flex items-center justify-end gap-3">
            <span className="text-xs font-semibold text-muted-foreground group-hover/row:text-foreground opacity-0 group-hover/row:opacity-100 transition-opacity">
              {reviewable ? "Quick Review" : "Inspect"}
            </span>
            <Link
              href={`/campaigns/${encodeURIComponent(c.id)}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity hover:underline"
            >
              Dossier
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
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
      onRowClick={onSelectCampaign}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="campaigns"
      emptyTitle="No campaigns found"
      emptyDescription="No campaign submissions matched your current stage tab or search query."
    />
  );
}
