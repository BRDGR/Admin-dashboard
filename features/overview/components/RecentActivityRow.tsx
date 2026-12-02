"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { CurrencyCell } from "@ui/CurrencyCell";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type {
  OverviewPendingKycItem,
  OverviewRecentCampaignItem,
  OverviewRecentPartnerItem,
} from "../types/overview.types";

type QueueTab = "campaigns" | "kyc";

export interface RecentActivityRowProps {
  recentPartners: OverviewRecentPartnerItem[];
  recentCampaigns: OverviewRecentCampaignItem[];
  pendingKycQueue: OverviewPendingKycItem[];
  isLoading?: boolean;
}

export function RecentActivityRow({
  recentPartners,
  recentCampaigns,
  pendingKycQueue,
  isLoading = false,
}: RecentActivityRowProps) {
  const [queueTab, setQueueTab] = useState<QueueTab>("campaigns");
  const { openPartnerProfile } = useEntityProfile();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* ─── Recent Partners (2 cols) ─── */}
      <div className="lg:col-span-2 rounded-2xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-border/70">
          <div>
            <h2 className="text-sm font-bold text-foreground">
              Recent Partners
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Latest onboarded BRDGR & BYOP partner profiles
            </p>
          </div>
          <Link
            href="/partners"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline shrink-0"
          >
            View all
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="divide-y divide-border/60">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={`skel-partner-${idx}`}
                className="flex items-center gap-3 px-5 py-3.5 animate-pulse"
              >
                <div className="w-9 h-9 rounded-full bg-secondary shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 rounded bg-secondary w-36" />
                  <div className="h-3 rounded bg-secondary w-52" />
                </div>
              </div>
            ))}
          </div>
        ) : recentPartners.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-muted-foreground">
            No recent partner onboarding activity yet.
          </p>
        ) : (
          <div className="divide-y divide-border/60">
            {recentPartners.map((partner) => (
              <button
                key={partner.userId || partner.email}
                type="button"
                onClick={() => {
                  if (partner.userId) openPartnerProfile(partner.userId);
                }}
                className="w-full text-left flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-secondary/35 transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <EntityIdentityCell
                    name={partner.name}
                    subtitle={partner.email}
                    avatarUrl={partner.avatarUrl}
                    size="sm"
                  />
                  <div className="pl-10 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                    {partner.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {partner.location}
                      </span>
                    )}
                    {partner.industries.slice(0, 2).map((ind) => (
                      <span
                        key={ind}
                        className="px-1.5 py-0.5 rounded-full bg-secondary border border-border text-[10px] font-medium text-foreground"
                      >
                        {ind}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {partner.isByop && (
                    <StatusBadge tone="purple">BYOP</StatusBadge>
                  )}
                  <StatusBadge
                    tone={partner.isVetted ? "success" : "warning"}
                    dot
                  >
                    {partner.isVetted ? "Vetted" : "Pending"}
                  </StatusBadge>
                  <DateTimeCell
                    value={partner.createdAt}
                    className="text-[11px] text-muted-foreground hidden sm:inline"
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ─── Tabbed Operational Queue (1 col) ─── */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden flex flex-col">
        <div className="flex items-center justify-between gap-2 px-5 py-3.5 border-b border-border/70">
          <div className="inline-flex items-center rounded-xl bg-secondary/70 p-0.5 border border-border text-xs">
            <button
              type="button"
              onClick={() => setQueueTab("campaigns")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                queueTab === "campaigns"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Campaigns
            </button>
            <button
              type="button"
              onClick={() => setQueueTab("kyc")}
              className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                queueTab === "kyc"
                  ? "bg-card text-foreground shadow-2xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              KYC Queue ({pendingKycQueue.length})
            </button>
          </div>

          <Link
            href={queueTab === "campaigns" ? "/campaigns" : "/kyc/partners"}
            className="text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline shrink-0"
          >
            Open
          </Link>
        </div>

        {isLoading ? (
          <div className="divide-y divide-border/60">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={`skel-feed-${idx}`}
                className="px-5 py-3.5 space-y-1.5 animate-pulse"
              >
                <div className="h-3.5 rounded bg-secondary w-3/4" />
                <div className="h-3 rounded bg-secondary w-1/2" />
              </div>
            ))}
          </div>
        ) : queueTab === "campaigns" ? (
          recentCampaigns.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-muted-foreground">
              No campaigns in queue.
            </p>
          ) : (
            <div className="divide-y divide-border/60">
              {recentCampaigns.map((c) => (
                <Link
                  key={c.id}
                  href={`/campaigns/${encodeURIComponent(c.id)}`}
                  className="block px-5 py-3 hover:bg-secondary/35 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">
                        {c.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                        {c.organizationName}
                      </p>
                    </div>
                    <CurrencyCell
                      amount={c.budget}
                      currency={c.currency}
                      className="text-xs font-bold shrink-0"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <StatusBadge
                      tone={
                        c.status.toLowerCase() === "active" ||
                        c.status.toLowerCase() === "live"
                          ? "success"
                          : c.status.toLowerCase().includes("reject")
                            ? "danger"
                            : "warning"
                      }
                    >
                      {c.status.replace(/_/g, " ")}
                    </StatusBadge>
                    <DateTimeCell
                      value={c.submittedAt}
                      className="text-[11px] text-muted-foreground"
                    />
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : pendingKycQueue.length === 0 ? (
          <p className="px-5 py-10 text-center text-xs text-muted-foreground">
            All KYC submissions reviewed.
          </p>
        ) : (
          <div className="divide-y divide-border/60">
            {pendingKycQueue.map((item) => (
              <Link
                key={`${item.kind}-${item.id}`}
                href={item.href}
                className="block px-5 py-3 hover:bg-secondary/35 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate capitalize mt-0.5">
                      {item.kind === "organization" ? "Organization" : "Partner"} ·{" "}
                      {item.subtitle}
                    </p>
                  </div>
                  <StatusBadge tone="warning" dot>
                    {item.status.replace(/_/g, " ")}
                  </StatusBadge>
                </div>
                <div className="mt-1.5">
                  <DateTimeCell
                    value={item.submittedAt}
                    className="text-[11px] text-muted-foreground"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
