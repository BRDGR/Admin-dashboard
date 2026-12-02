"use client";

import { useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Download,
  Inbox,
  RefreshCw,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useDemoRequests } from "../hooks/use-demo-requests";
import {
  DemoRequestsTable,
  formatDemoRequestStatus,
} from "../tables/DemoRequestsTable";
import { DemoRequestDrawer } from "../drawers/DemoRequestDrawer";
import type { DemoRequest } from "../types/demo-requests.types";

type DemoStatusTab =
  | "all"
  | "pending_schedule"
  | "scheduled"
  | "completed"
  | "cancelled";

export function DemoRequestsWorkspace() {
  const {
    entries,
    filtered,
    stats,
    isLoading,
    isFetching,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    refetch,
  } = useDemoRequests();

  const [selectedId, setSelectedId] = useState<string | null>(null);

  const cancelledCount = useMemo(
    () => entries.filter((e) => e.status === "cancelled").length,
    [entries]
  );

  const tabs: FilterTabOption<DemoStatusTab>[] = [
    { id: "all", label: "All", count: stats.total },
    {
      id: "pending_schedule",
      label: "Pending Schedule",
      count: stats.pending_schedule,
    },
    { id: "scheduled", label: "Scheduled", count: stats.scheduled },
    { id: "completed", label: "Completed", count: stats.completed },
    { id: "cancelled", label: "Cancelled", count: cancelledCount },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId ? filtered.findIndex((r) => r.id === selectedId) : -1,
    [filtered, selectedId]
  );

  const selectedRequest: DemoRequest | null =
    selectedIndex >= 0 ? filtered[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    exportToCsv(
      "brdgr-demo-requests",
      [
        "Request ID",
        "Company Name",
        "Company Type",
        "Email",
        "Phone",
        "Status",
        "Message",
        "Submitted",
      ],
      filtered.map((r) => [
        r.id,
        r.companyName,
        r.companyType,
        r.email,
        r.phone,
        formatDemoRequestStatus(r.status).label,
        r.message,
        safeFormatDate(r.createdAt, "yyyy-MM-dd HH:mm", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Demo Requests
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Inbound enterprise demo inquiries, company details, and follow-up
            scheduling status.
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
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── 4-Card Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Inquiries"
          value={stats.total}
          sublabel="All recorded demo requests"
          icon={<Inbox className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Pending Schedule"
          value={stats.pending_schedule}
          sublabel="Awaiting call coordination"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Scheduled"
          value={stats.scheduled}
          sublabel="Calendar demo booked"
          icon={<CalendarClock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Completed"
          value={stats.completed}
          sublabel="Demos delivered"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Status Filter Toolbar ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search demo requests by company name, type, or email…"
        tabs={tabs}
        activeTab={statusFilter as DemoStatusTab}
        onTabChange={(tab) => setStatusFilter(tab)}
      />

      {/* ─── Demo Requests Table ─── */}
      <DemoRequestsTable
        rows={filtered}
        isLoading={isLoading}
        selectedId={selectedRequest?.id ?? selectedId}
        onSelectRequest={(req) => setSelectedId(req.id)}
      />

      {/* ─── Demo Request Inspector Drawer ─── */}
      <DemoRequestDrawer
        request={selectedRequest}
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
