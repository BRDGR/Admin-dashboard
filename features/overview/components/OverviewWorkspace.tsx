"use client";

import Link from "next/link";
import {
  Building2,
  GitPullRequest,
  Link2,
  Megaphone,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { DateTimeCell } from "@ui/DateTimeCell";
import { MetricStatCard } from "@ui/MetricStatCard";
import { useOverviewMetrics } from "../hooks/use-overview-metrics";
import { OverviewGrowthChart } from "../charts/OverviewGrowthChart";
import {
  OverviewDonutChart,
  type DonutModeOption,
} from "../charts/OverviewDonutChart";
import { ComplianceQueueCard } from "./ComplianceQueueCard";
import { RecentActivityRow } from "./RecentActivityRow";

export function OverviewWorkspace() {
  const { data, isLoading, isFetching, refetch } = useOverviewMetrics();

  const totals = data?.totals;
  const audienceDonutModes: DonutModeOption[] = [
    {
      id: "roles",
      label: "Roles",
      centerLabel: "Users",
      slices: data?.userRoleSlices ?? [],
    },
    {
      id: "sourcing",
      label: "Partners",
      centerLabel: "Partners",
      slices: data?.partnerNetworkSlices ?? [],
    },
  ];

  return (
    <div className="space-y-6">
      {/* ─── Executive Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Executive Overview
          </h1>
          <div className="text-sm text-muted-foreground mt-1 flex flex-wrap items-center gap-2">
            <span>
              Real-time platform growth, partner liquidity, campaign pipeline,
              and compliance health.
            </span>
            {data?.generatedAt && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                · Updated{" "}
                <DateTimeCell
                  value={data.generatedAt}
                  includeTime
                  className="text-xs"
                />
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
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
          <Link
            href="/pending-changes"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <GitPullRequest className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            Pending Changes
          </Link>
          <Link
            href="/campaigns"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
          >
            <Megaphone className="w-3.5 h-3.5" />
            Campaign Queue
          </Link>
        </div>
      </div>

      {/* ─── 5 Executive KPI Cards ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Link href="/users" className="block group">
          <MetricStatCard
            label="Total Users"
            value={totals?.totalUsers ?? 0}
            sublabel={`${totals?.activeUsersSample ?? 0} active · ${totals?.verifiedUsersSample ?? 0} verified`}
            icon={<Users className="w-4 h-4" />}
            isLoading={isLoading}
          />
        </Link>

        <Link href="/partners" className="block group">
          <MetricStatCard
            label="Eligible Partners"
            value={totals?.activePartners ?? 0}
            sublabel="Vetted & KYC-cleared"
            icon={<UserCheck className="w-4 h-4" />}
            isLoading={isLoading}
          />
        </Link>

        <Link href="/campaigns" className="block group">
          <MetricStatCard
            label="Live Campaigns"
            value={totals?.activeCampaigns ?? 0}
            sublabel="Currently running"
            icon={<Megaphone className="w-4 h-4" />}
            isLoading={isLoading}
          />
        </Link>

        <Link href="/byop/relationships" className="block group">
          <MetricStatCard
            label="Active Partnerships"
            value={totals?.activePartnerships ?? 0}
            sublabel="Campaigns + BYOP links"
            icon={<Link2 className="w-4 h-4" />}
            isLoading={isLoading}
          />
        </Link>

        <Link href="/organizations" className="block group">
          <MetricStatCard
            label="Organizations"
            value={totals?.totalOrganizations ?? 0}
            sublabel={`${totals?.verifiedOrganizations ?? 0} KYC verified`}
            icon={<Building2 className="w-4 h-4" />}
            isLoading={isLoading}
          />
        </Link>
      </div>

      {/* ─── Charts Row 1: Multi-Series Growth + Audience Pie/Donut ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <OverviewGrowthChart
            timelineSeries={data?.timelineSeries ?? []}
            vsUsersSeries={data?.vsUsersSeries ?? []}
            isLoading={isLoading}
          />
        </div>

        <OverviewDonutChart
          title="Ecosystem Composition"
          subtitle="Toggle between user roles and partner channels"
          modes={audienceDonutModes}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Charts Row 2: Campaign Stage Pie/Donut + Governance Queue ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <OverviewDonutChart
          title="Campaign Pipeline Breakdown"
          subtitle="Distribution across review, matching, assignment & live execution"
          slices={data?.campaignStageSlices ?? []}
          centerLabel="Campaigns"
          actionHref="/campaigns"
          actionLabel="Open Queue"
          isLoading={isLoading}
        />

        <ComplianceQueueCard
          compliance={data?.compliance}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Quick Governance Bar + Recent Partners & Queue Feeds ─── */}
      <RecentActivityRow
        recentPartners={data?.recentPartners ?? []}
        recentCampaigns={data?.recentCampaigns ?? []}
        pendingKycQueue={data?.pendingKycQueue ?? []}
        isLoading={isLoading}
      />

      {/* ─── Subtle Admin Footer Links ─── */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card/60 px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
          Jump directly to specialized governance consoles:
        </span>
        <div className="flex flex-wrap items-center gap-3 font-semibold text-foreground">
          <Link href="/directory" className="hover:text-[#0364FF] dark:hover:text-[#6FA6FF]">
            Entity Directory
          </Link>
          <Link href="/waitlist" className="hover:text-[#0364FF] dark:hover:text-[#6FA6FF]">
            Waitlist
          </Link>
          <Link href="/demo-requests" className="hover:text-[#0364FF] dark:hover:text-[#6FA6FF]">
            Demo Requests
          </Link>
          <Link href="/daily-tasks" className="hover:text-[#0364FF] dark:hover:text-[#6FA6FF]">
            Daily Tasks
          </Link>
        </div>
      </div>
    </div>
  );
}
