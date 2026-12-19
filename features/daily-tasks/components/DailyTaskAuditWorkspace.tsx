"use client";

import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useDailyTaskAuditLog } from "../hooks/use-daily-tasks";
import { AuditLogTable } from "../tables/AuditLogTable";
import { DailyTasksUnavailableBanner } from "./DailyTasksUnavailableBanner";
import type { DailyTaskAuditActor } from "../types/daily-tasks.types";

type ActorFilter = DailyTaskAuditActor | "all";

const ACTOR_TABS: FilterTabOption<ActorFilter>[] = [
  { id: "all", label: "All" },
  { id: "Client", label: "Client" },
  { id: "Reviewer", label: "Reviewer" },
  { id: "Partner", label: "Partner" },
  { id: "System", label: "System" },
];

export function DailyTaskAuditWorkspace() {
  const [page, setPage] = useState(1);
  const [actorFilter, setActorFilter] = useState<ActorFilter>("all");

  const { data, isLoading, isFetching, refetch } = useDailyTaskAuditLog({
    page,
    limit: 20,
    actor: actorFilter,
  });

  const rows = useMemo(() => data?.entries ?? [], [data?.entries]);

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    exportToCsv(
      "brdgr-daily-tasks-audit",
      ["Timestamp", "Actor", "Actor Name", "Action", "Target Object", "Task ID", "Reason"],
      rows.map((entry) => [
        safeFormatDate(entry.timestamp || entry.createdAt, "yyyy-MM-dd HH:mm:ss", ""),
        entry.actor,
        entry.actorName ?? "",
        entry.action,
        entry.targetObject,
        entry.taskId ?? "",
        entry.reason ?? "",
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Audit Log
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Chronological record of all client, reviewer, partner, and system actions on daily tasks.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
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
            disabled={rows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── Actor Filter Toolbar ─── */}
      <FilterToolbar
        tabs={ACTOR_TABS}
        activeTab={actorFilter}
        onTabChange={(next) => {
          setActorFilter(next);
          setPage(1);
        }}
      />

      <DailyTasksUnavailableBanner
        endpoint="GET /admin/daily-tasks/audit"
        visible={data?.endpointUnavailable}
      />

      {/* ─── Audit Log Table ─── */}
      <AuditLogTable
        rows={rows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
