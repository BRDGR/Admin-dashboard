"use client";

import { CheckCircle2, MapPin } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { CampaignMatchPartner } from "../types/campaigns.types";

export interface CampaignMatchesTableProps {
  rows: CampaignMatchPartner[];
  selectedUserIds: Set<string>;
  onTogglePartner: (userId: string) => void;
  isLoading?: boolean;
}

export function CampaignMatchesTable({
  rows,
  selectedUserIds,
  onTogglePartner,
  isLoading = false,
}: CampaignMatchesTableProps) {
  const { openPartnerProfile } = useEntityProfile();

  const columns: DataTableColumn<CampaignMatchPartner>[] = [
    {
      id: "select",
      header: "",
      cellClassName: "w-10",
      render: (p) => (
        <input
          type="checkbox"
          aria-label={`Select ${p.partnerName}`}
          checked={selectedUserIds.has(p.userId)}
          onChange={() => onTogglePartner(p.userId)}
          onClick={(e) => e.stopPropagation()}
          className="rounded border-border accent-[#0364FF] cursor-pointer"
        />
      ),
    },
    {
      id: "partner",
      header: "Candidate Partner",
      render: (p) => (
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openPartnerProfile(p.userId);
            }}
            className="text-left hover:opacity-85 transition-opacity cursor-pointer min-w-0"
          >
            <EntityIdentityCell
              size="sm"
              name={p.partnerName}
              subtitle={p.partnerEmail || p.location}
            />
          </button>
          {p.isVetted && (
            <Tooltip content="Vetted Partner" side="top">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      id: "fit",
      header: "Match Score",
      render: (p) => {
        const b = p.scoreBreakdown;
        const breakdownTip = b
          ? [
              b.audienceReach !== undefined
                ? `Reach: ${b.audienceReach}`
                : null,
              b.geoFit !== undefined ? `Geo: ${b.geoFit}` : null,
              b.verticalFit !== undefined
                ? `Vertical: ${b.verticalFit}`
                : null,
              b.pastPerformance !== undefined
                ? `History: ${b.pastPerformance}`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")
          : undefined;

        const badge = (
          <StatusBadge
            tone={
              p.matchScore >= 80
                ? "success"
                : p.matchScore >= 55
                ? "brand"
                : "neutral"
            }
          >
            {Math.round(p.matchScore)}% Match
          </StatusBadge>
        );

        return breakdownTip ? (
          <Tooltip content={breakdownTip} side="top">
            {badge}
          </Tooltip>
        ) : (
          badge
        );
      },
    },
    {
      id: "niches",
      header: "Niches & Markets",
      render: (p) => (
        <div className="flex flex-wrap gap-1 max-w-[240px]">
          {(p.niches ?? []).slice(0, 2).map((n) => (
            <StatusBadge key={`n-${n}`} tone="purple">
              {n}
            </StatusBadge>
          ))}
          {(p.markets ?? []).slice(0, 2).map((m) => (
            <StatusBadge key={`m-${m}`} tone="neutral">
              {m}
            </StatusBadge>
          ))}
        </div>
      ),
    },
    {
      id: "capacity",
      header: "Capacity & Location",
      render: (p) => (
        <div className="space-y-0.5 text-xs">
          <p className="font-medium text-foreground capitalize">
            {p.capacity ? p.capacity.replace(/_/g, "-") : "Standard"}
          </p>
          {p.location && (
            <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="w-3 h-3" />
              {p.location}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "profile",
      header: "",
      align: "right",
      render: (p) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openPartnerProfile(p.userId);
          }}
          className="text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer"
        >
          Partner Profile →
        </button>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(p) => p.userId || p.partnerId}
      isLoading={isLoading}
      onRowClick={(p) => onTogglePartner(p.userId)}
      itemLabel="matched partners"
      emptyTitle="No partner matches above threshold"
      emptyDescription="Try lowering the minimum match score slider to discover more eligible partners."
    />
  );
}
