"use client";

import Link from "next/link";
import { ArrowUpRight, Play, ShieldCheck } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { CurrencyCell } from "@ui/CurrencyCell";
import { DateTimeCell } from "@ui/DateTimeCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useEntityProfile } from "@/context/EntityProfileContext";
import {
  formatCampaignStatus,
  isCampaignActivatable,
  isCampaignReviewable,
  resolveCampaignOrg,
} from "../components/campaign-status";
import type { AdminCampaignQueueItem } from "../types/campaigns.types";

export interface CampaignQuickDrawerProps {
  campaign: AdminCampaignQueueItem | null;
  onClose: () => void;
  onOpenReview: (campaign: AdminCampaignQueueItem) => void;
  onOpenActivate: (campaign: AdminCampaignQueueItem) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function CampaignQuickDrawer({
  campaign,
  onClose,
  onOpenReview,
  onOpenActivate,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: CampaignQuickDrawerProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const org = campaign ? resolveCampaignOrg(campaign) : null;
  const badge = campaign
    ? formatCampaignStatus(campaign.status)
    : { label: "Draft", tone: "neutral" as const };
  const canReview = campaign ? isCampaignReviewable(campaign.status) : false;
  const canActivate = campaign
    ? isCampaignActivatable(campaign.status)
    : false;

  return (
    <SlideOverDrawer
      open={Boolean(campaign)}
      onClose={onClose}
      width="lg"
      title={campaign?.name || "Campaign Overview"}
      subtitle={org?.name}
      badge={
        campaign ? (
          <StatusBadge tone={badge.tone} dot>
            {badge.label}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        campaign ? (
          <div className="flex items-center justify-between gap-2.5 w-full flex-wrap">
            <Link
              href={`/campaigns/${encodeURIComponent(campaign.id)}`}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
            >
              Open Full Dossier
              <ArrowUpRight className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            </Link>

            <div className="flex items-center gap-2">
              {canReview && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                  onClick={() => onOpenReview(campaign)}
                >
                  Review Submission
                </Button>
              )}

              {canActivate && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  leftIcon={<Play className="w-3.5 h-3.5" />}
                  onClick={() => onOpenActivate(campaign)}
                >
                  Activate Live
                </Button>
              )}
            </div>
          </div>
        ) : undefined
      }
    >
      {!campaign ? null : (
        <>
          {/* ─── Commercial & Organization Strip ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3 flex-wrap">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Allocated Budget
              </p>
              <CurrencyCell
                amount={campaign.normalizedBudget}
                currency={campaign.normalizedCurrency}
                className="text-lg"
              />
            </div>

            {org && org.id && (
              <button
                type="button"
                onClick={() => openOrganizationProfile(org.id)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors cursor-pointer"
              >
                {org.name} · Entity Profile
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* ─── Core Metadata & Flight Dates ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Campaign ID</span>
              <CopyableCode
                value={campaign.id}
                truncate
                maxChars={18}
                label="Campaign ID"
              />
            </div>

            {campaign.category && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Category</span>
                <span className="text-xs font-semibold text-foreground">
                  {campaign.category}
                </span>
              </div>
            )}

            {campaign.partnershipModel && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Partnership Model
                </span>
                <span className="text-xs font-semibold text-foreground capitalize">
                  {campaign.partnershipModel.replace(/_/g, " ")}
                </span>
              </div>
            )}

            {campaign.idealPartnerType && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Ideal Partner
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {campaign.idealPartnerType}
                </span>
              </div>
            )}

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Start Date</span>
              <DateTimeCell
                value={campaign.startDate}
                fallback="TBD"
                className="text-xs font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">End Date</span>
              <DateTimeCell
                value={campaign.endDate}
                fallback="TBD"
                className="text-xs font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Submitted</span>
              <DateTimeCell
                value={campaign.submittedAt || campaign.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>
          </div>

          {/* ─── Target Regions & Niches ─── */}
          {((campaign.targetRegions?.length ?? 0) > 0 ||
            (campaign.targetNiches?.length ?? 0) > 0) && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Targeting Regions & Niches
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(campaign.targetRegions ?? []).map((r) => (
                  <StatusBadge key={`reg-${r}`} tone="brand">
                    {r}
                  </StatusBadge>
                ))}
                {(campaign.targetNiches ?? []).map((n) => (
                  <StatusBadge key={`niche-${n}`} tone="purple">
                    {n}
                  </StatusBadge>
                ))}
              </div>
            </div>
          )}

          {/* ─── Parsed Requirements Payload ─── */}
          <StructuredPayloadViewer
            title="Campaign Requirements & Commercial Terms"
            data={campaign.parsedRequirements ?? null}
            emptyText="No structured commercial or compliance requirements attached."
          />
        </>
      )}
    </SlideOverDrawer>
  );
}
