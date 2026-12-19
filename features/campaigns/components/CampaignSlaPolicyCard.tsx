"use client";

import { ShieldCheck } from "lucide-react";
import { CurrencyCell } from "@ui/CurrencyCell";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge } from "@ui/StatusBadge";
import type { CampaignPerformancePolicy } from "../types/campaigns.types";

export interface CampaignSlaPolicyCardProps {
  policy?: CampaignPerformancePolicy | null;
  currency?: string;
  isLoading?: boolean;
}

export function CampaignSlaPolicyCard({
  policy,
  currency = "USD",
  isLoading = false,
}: CampaignSlaPolicyCardProps) {
  if (isLoading) {
    return (
      <div className="h-48 rounded-2xl border border-border bg-secondary/40 animate-pulse" />
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-3.5 border-b border-border/80 flex items-center justify-between gap-3 bg-secondary/25">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Configured SLA Policy
          </h3>
        </div>
        {policy?.autoPauseOnBreach !== undefined && (
          <StatusBadge
            tone={policy.autoPauseOnBreach ? "warning" : "neutral"}
            dot
          >
            {policy.autoPauseOnBreach ? "Auto-Pause Armed" : "Manual Review"}
          </StatusBadge>
        )}
      </div>

      {!policy ? (
        <div className="px-5 py-8 text-center text-xs text-muted-foreground">
          No explicit SLA performance policy has been configured on this
          campaign yet.
        </div>
      ) : (
        <div className="divide-y divide-border/70 text-xs">
          <div className="px-5 py-3 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">
              Minimum Conversion Rate
            </span>
            <span className="font-semibold text-foreground tabular-nums">
              {policy.minConversionRate !== undefined
                ? `${policy.minConversionRate}%`
                : "—"}
            </span>
          </div>

          <div className="px-5 py-3 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Maximum CPA Cap</span>
            <CurrencyCell
              amount={policy.maxCpa}
              currency={currency}
              className="text-xs"
            />
          </div>

          <div className="px-5 py-3 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">
              Minimum Weekly Conversions
            </span>
            <span className="font-semibold text-foreground tabular-nums">
              {policy.minWeeklyConversions ?? "—"}
            </span>
          </div>

          <div className="px-5 py-3 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Evaluation Cadence</span>
            <span className="font-semibold text-foreground tabular-nums">
              {policy.evaluationFrequencyDays !== undefined
                ? `Every ${policy.evaluationFrequencyDays} days`
                : "—"}
            </span>
          </div>

          <div className="px-5 py-3 flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Last Evaluated</span>
            <DateTimeCell
              value={policy.lastEvaluatedAt}
              includeTime
              fallback="Never evaluated"
              className="font-medium"
            />
          </div>
        </div>
      )}
    </div>
  );
}
