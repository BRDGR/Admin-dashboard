"use client";

import { ArrowUpRight } from "lucide-react";
import { CopyableCode } from "@ui/CopyableCode";
import { CurrencyCell } from "@ui/CurrencyCell";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { resolveCampaignOrg } from "./campaign-status";
import type { AdminCampaignQueueItem } from "../types/campaigns.types";

export interface CampaignBriefTabProps {
  campaign: AdminCampaignQueueItem;
}

export function CampaignBriefTab({ campaign }: CampaignBriefTabProps) {
  const { openOrganizationProfile } = useEntityProfile();
  const org = resolveCampaignOrg(campaign);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* ─── Commercial Terms & Metadata ─── */}
        <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
          <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Campaign ID</span>
            <CopyableCode
              value={campaign.id}
              truncate
              maxChars={20}
              label="Campaign ID"
            />
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Client Organization</span>
            {org.id ? (
              <button
                type="button"
                onClick={() => openOrganizationProfile(org.id)}
                className="inline-flex items-center gap-1 font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline cursor-pointer"
              >
                {org.name}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span className="font-semibold text-foreground">{org.name}</span>
            )}
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Allocated Budget</span>
            <CurrencyCell
              amount={campaign.normalizedBudget}
              currency={campaign.normalizedCurrency}
              className="text-xs"
            />
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Category</span>
            <span className="font-semibold text-foreground">
              {campaign.category || "—"}
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Partnership Model</span>
            <span className="font-semibold text-foreground capitalize">
              {campaign.partnershipModel
                ? campaign.partnershipModel.replace(/_/g, " ")
                : "—"}
            </span>
          </div>

          <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
            <span className="text-muted-foreground">Ideal Partner Type</span>
            <span className="font-semibold text-foreground">
              {campaign.idealPartnerType || "—"}
            </span>
          </div>
        </div>

        {/* ─── Flight Window, Targeting & Audit Dates ─── */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <span className="text-muted-foreground">Flight Start</span>
              <DateTimeCell
                value={campaign.startDate}
                fallback="TBD"
                className="font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <span className="text-muted-foreground">Flight End</span>
              <DateTimeCell
                value={campaign.endDate}
                fallback="TBD"
                className="font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <span className="text-muted-foreground">Review Stage</span>
              <span className="font-semibold text-foreground capitalize">
                {campaign.reviewStage
                  ? campaign.reviewStage.replace(/_/g, " ")
                  : campaign.status.replace(/_/g, " ")}
              </span>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <span className="text-muted-foreground">Submitted At</span>
              <DateTimeCell
                value={campaign.submittedAt || campaign.createdAt}
                includeTime
                className="font-medium"
              />
            </div>

            {campaign.updatedAt && (
              <div className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                <span className="text-muted-foreground">Last Updated</span>
                <DateTimeCell
                  value={campaign.updatedAt}
                  includeTime
                  className="font-medium"
                />
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Target Regions & Niches
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {(campaign.targetRegions ?? []).map((r) => (
                <StatusBadge key={`r-${r}`} tone="brand">
                  {r}
                </StatusBadge>
              ))}
              {(campaign.targetNiches ?? []).map((n) => (
                <StatusBadge key={`n-${n}`} tone="purple">
                  {n}
                </StatusBadge>
              ))}
              {(campaign.targetRegions?.length ?? 0) === 0 &&
                (campaign.targetNiches?.length ?? 0) === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No explicit region or niche tags recorded.
                  </p>
                )}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Parsed Requirements Inspector ─── */}
      <StructuredPayloadViewer
        title="Parsed Campaign Requirements & Rules"
        data={campaign.parsedRequirements ?? null}
        emptyText="No additional structured requirements attached to this campaign brief."
      />
    </div>
  );
}
