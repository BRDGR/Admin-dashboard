"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Coins,
  Megaphone,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CurrencyCell } from "@ui/CurrencyCell";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { useCampaign360Overview } from "../hooks/use-campaign-queue";
import { Campaign360Table } from "../tables/Campaign360Table";

type PeriodFilter = "7d" | "30d" | "90d" | "all";
type StatusFilter =
  | "all"
  | "active"
  | "matching"
  | "pending_review"
  | "completed";

export function Campaign360Workspace() {
  const router = useRouter();
  const [period, setPeriod] = useState<PeriodFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");

  const { data, isLoading, isFetching, refetch } = useCampaign360Overview({
    period,
    status,
  });

  const summary = data?.summary;
  const campaigns = useMemo(() => data?.campaigns ?? [], [data?.campaigns]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return campaigns;
    return campaigns.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        (c.organization?.name ?? "").toLowerCase().includes(q) ||
        (c.category ?? "").toLowerCase().includes(q)
    );
  }, [campaigns, search]);

  const periodTabs: FilterTabOption<PeriodFilter>[] = [
    { id: "7d", label: "7 Days" },
    { id: "30d", label: "30 Days" },
    { id: "90d", label: "90 Days" },
    { id: "all", label: "All Time" },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Campaign 360° Overview
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Macro campaign ecosystem throughput, budget allocation, conversions,
            and target attainment across periods.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/campaigns"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Campaign Queue
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching && !isLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* ─── Macro Ecosystem KPI Grid (6 Stat Cards) ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricStatCard
          label="Total Campaigns"
          value={summary?.totalCampaigns ?? 0}
          sublabel={`${summary?.pendingReviewCampaigns ?? 0} pending review`}
          icon={<Megaphone className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Active Running"
          value={summary?.activeCampaigns ?? 0}
          sublabel={`${summary?.matchingCampaigns ?? 0} in matchmaking`}
          icon={<Activity className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Completed Campaigns"
          value={summary?.completedCampaigns ?? 0}
          sublabel={
            summary?.cancelledCampaigns !== undefined
              ? `${summary.cancelledCampaigns} cancelled`
              : "Finished campaign flights"
          }
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Budget Allocated"
          value={
            <CurrencyCell
              amount={summary?.totalBudgetAllocated ?? 0}
              currency={summary?.currency ?? "USD"}
              compact
              className="text-2xl"
            />
          }
          sublabel="Aggregate campaign commitment"
          icon={<Coins className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Total Conversions"
          value={(summary?.totalConversions ?? 0).toLocaleString()}
          sublabel="Attributed ecosystem conversions"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Average ROI"
          value={
            summary?.averageRoi !== undefined
              ? `${Number(summary.averageRoi).toFixed(2)}x`
              : "—"
          }
          sublabel="Blended return across live campaigns"
          icon={<TrendingUp className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search, Period Tabs & Status Dropdown ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Filter leaderboard by campaign, org, or category…"
        tabs={periodTabs}
        activeTab={period}
        onTabChange={setPeriod}
        rightSlot={
          <select
            aria-label="Filter by campaign status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
            className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:border-[#0364FF]"
          >
            <option value="all">All Stages</option>
            <option value="active">Active</option>
            <option value="matching">Matching</option>
            <option value="pending_review">Pending Review</option>
            <option value="completed">Completed</option>
          </select>
        }
      />

      {/* ─── Attainment Leaderboard Table ─── */}
      <Campaign360Table
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onSelectCampaign={(item) =>
          router.push(`/campaigns/${encodeURIComponent(item.id)}`)
        }
      />
    </div>
  );
}
