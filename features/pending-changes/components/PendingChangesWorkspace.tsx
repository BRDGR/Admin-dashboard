"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  GitPullRequest,
  RefreshCw,
  XCircle,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { usePendingChanges } from "../hooks/use-pending-changes";
import {
  PendingChangesTable,
  formatActorName,
} from "../tables/PendingChangesTable";
import { PendingChangeDrawer } from "../drawers/PendingChangeDrawer";
import { ReviewPendingChangeModal } from "../modals/ReviewPendingChangeModal";
import type {
  PendingChangeItem,
  PendingChangeStatus,
} from "../types/pending-changes.types";

type StatusTab = "pending" | "approved" | "rejected" | "all";

export function PendingChangesWorkspace() {
  const [page, setPage] = useState(1);
  const [statusTab, setStatusTab] = useState<StatusTab>("pending");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{
    item: PendingChangeItem;
    decision: "approved" | "rejected";
  } | null>(null);
  const [referenceNowMs, setReferenceNowMs] = useState(() => Date.now());

  // Fetch active tab list + lightweight summary counts across statuses
  const { data, isLoading, isFetching, refetch } = usePendingChanges({
    page,
    limit: 20,
    status: statusTab,
  });

  const { data: pendingSummary } = usePendingChanges({
    page: 1,
    limit: 1,
    status: "pending",
  });
  const { data: approvedSummary } = usePendingChanges({
    page: 1,
    limit: 1,
    status: "approved",
  });
  const { data: rejectedSummary } = usePendingChanges({
    page: 1,
    limit: 1,
    status: "rejected",
  });

  const rawRows = useMemo(
    () => data?.pendingChanges ?? [],
    [data?.pendingChanges]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rawRows.filter((item) => {
      if (statusTab !== "all") {
        const s = (item.status ?? "").toLowerCase() as PendingChangeStatus;
        if (s !== statusTab) return false;
      }
      if (!q) return true;
      const route = (item.routeKey ?? "").toLowerCase();
      const method = (item.method ?? "").toLowerCase();
      const id = (item.id ?? "").toLowerCase();
      const maker = item.requester
        ? `${item.requester.firstName ?? ""} ${item.requester.lastName ?? ""} ${item.requester.email ?? ""}`.toLowerCase()
        : "";
      return (
        route.includes(q) ||
        method.includes(q) ||
        id.includes(q) ||
        maker.includes(q)
      );
    });
  }, [rawRows, search, statusTab]);

  const pendingTotal = pendingSummary?.pagination.totalRecords ?? 0;
  const approvedTotal = approvedSummary?.pagination.totalRecords ?? 0;
  const rejectedTotal = rejectedSummary?.pagination.totalRecords ?? 0;
  const allTotal = pendingTotal + approvedTotal + rejectedTotal;

  const statusTabs: FilterTabOption<StatusTab>[] = [
    { id: "pending", label: "Pending", count: pendingTotal },
    { id: "approved", label: "Approved", count: approvedTotal },
    { id: "rejected", label: "Rejected", count: rejectedTotal },
    { id: "all", label: "All", count: allTotal },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId ? filteredRows.findIndex((c) => c.id === selectedId) : -1,
    [filteredRows, selectedId]
  );

  const selectedItem =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleRefresh = () => {
    setReferenceNowMs(Date.now());
    refetch();
  };

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      `brdgr-pending-changes-${statusTab}`,
      [
        "Request ID",
        "Method",
        "Route Key",
        "Requested By",
        "Maker Email",
        "Status",
        "Submitted At",
        "Expires At",
        "Decided At",
        "Review Note",
      ],
      filteredRows.map((c) => [
        c.id,
        (c.method ?? "MUTATION").toUpperCase(),
        c.routeKey ?? "",
        formatActorName(c.requester),
        c.requester?.email ?? "",
        c.status,
        safeFormatDate(c.createdAt, "yyyy-MM-dd HH:mm", ""),
        safeFormatDate(c.expiresAt, "yyyy-MM-dd HH:mm", ""),
        safeFormatDate(c.decidedAt, "yyyy-MM-dd HH:mm", ""),
        c.reviewNote ?? "",
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Pending Changes
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Dual-control maker-checker approval queue for sensitive
            administrative mutations.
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
            disabled={filteredRows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── Governance Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricStatCard
          label="Awaiting Review"
          value={pendingTotal}
          sublabel="Requires Super Admin sign-off"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Approved & Executed"
          value={approvedTotal}
          sublabel="Authorized mutations"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Rejected"
          value={rejectedTotal}
          sublabel="Declined without execution"
          icon={<XCircle className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Total Requests"
          value={allTotal}
          sublabel="Cumulative governance log"
          icon={<GitPullRequest className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Filter & Search Toolbar ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search route, HTTP method, ID, or maker…"
        tabs={statusTabs}
        activeTab={statusTab}
        onTabChange={(next) => {
          setStatusTab(next);
          setPage(1);
          setSelectedId(null);
        }}
      />

      {/* ─── Maker-Checker Queue Table ─── */}
      <PendingChangesTable
        rows={filteredRows}
        referenceNowMs={referenceNowMs}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectChange={(change) => setSelectedId(change.id)}
      />

      {/* ─── Slide-Over Payload & Audit Drawer ─── */}
      <PendingChangeDrawer
        summaryItem={selectedItem}
        referenceNowMs={referenceNowMs}
        onClose={() => setSelectedId(null)}
        onOpenReview={(item, decision) =>
          setReviewTarget({ item, decision })
        }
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

      {/* ─── Maker-Checker Decision Modal ─── */}
      <ReviewPendingChangeModal
        change={reviewTarget?.item ?? null}
        initialDecision={reviewTarget?.decision ?? "approved"}
        onClose={() => setReviewTarget(null)}
      />
    </div>
  );
}
