"use client";

import { useState } from "react";
import { ArrowUpRight, FolderOpen, Layers } from "lucide-react";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge } from "@ui/StatusBadge";
import { useCampaignMaterials } from "../hooks/use-campaign-materials";
import { MaterialShareDrawer } from "../drawers/MaterialShareDrawer";
import type { CampaignMaterialShare } from "../types/campaigns.types";

export interface CampaignMaterialsTabProps {
  campaignId: string;
}

export function CampaignMaterialsTab({
  campaignId,
}: CampaignMaterialsTabProps) {
  const { data, isLoading } = useCampaignMaterials(campaignId);
  const [selectedShare, setSelectedShare] =
    useState<CampaignMaterialShare | null>(null);

  const shares = data?.shares ?? [];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-secondary" />
        ))}
      </div>
    );
  }

  if (shares.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
        <div className="w-10 h-10 rounded-xl border border-border bg-secondary/50 text-muted-foreground flex items-center justify-center mx-auto mb-3">
          <FolderOpen className="w-4 h-4" />
        </div>
        <p className="text-sm font-semibold text-foreground">
          No promotional materials uploaded yet
        </p>
        <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto leading-relaxed">
          When the client shares creative bundles, videos, or compliance briefs
          for this campaign, they will appear here for inspection.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {shares.map((share, idx) => {
          const assets = share.normalizedAssets ?? [];
          const sharer = share.sharedBy
            ? `${share.sharedBy.firstName ?? ""} ${share.sharedBy.lastName ?? ""}`.trim() ||
              share.sharedBy.email
            : "Client Team";

          return (
            <button
              key={share.id || idx}
              type="button"
              onClick={() => setSelectedShare(share)}
              className="group text-left rounded-2xl border border-border bg-card hover:border-[#0364FF]/40 p-5 shadow-2xs transition-all space-y-3 cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl border border-border bg-[#0364FF]/10 text-[#0364FF] dark:text-[#6FA6FF] flex items-center justify-center shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground group-hover:text-[#0364FF] dark:group-hover:text-[#6FA6FF] transition-colors truncate">
                      {share.title || `Creative Bundle #${idx + 1}`}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      Shared by {sharer}
                    </p>
                  </div>
                </div>

                <StatusBadge tone="brand">
                  {assets.length} file{assets.length === 1 ? "" : "s"}
                </StatusBadge>
              </div>

              {(share.description || share.notes) && (
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {share.description || share.notes}
                </p>
              )}

              <div className="flex items-center justify-between pt-3 border-t border-border/70 text-xs">
                <DateTimeCell
                  value={share.createdAt}
                  includeTime
                  className="text-muted-foreground"
                />

                <span className="inline-flex items-center gap-1 font-semibold text-[#0364FF] dark:text-[#6FA6FF]">
                  Inspect Bundle
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <MaterialShareDrawer
        campaignId={campaignId}
        summaryShare={selectedShare}
        onClose={() => setSelectedShare(null)}
      />
    </>
  );
}
