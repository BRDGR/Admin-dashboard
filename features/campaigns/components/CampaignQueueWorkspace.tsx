"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Clock,
  Download,
  Megaphone,
  RefreshCw,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useCampaignQueue } from "../hooks/use-campaign-queue";
import { CampaignQueueTable } from "../tables/CampaignQueueTable";
import { CampaignQuickDrawer } from "../drawers/CampaignQuickDrawer";
import { CampaignReviewModal } from "../modals/CampaignReviewModal";
import { ActivateCampaignModal } from "../modals/ActivateCampaignModal";
import {
  formatCampaignStatus,
  resolveCampaignOrg,
  type CampaignStageBucket,
} from "../components/campaign-status";
import type { AdminCampaignQueueItem } from "../types/campaigns.types";

type StageFilter = "all" | CampaignStageBucket;

export function CampaignQueueWorkspace() {
  const [page, setPage] = useState(1);
  const [stageFilter, setStageFilter] = useState<StageFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewTarget, setReviewTarget] =
    useState<AdminCampaignQueueItem | null>(null);
  const [activateTarget, setActivateTarget] =
    useState<AdminCampaignQueueItem | null>(null);

  const { data, isLoading, isFetching, refetch } = useCampaignQueue(page, 50);
  const campaigns = useMemo(() => data?.campaigns ?? [], [data?.campaigns]);

  const stageCounts = useMemo(() => {
    let pending = 0;
    let matching = 0;
    let assigned = 0;
    let active = 0;
    let closed = 0;

    for (const c of campaigns) {
      const bucket = formatCampaignStatus(c.status).bucket;
      if (bucket === "pending") pending += 1;
      else if (bucket === "matching") matching += 1;
      else if (bucket === "assigned") assigned += 1;
      else if (bucket === "active") active += 1;
      else closed += 1;
    }

    return { pending, matching, assigned, active, closed };
  }, [campaigns]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      const bucket = formatCampaignStatus(c.status).bucket;
      if (stageFilter !== "all" && bucket !== stageFilter) return false;
      if (!q) return true;
      const org = resolveCampaignOrg(c);
      return (
        (c.name ?? "").toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        org.name.toLowerCase().includes(q) ||
        (c.category ?? "").toLowerCase().includes(q)
      );
    });
  }, [campaigns, search, stageFilter]);

  const stageTabs: FilterTabOption<StageFilter>[] = [
    { id: "all", label: "All", count: campaigns.length },
    { id: "pending", label: "Pending Review", count: stageCounts.pending },
    { id: "matching", label: "Matching", count: stageCounts.matching },
    { id: "assigned", label: "Assigned", count: stageCounts.assigned },
    { id: "active", label: "Active", count: stageCounts.active },
    { id: "closed", label: "Closed / Rejected", count: stageCounts.closed },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId ? filteredRows.findIndex((c) => c.id === selectedId) : -1,
    [filteredRows, selectedId]
  );

  const selectedCampaign =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-campaign-queue",
      [
        "Campaign ID",
        "Name",
        "Client Organization",
        "Category",
        "Budget",
        "Currency",
        "Stage",
        "Start Date",
        "End Date",
        "Submitted At",
      ],
      filteredRows.map((c) => {
        const org = resolveCampaignOrg(c);
        return [
          c.id,
          c.name,
          org.name,
          c.category ?? "",
          c.normalizedBudget ?? "",
          c.normalizedCurrency ?? "USD",
          formatCampaignStatus(c.status).label,
          safeFormatDate(c.startDate, "yyyy-MM-dd", ""),
          safeFormatDate(c.endDate, "yyyy-MM-dd", ""),
          safeFormatDate(c.submittedAt || c.createdAt, "yyyy-MM-dd HH:mm", ""),
        ];
      })
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Campaign Queue
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review client campaign briefs, validate promotional assets, match
            partners, and monitor campaign launches.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <Link
            href="/campaigns/overview"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            360° Overview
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filteredRows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── Pipeline Summary Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricStatCard
          label="Pending Review"
          value={stageCounts.pending}
          sublabel="Briefs awaiting ops sign-off"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="In Matchmaking"
          value={stageCounts.matching}
          sublabel="Ready for partner matching"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Assigned & Active"
          value={stageCounts.assigned + stageCounts.active}
          sublabel="Live or invited partner allocation"
          icon={<Activity className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Total Queue Records"
          value={data?.pagination.totalRecords ?? campaigns.length}
          sublabel="All client campaign submissions"
          icon={<Megaphone className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Stage Tabs ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search campaign, organization, category, or ID…"
        tabs={stageTabs}
        activeTab={stageFilter}
        onTabChange={setStageFilter}
      />

      {/* ─── Campaign Queue Table ─── */}
      <CampaignQueueTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectCampaign={(c) => setSelectedId(c.id)}
      />

      {/* ─── Slide-Over Quick Brief Drawer ─── */}
      <CampaignQuickDrawer
        campaign={selectedCampaign}
        onClose={() => setSelectedId(null)}
        onOpenReview={(c) => setReviewTarget(c)}
        onOpenActivate={(c) => setActivateTarget(c)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedId(filteredRows[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedId(filteredRows[selectedIndex + 1].id);
          }
        }}
      />

      {/* ─── Action Modals ─── */}
      <CampaignReviewModal
        campaign={reviewTarget}
        onClose={() => setReviewTarget(null)}
      />

      <ActivateCampaignModal
        campaign={activateTarget}
        onClose={() => setActivateTarget(null)}
      />
    </div>
  );
}
