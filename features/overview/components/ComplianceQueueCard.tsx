"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  ClipboardCheck,
  GitPullRequest,
  Megaphone,
  ShieldCheck,
} from "lucide-react";
import type {
  OverviewKycBreakdown,
  OverviewMetricsData,
} from "../types/overview.types";

export interface ComplianceQueueCardProps {
  compliance?: OverviewMetricsData["compliance"];
  isLoading?: boolean;
}

function SegmentedProgressBar({
  label,
  href,
  breakdown,
}: {
  label: string;
  href: string;
  breakdown: OverviewKycBreakdown;
}) {
  const total = Math.max(1, breakdown.total);
  const verifiedPct = (breakdown.verified / total) * 100;
  const pendingPct = (breakdown.pending / total) * 100;
  const rejectedPct = (breakdown.rejected / total) * 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <Link
          href={href}
          className="font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] inline-flex items-center gap-1 transition-colors"
        >
          {label}
          <ArrowUpRight className="w-3 h-3 opacity-60" />
        </Link>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {breakdown.verified} verified
          </span>
          {" · "}
          <span className="font-semibold text-amber-600 dark:text-amber-400">
            {breakdown.pending} pending
          </span>
          {breakdown.rejected > 0 && (
            <>
              {" · "}
              <span className="font-semibold text-rose-600 dark:text-rose-400">
                {breakdown.rejected} rejected
              </span>
            </>
          )}
        </span>
      </div>

      <div className="h-2.5 w-full rounded-full bg-secondary overflow-hidden flex">
        {verifiedPct > 0 && (
          <div
            className="h-full bg-emerald-500 transition-all"
            style={{ width: `${verifiedPct}%` }}
          />
        )}
        {pendingPct > 0 && (
          <div
            className="h-full bg-amber-500 transition-all"
            style={{ width: `${pendingPct}%` }}
          />
        )}
        {rejectedPct > 0 && (
          <div
            className="h-full bg-rose-500 transition-all"
            style={{ width: `${rejectedPct}%` }}
          />
        )}
      </div>
    </div>
  );
}

export function ComplianceQueueCard({
  compliance,
  isLoading = false,
}: ComplianceQueueCardProps) {
  const emptyKyc: OverviewKycBreakdown = {
    verified: 0,
    pending: 0,
    rejected: 0,
    total: 0,
  };

  const partnerKyc = compliance?.partnerKyc ?? emptyKyc;
  const orgKyc = compliance?.orgKyc ?? emptyKyc;
  const pendingChangesCount = compliance?.pendingChangesCount ?? 0;
  const pendingCampaignsCount = compliance?.pendingCampaignsCount ?? 0;

  const triageTiles = [
    {
      label: "Campaigns Pending",
      count: pendingCampaignsCount,
      href: "/campaigns",
      icon: Megaphone,
      tone: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
    },
    {
      label: "Partner KYC Queue",
      count: partnerKyc.pending,
      href: "/kyc/partners",
      icon: ShieldCheck,
      tone: "text-[#0364FF] dark:text-[#6FA6FF] bg-blue-500/10",
    },
    {
      label: "Org KYC Queue",
      count: orgKyc.pending,
      href: "/kyc/organizations",
      icon: Building2,
      tone: "text-purple-600 dark:text-purple-400 bg-purple-500/10",
    },
    {
      label: "Maker-Checker",
      count: pendingChangesCount,
      href: "/pending-changes",
      icon: GitPullRequest,
      tone: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
    },
  ];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
            <h2 className="text-sm font-bold text-foreground">
              Governance & Compliance Queue
            </h2>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Pending verifications, campaign approvals, and maker-checker reviews
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="h-14 rounded-xl bg-secondary" />
            <div className="h-14 rounded-xl bg-secondary" />
            <div className="h-14 rounded-xl bg-secondary" />
            <div className="h-14 rounded-xl bg-secondary" />
          </div>
          <div className="h-8 rounded bg-secondary" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2.5">
            {triageTiles.map((tile) => {
              const Icon = tile.icon;
              return (
                <Link
                  key={tile.label}
                  href={tile.href}
                  className="group rounded-xl border border-border bg-secondary/25 hover:bg-secondary/60 p-3 flex items-center justify-between gap-2 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-muted-foreground truncate">
                      {tile.label}
                    </p>
                    <p className="text-base font-bold text-foreground tabular-nums mt-0.5">
                      {tile.count.toLocaleString()}
                    </p>
                  </div>
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tile.tone}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="space-y-3 pt-1 border-t border-border/70">
            <SegmentedProgressBar
              label="Partner KYC Standing"
              href="/kyc/partners"
              breakdown={partnerKyc}
            />
            <SegmentedProgressBar
              label="Organization KYC Standing"
              href="/kyc/organizations"
              breakdown={orgKyc}
            />
          </div>
        </>
      )}
    </div>
  );
}
