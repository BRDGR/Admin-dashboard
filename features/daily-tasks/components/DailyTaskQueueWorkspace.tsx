"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Download,
  RefreshCw,
  Send,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { useOrganizations } from "@features/organizations/hooks/use-organizations";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import {
  useAdminDailyTasks,
  useAdminDailyTasksKpis,
} from "../hooks/use-daily-tasks";
import { DailyTasksTable, formatTaskStatus } from "../tables/DailyTasksTable";
import { DailyTaskDrawer } from "../drawers/DailyTaskDrawer";
import { DailyTasksUnavailableBanner } from "./DailyTasksUnavailableBanner";
import type { DailyTask, DailyTaskStatus } from "../types/daily-tasks.types";

type StatusFilter = DailyTaskStatus | "all";

const STATUS_TABS: FilterTabOption<StatusFilter>[] = [
  { id: "all", label: "All" },
  { id: "Pending Approval", label: "Pending Approval" },
  { id: "Approved", label: "Approved" },
  { id: "Published", label: "Published" },
  { id: "Rejected", label: "Rejected" },
  { id: "Draft", label: "Draft" },
  { id: "Cancelled", label: "Cancelled" },
];

export function DailyTaskQueueWorkspace() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [orgFilter, setOrgFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(id);
  }, [searchInput]);

  const { data: kpis, isLoading: isLoadingKpis, refetch: refetchKpis } = useAdminDailyTasksKpis();
  const { data: orgsData } = useOrganizations(1, 100);
  const { data, isLoading, isFetching, refetch } = useAdminDailyTasks({
    page,
    limit: 20,
    status: statusFilter,
    orgId: orgFilter,
    search: debouncedSearch,
  });

  const organizations = orgsData?.organizations ?? [];
  const rows = useMemo(() => data?.tasks ?? [], [data?.tasks]);

  const selectedIndex = useMemo(
    () => (selectedId ? rows.findIndex((t) => t.id === selectedId) : -1),
    [rows, selectedId]
  );
  const selectedTask = selectedIndex >= 0 ? rows[selectedIndex] : null;

  const handleRefresh = () => {
    refetch();
    refetchKpis();
  };

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    exportToCsv(
      "brdgr-daily-tasks-queue",
      ["Task ID", "Title", "Client", "Platform", "Status", "Version", "Deadline", "Timezone", "Created At"],
      rows.map((t) => [
        t.id,
        t.title,
        t.clientName,
        t.platform,
        formatTaskStatus(t.status).label,
        `v${t.version}`,
        safeFormatDate(t.deadlineAt ?? t.deadline, "yyyy-MM-dd HH:mm", ""),
        t.timezone,
        safeFormatDate(t.createdAt, "yyyy-MM-dd HH:mm", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Approval Queue
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review, approve, reject, and publish client-submitted daily tasks.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching && !isLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={rows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── KPI Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricStatCard
          label="Pending Approval"
          value={kpis?.pendingApprovalCount ?? 0}
          sublabel="Awaiting admin review"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoadingKpis}
        />
        <MetricStatCard
          label="Approved — Not Published"
          value={kpis?.approvedNotPublishedCount ?? 0}
          sublabel="Ready to publish to partners"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoadingKpis}
        />
        <MetricStatCard
          label="Published"
          value={kpis?.publishedCount ?? 0}
          sublabel="Live and visible to partners"
          icon={<Send className="w-4 h-4" />}
          isLoading={isLoadingKpis}
        />
        <MetricStatCard
          label="Total Tasks"
          value={kpis?.totalTasks ?? data?.pagination.totalRecords ?? rows.length}
          sublabel="All tasks across all statuses"
          icon={<ClipboardCheck className="w-4 h-4" />}
          isLoading={isLoadingKpis}
        />
      </div>

      {/* ─── Filter Toolbar ─── */}
      <FilterToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search task title, client, or ID…"
        tabs={STATUS_TABS}
        activeTab={statusFilter}
        onTabChange={(next) => {
          setStatusFilter(next);
          setPage(1);
          setSelectedId(null);
        }}
        rightSlot={
          <select
            aria-label="Filter by client organization"
            value={orgFilter}
            onChange={(e) => {
              setOrgFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground focus:outline-none focus:border-[#0364FF] max-w-[220px]"
          >
            <option value="">All Organizations</option>
            {organizations.map(({ organization }) => (
              <option key={organization.id} value={organization.id}>
                {organization.name}
              </option>
            ))}
          </select>
        }
      />

      <DailyTasksUnavailableBanner
        endpoint="GET /admin/daily-tasks"
        visible={data?.endpointUnavailable}
      />

      {/* ─── Tasks Table ─── */}
      <DailyTasksTable
        rows={rows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectTask={(task: DailyTask) => setSelectedId(task.id)}
      />

      {/* ─── Slide-Over Inspector ─── */}
      <DailyTaskDrawer
        summaryTask={selectedTask}
        onClose={() => setSelectedId(null)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < rows.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) setSelectedId(rows[selectedIndex - 1].id);
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < rows.length - 1)
            setSelectedId(rows[selectedIndex + 1].id);
        }}
      />
    </div>
  );
}
