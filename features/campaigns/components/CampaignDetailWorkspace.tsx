"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Play,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CurrencyCell } from "@ui/CurrencyCell";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { safeFormatDate } from "@/lib/utils";
import { useCampaignDetail } from "../hooks/use-campaign-queue";
import { CampaignBriefTab } from "./CampaignBriefTab";
import { CampaignMaterialsTab } from "./CampaignMaterialsTab";
import { CampaignMatchingTab } from "./CampaignMatchingTab";
import { CampaignTelemetryTab } from "./CampaignTelemetryTab";
import { CampaignReviewModal } from "../modals/CampaignReviewModal";
import { ActivateCampaignModal } from "../modals/ActivateCampaignModal";
import {
  formatCampaignStatus,
  isCampaignActivatable,
  isCampaignReviewable,
  resolveCampaignOrg,
} from "./campaign-status";
import { cn } from "@/lib/utils";

type DossierTab = "brief" | "materials" | "matching" | "telemetry";

export interface CampaignDetailWorkspaceProps {
  campaignId: string;
}

export function CampaignDetailWorkspace({
  campaignId,
}: CampaignDetailWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<DossierTab>("brief");
  const [reviewOpen, setReviewOpen] = useState(false);
  const [activateOpen, setActivateOpen] = useState(false);

  const { openOrganizationProfile } = useEntityProfile();
  const { data: campaign, isLoading } = useCampaignDetail(campaignId);

  const org = campaign ? resolveCampaignOrg(campaign) : null;
  const badge = campaign
    ? formatCampaignStatus(campaign.status)
    : { label: "Loading", tone: "neutral" as const };
  const canReview = campaign ? isCampaignReviewable(campaign.status) : false;
  const canActivate = campaign
    ? isCampaignActivatable(campaign.status)
    : false;

  const TABS: { id: DossierTab; label: string }[] = [
    { id: "brief", label: "Brief & Commercials" },
    { id: "materials", label: "Creative Materials" },
    { id: "matching", label: "Matchmaking & Assignments" },
    { id: "telemetry", label: "Telemetry, Policy & PIP" },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Breadcrumb Back Link ─── */}
      <div>
        <Link
          href="/campaigns"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Campaign Queue
        </Link>
      </div>

      {/* ─── Persistent Campaign Dossier Header ─── */}
      {isLoading && !campaign ? (
        <div className="h-32 rounded-2xl border border-border bg-card animate-pulse" />
      ) : !campaign ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center space-y-2">
          <p className="text-sm font-bold text-foreground">
            Campaign Not Found in Queue
          </p>
          <p className="text-xs text-muted-foreground">
            The requested campaign ID ({campaignId}) is unavailable or archived.
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-xl font-bold text-foreground tracking-tight">
                    {campaign.name}
                  </h1>
                  <StatusBadge tone={badge.tone} dot>
                    {badge.label}
                  </StatusBadge>
                </div>

                <div className="flex items-center gap-4 flex-wrap text-xs text-muted-foreground">
                  {org && (
                    <button
                      type="button"
                      onClick={() => {
                        if (org.id) openOrganizationProfile(org.id);
                      }}
                      className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors cursor-pointer"
                    >
                      <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                      {org.name}
                    </button>
                  )}

                  {campaign.category && <span>· {campaign.category}</span>}

                  <CurrencyCell
                    amount={campaign.normalizedBudget}
                    currency={campaign.normalizedCurrency}
                    className="text-xs"
                  />

                  {(campaign.startDate || campaign.endDate) && (
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      {safeFormatDate(campaign.startDate, "MMM d, yyyy", "TBD")}{" "}
                      – {safeFormatDate(campaign.endDate, "MMM d, yyyy", "TBD")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                {canReview && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                    onClick={() => setReviewOpen(true)}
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
                    onClick={() => setActivateOpen(true)}
                  >
                    Activate Live
                  </Button>
                )}
              </div>
            </div>

            {/* ─── Underline Workspace Tabs ─── */}
            <div
              role="tablist"
              className="flex items-center gap-1 border-t border-border/80 pt-3 -mb-3 overflow-x-auto"
            >
              {TABS.map((t) => {
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(t.id)}
                    className={cn(
                      "relative px-3.5 pb-3 pt-1 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer",
                      active
                        ? "text-[#0364FF] dark:text-[#6FA6FF]"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-t-full bg-[#0364FF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ─── Active Tab Content ─── */}
          {activeTab === "brief" && <CampaignBriefTab campaign={campaign} />}
          {activeTab === "materials" && (
            <CampaignMaterialsTab campaignId={campaign.id} />
          )}
          {activeTab === "matching" && (
            <CampaignMatchingTab
              campaignId={campaign.id}
              campaignStatus={campaign.status}
              onOpenReview={() => setReviewOpen(true)}
            />
          )}
          {activeTab === "telemetry" && (
            <CampaignTelemetryTab
              campaignId={campaign.id}
              currency={campaign.normalizedCurrency}
            />
          )}

          {/* ─── Modals ─── */}
          <CampaignReviewModal
            campaign={reviewOpen ? campaign : null}
            onClose={() => setReviewOpen(false)}
          />
          <ActivateCampaignModal
            campaign={activateOpen ? campaign : null}
            onClose={() => setActivateOpen(false)}
          />
        </>
      )}
    </div>
  );
}
