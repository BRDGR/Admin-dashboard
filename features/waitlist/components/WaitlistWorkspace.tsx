"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  Users,
  XCircle,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportWaitlistCSV } from "@/lib/export";
import { useWaitlist } from "../hooks/use-waitlist";
import { WaitlistTable } from "../tables/WaitlistTable";
import { WaitlistDetailDrawer } from "../drawers/WaitlistDetailDrawer";
import type { WaitlistEntry } from "../types/waitlist.types";

type WaitlistStatusTab = "all" | "pending" | "approved" | "rejected";

export function WaitlistWorkspace() {
  const {
    filtered,
    stats,
    isLoading,
    isFetching,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    refetch,
  } = useWaitlist();

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const tabs: FilterTabOption<WaitlistStatusTab>[] = [
    { id: "all", label: "All", count: stats.total },
    { id: "pending", label: "Pending", count: stats.pending },
    { id: "approved", label: "Approved", count: stats.approved },
    { id: "rejected", label: "Rejected", count: stats.rejected },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId ? filtered.findIndex((e) => e.id === selectedId) : -1,
    [filtered, selectedId]
  );

  const selectedEntry: WaitlistEntry | null =
    selectedIndex >= 0 ? filtered[selectedIndex] : null;

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Product Waitlist
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inbound product waitlist signups, company profiles, and onboarding
            intent.
          </p>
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
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={filtered.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={() => exportWaitlistCSV(filtered)}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── 4-Card Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Signups"
          value={stats.total}
          sublabel="All recorded waitlist submissions"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Pending Review"
          value={stats.pending}
          sublabel="Awaiting cohort invite"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Approved"
          value={stats.approved}
          sublabel="Granted access"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Rejected"
          value={stats.rejected}
          sublabel="Closed out"
          icon={<XCircle className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Status Filter Toolbar ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search waitlist by applicant name, email, or company…"
        tabs={tabs}
        activeTab={statusFilter as WaitlistStatusTab}
        onTabChange={(tab) => setStatusFilter(tab)}
      />

      {/* ─── Waitlist Table ─── */}
      <WaitlistTable
        rows={filtered}
        isLoading={isLoading}
        selectedId={selectedEntry?.id ?? selectedId}
        onSelectEntry={(entry) => setSelectedId(entry.id)}
      />

      {/* ─── Waitlist Entry Drawer ─── */}
      <WaitlistDetailDrawer
        entry={selectedEntry}
        onClose={() => setSelectedId(null)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filtered.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedId(filtered[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filtered.length - 1) {
            setSelectedId(filtered[selectedIndex + 1].id);
          }
        }}
      />
    </div>
  );
}
