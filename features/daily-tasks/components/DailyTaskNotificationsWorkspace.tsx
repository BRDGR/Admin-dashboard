"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import {
  useDailyTaskNotifications,
  useRetryDailyTaskNotification,
} from "../hooks/use-daily-tasks";
import { NotificationsTable } from "../tables/NotificationsTable";
import { NotificationDrawer } from "../drawers/NotificationDrawer";
import { DailyTasksUnavailableBanner } from "./DailyTasksUnavailableBanner";
import type {
  DailyTaskNotification,
  DailyTaskNotificationStatus,
} from "../types/daily-tasks.types";

type StatusFilter = DailyTaskNotificationStatus | "all";

const STATUS_TABS: FilterTabOption<StatusFilter>[] = [
  { id: "all", label: "All" },
  { id: "Queued", label: "Queued" },
  { id: "Sent", label: "Sent" },
  { id: "Failed", label: "Failed" },
];

export function DailyTaskNotificationsWorkspace() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isLoading, isFetching, refetch } = useDailyTaskNotifications({
    page,
    limit: 20,
    status: statusFilter,
  });

  const retryMutation = useRetryDailyTaskNotification();

  const rows = useMemo(() => data?.notifications ?? [], [data?.notifications]);

  const counts = useMemo(() => {
    let queued = 0;
    let sent = 0;
    let failed = 0;
    for (const n of rows) {
      if (n.status === "Queued") queued += 1;
      else if (n.status === "Sent") sent += 1;
      else if (n.status === "Failed") failed += 1;
    }
    return { queued, sent, failed };
  }, [rows]);

  const selectedIndex = useMemo(
    () => (selectedId ? rows.findIndex((n) => n.id === selectedId) : -1),
    [rows, selectedId]
  );
  const selectedNotification: DailyTaskNotification | null =
    selectedIndex >= 0 ? rows[selectedIndex] : null;

  const retryingId = retryMutation.isPending
    ? (retryMutation.variables ?? null)
    : null;

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Email Dispatch
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Partner assignment email dispatch log and failed-delivery retry queue.
          </p>
        </div>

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

      {/* ─── KPI Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricStatCard
          label="Queued"
          value={counts.queued}
          sublabel="Pending email dispatch"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Sent"
          value={counts.sent}
          sublabel="Successfully delivered"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Failed"
          value={counts.failed}
          sublabel="Delivery errors — retry available"
          icon={<XCircle className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Filter Toolbar ─── */}
      <FilterToolbar
        tabs={STATUS_TABS}
        activeTab={statusFilter}
        onTabChange={(next) => {
          setStatusFilter(next);
          setPage(1);
          setSelectedId(null);
        }}
      />

      <DailyTasksUnavailableBanner
        endpoint="GET /admin/daily-tasks/notifications"
        visible={data?.endpointUnavailable}
      />

      {/* ─── Notifications Table ─── */}
      <NotificationsTable
        rows={rows}
        isLoading={isLoading}
        retryingId={retryingId}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectNotification={(n) => setSelectedId(n.id)}
        onRetry={(id) => retryMutation.mutate(id)}
      />

      {/* ─── Slide-Over Inspector ─── */}
      <NotificationDrawer
        notification={selectedNotification}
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
