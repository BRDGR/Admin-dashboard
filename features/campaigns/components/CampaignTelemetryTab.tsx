"use client";

import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Coins,
  Eye,
  MousePointerClick,
  Percent,
  Play,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CurrencyCell } from "@ui/CurrencyCell";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useCampaignAssignments } from "../hooks/use-campaign-matching";
import {
  useCampaignPerformance,
  useCampaignPerformancePolicy,
  useEvaluateCampaignPerformance,
} from "../hooks/use-campaign-performance";
import { CampaignSlaPolicyCard } from "./CampaignSlaPolicyCard";
import { IssuePipModal } from "../modals/IssuePipModal";
import type { CampaignEvaluationResponse } from "../types/campaigns.types";

type PeriodFilter = "7d" | "30d" | "90d" | "all";

export interface CampaignTelemetryTabProps {
  campaignId: string;
  currency?: string;
}

export function CampaignTelemetryTab({
  campaignId,
  currency = "USD",
}: CampaignTelemetryTabProps) {
  const [period, setPeriod] = useState<PeriodFilter>("all");
  const [evaluationResult, setEvaluationResult] = useState<
    CampaignEvaluationResponse["evaluation"] | null
  >(null);
  const [pipOpen, setPipOpen] = useState(false);

  const { data: perfData, isLoading: isLoadingPerf } = useCampaignPerformance(
    campaignId,
    { period }
  );
  const { data: policy, isLoading: isLoadingPolicy } =
    useCampaignPerformancePolicy(campaignId);
  const { data: assignData } = useCampaignAssignments(campaignId, {
    page: 1,
    limit: 50,
  });
  const evaluateMutation = useEvaluateCampaignPerformance();

  const perf = perfData?.performance;
  const assignments = assignData?.assignments ?? [];

  const periodTabs: FilterTabOption<PeriodFilter>[] = [
    { id: "7d", label: "7 Days" },
    { id: "30d", label: "30 Days" },
    { id: "90d", label: "90 Days" },
    { id: "all", label: "All Time" },
  ];

  const handleRunEvaluation = async () => {
    try {
      const res = await evaluateMutation.mutateAsync(campaignId);
      if (res?.evaluation) {
        setEvaluationResult(res.evaluation);
      }
    } catch {
      // Error toast surfaced by useEvaluateCampaignPerformance
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Controls Strip ─── */}
      <FilterToolbar
        tabs={periodTabs}
        activeTab={period}
        onTabChange={setPeriod}
        rightSlot={
          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={evaluateMutation.isPending}
              leftIcon={<Play className="w-3.5 h-3.5 text-[#0364FF]" />}
              onClick={handleRunEvaluation}
            >
              Evaluate SLA
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              leftIcon={<ShieldAlert className="w-3.5 h-3.5" />}
              onClick={() => setPipOpen(true)}
            >
              Issue PIP
            </Button>
          </div>
        }
      />

      {/* ─── 6 Telemetry KPIs ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricStatCard
          label="Total Clicks"
          value={(perf?.clicks ?? 0).toLocaleString()}
          icon={<MousePointerClick className="w-4 h-4" />}
          isLoading={isLoadingPerf}
        />
        <MetricStatCard
          label="Impressions"
          value={(perf?.impressions ?? 0).toLocaleString()}
          icon={<Eye className="w-4 h-4" />}
          isLoading={isLoadingPerf}
        />
        <MetricStatCard
          label="Conversions"
          value={(perf?.conversions ?? 0).toLocaleString()}
          icon={<Activity className="w-4 h-4" />}
          isLoading={isLoadingPerf}
        />
        <MetricStatCard
          label="Conversion Rate"
          value={
            perf?.conversionRate !== undefined
              ? `${Number(perf.conversionRate).toFixed(2)}%`
              : "0.00%"
          }
          icon={<Percent className="w-4 h-4" />}
          isLoading={isLoadingPerf}
        />
        <MetricStatCard
          label="Attributed Spend"
          value={
            <CurrencyCell
              amount={perf?.spend ?? 0}
              currency={currency}
              className="text-2xl"
            />
          }
          icon={<Coins className="w-4 h-4" />}
          isLoading={isLoadingPerf}
        />
        <MetricStatCard
          label="Revenue & ROAS"
          value={
            <CurrencyCell
              amount={perf?.revenue ?? 0}
              currency={currency}
              className="text-2xl"
            />
          }
          sublabel={
            perf?.roas !== undefined
              ? `ROAS: ${Number(perf.roas).toFixed(2)}x`
              : undefined
          }
          icon={<TrendingUp className="w-4 h-4" />}
          isLoading={isLoadingPerf}
        />
      </div>

      {/* ─── Live SLA Evaluation Result Callout ─── */}
      {evaluationResult && (
        <div
          className={
            evaluationResult.passed
              ? "rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-5 space-y-3"
              : "rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-5 space-y-3"
          }
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              {evaluationResult.passed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />
              )}
              <div>
                <p className="text-sm font-bold text-foreground">
                  {evaluationResult.passed
                    ? "SLA Compliance Passed"
                    : "SLA Threshold Breach Detected"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Recommended Action:{" "}
                  <strong className="text-foreground">
                    {evaluationResult.recommendedAction}
                  </strong>
                </p>
              </div>
            </div>

            <StatusBadge
              tone={evaluationResult.passed ? "success" : "warning"}
              dot
            >
              {evaluationResult.passed ? "Compliant" : "Action Needed"}
            </StatusBadge>
          </div>

          {evaluationResult.flags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {evaluationResult.flags.map((f, idx) => (
                <StatusBadge key={idx} tone="warning">
                  {f}
                </StatusBadge>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <StructuredPayloadViewer
              title="Observed Metrics"
              data={evaluationResult.currentMetrics}
            />
            <StructuredPayloadViewer
              title="Policy Thresholds"
              data={evaluationResult.thresholds}
            />
          </div>
        </div>
      )}

      {/* ─── SLA Policy Card ─── */}
      <CampaignSlaPolicyCard
        policy={policy}
        currency={currency}
        isLoading={isLoadingPolicy}
      />

      <IssuePipModal
        open={pipOpen}
        campaignId={campaignId}
        assignments={assignments}
        onClose={() => setPipOpen(false)}
      />
    </div>
  );
}
