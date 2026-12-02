"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import {
  useAdminDailyTasksKpis,
  useDailyTaskVerificationQueue,
  useVerifyDailyTaskSubmission,
} from "../hooks/use-daily-tasks";
import { VerificationQueueTable, formatVerificationStatus } from "../tables/VerificationQueueTable";
import { VerificationDrawer } from "../drawers/VerificationDrawer";
import { VerifySubmissionModal } from "../modals/VerifySubmissionModal";
import { DailyTasksUnavailableBanner } from "./DailyTasksUnavailableBanner";
import type {
  DailyTaskSubmissionStatus,
  DailyTaskVerificationDecision,
  DailyTaskVerificationItem,
} from "../types/daily-tasks.types";

type StatusFilter = DailyTaskSubmissionStatus | "all";

const STATUS_TABS: FilterTabOption<StatusFilter>[] = [
  { id: "all", label: "All" },
  { id: "Submitted", label: "Submitted" },
  { id: "Under Verification", label: "Under Verification" },
  { id: "Changes Required", label: "Changes Required" },
  { id: "Evidence Requested", label: "Evidence Requested" },
  { id: "Verified", label: "Verified" },
  { id: "Failed Verification", label: "Failed" },
];

export function DailyTaskVerificationWorkspace() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [verifyTarget, setVerifyTarget] = useState<DailyTaskVerificationItem | null>(null);

  const { data: kpis, isLoading: isLoadingKpis } = useAdminDailyTasksKpis();
  const { data, isLoading, isFetching, refetch } = useDailyTaskVerificationQueue({
    page,
    limit: 20,
    status: statusFilter,
  });

  const verifyMutation = useVerifyDailyTaskSubmission();

  const rows = useMemo(() => data?.items ?? [], [data?.items]);

  const selectedIndex = useMemo(
    () => (selectedId ? rows.findIndex((i) => i.submission.id === selectedId) : -1),
    [rows, selectedId]
  );
  const selectedItem = selectedIndex >= 0 ? rows[selectedIndex] : null;

  const handleVerify = (decision: DailyTaskVerificationDecision, reviewerNotes?: string) => {
    if (!verifyTarget) return;
    verifyMutation.mutate(
      { submissionId: verifyTarget.submission.id, payload: { status: decision, reviewerNotes } },
      { onSuccess: () => setVerifyTarget(null) }
    );
  };

  const handleExportCsv = () => {
    if (rows.length === 0) return;
    exportToCsv(
      "brdgr-daily-tasks-verification",
      ["Submission ID", "Partner", "Task", "Platform", "Attempt", "Status", "Post URL", "Submitted At"],
      rows.map((item) => [
        item.submission.id,
        item.submission.partnerName,
        item.task.title,
        item.task.platform,
        item.submission.attemptNumber,
        formatVerificationStatus(item.submission.status).label,
        item.submission.postUrl ?? "",
        safeFormatDate(item.submission.submittedAt, "yyyy-MM-dd HH:mm", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Verification Queue
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review partner social post submissions and record verification decisions.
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

      {/* ─── KPI Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricStatCard
          label="Submissions to Verify"
          value={kpis?.submissionsToVerifyCount ?? 0}
          sublabel="Pending admin verification"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoadingKpis}
        />
        <MetricStatCard
          label="Past Deadline — Unverified"
          value={kpis?.pastDeadlineUnverifiedCount ?? 0}
          sublabel="Overdue verification items"
          icon={<AlertTriangle className="w-4 h-4" />}
          isLoading={isLoadingKpis}
        />
        <MetricStatCard
          label="Total in Queue"
          value={data?.pagination.totalRecords ?? rows.length}
          sublabel="All submission statuses"
          icon={<CheckCircle2 className="w-4 h-4" />}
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
        endpoint="GET /admin/daily-tasks/submissions"
        visible={data?.endpointUnavailable}
      />

      {/* ─── Verification Queue Table ─── */}
      <VerificationQueueTable
        rows={rows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectItem={(item) => setSelectedId(item.submission.id)}
      />

      {/* ─── Slide-Over Inspector ─── */}
      <VerificationDrawer
        summaryItem={selectedItem}
        onClose={() => setSelectedId(null)}
        onOpenDecision={(item) => setVerifyTarget(item)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < rows.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) setSelectedId(rows[selectedIndex - 1].submission.id);
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < rows.length - 1)
            setSelectedId(rows[selectedIndex + 1].submission.id);
        }}
      />

      {/* ─── Verify Decision Modal ─── */}
      <VerifySubmissionModal
        open={Boolean(verifyTarget)}
        partnerName={verifyTarget?.submission.partnerName ?? ""}
        isSubmitting={verifyMutation.isPending}
        onConfirm={handleVerify}
        onClose={() => setVerifyTarget(null)}
      />
    </div>
  );
}
