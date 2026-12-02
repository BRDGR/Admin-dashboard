"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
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
  useOrgKycList,
  useReviewOrgKyc,
  useSendOrgKycReminder,
} from "../hooks/use-org-kyc";
import {
  OrgKycTable,
  formatKycStatus,
  type KycStatusBucket,
} from "../tables/OrgKycTable";
import { OrgKycDrawer } from "../drawers/OrgKycDrawer";
import { KycDecisionModal } from "../modals/KycDecisionModal";
import type { KycRecordWithOrg } from "../types/org-kyc.types";

type StatusFilter = "all" | KycStatusBucket;

export function OrgKycWorkspace() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decisionTarget, setDecisionTarget] =
    useState<KycRecordWithOrg | null>(null);

  const { data, isLoading, isFetching, refetch } = useOrgKycList(page, 20);
  const reviewMutation = useReviewOrgKyc();
  const reminderMutation = useSendOrgKycReminder();

  const records = useMemo(() => data?.records ?? [], [data?.records]);

  const counts = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let failed = 0;
    for (const item of records) {
      const bucket = formatKycStatus(
        item.kycRecord.status,
        item.kycRecord.decisionNotes
      ).bucket;
      if (bucket === "pending") pending += 1;
      else if (bucket === "verified") verified += 1;
      else failed += 1;
    }
    return { pending, verified, failed };
  }, [records]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((item) => {
      const bucket = formatKycStatus(
        item.kycRecord.status,
        item.kycRecord.decisionNotes
      ).bucket;
      if (statusFilter !== "all" && bucket !== statusFilter) return false;
      if (!q) return true;
      return (
        (item.organization.name ?? "").toLowerCase().includes(q) ||
        item.organization.id.toLowerCase().includes(q) ||
        item.kycRecord.id.toLowerCase().includes(q) ||
        (item.kycRecord.provider ?? "").toLowerCase().includes(q) ||
        (item.kycRecord.providerReferenceId ?? "").toLowerCase().includes(q)
      );
    });
  }, [records, search, statusFilter]);

  const statusTabs: FilterTabOption<StatusFilter>[] = [
    { id: "all", label: "All", count: records.length },
    { id: "pending", label: "Pending", count: counts.pending },
    { id: "verified", label: "Verified", count: counts.verified },
    { id: "failed", label: "Failed / Action", count: counts.failed },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId
        ? filteredRows.findIndex((r) => r.kycRecord.id === selectedId)
        : -1,
    [filteredRows, selectedId]
  );

  const selectedItem =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const remindingOrgId = reminderMutation.isPending
    ? (reminderMutation.variables ?? null)
    : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-organization-kyc",
      [
        "Organization",
        "Organization ID",
        "KYC Record ID",
        "Provider",
        "Provider Reference",
        "Documents",
        "Status",
        "Submitted At",
        "Decided At",
        "Decision Notes",
      ],
      filteredRows.map(({ organization, kycRecord }) => [
        organization.name,
        organization.id,
        kycRecord.id,
        kycRecord.provider || "SumSub",
        kycRecord.providerReferenceId || "",
        kycRecord.normalizedDocuments?.length ?? 0,
        formatKycStatus(kycRecord.status, kycRecord.decisionNotes).label,
        safeFormatDate(
          kycRecord.submittedAt || kycRecord.createdAt,
          "yyyy-MM-dd HH:mm",
          ""
        ),
        safeFormatDate(kycRecord.decidedAt, "yyyy-MM-dd HH:mm", ""),
        kycRecord.decisionNotes ?? "",
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Organization KYC
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Corporate incorporation documents, SumSub references, and entity
            compliance reviews.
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
            disabled={filteredRows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* ─── Compliance Summary Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricStatCard
          label="Pending Review"
          value={counts.pending}
          sublabel="Awaiting compliance officer review"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Verified Entities"
          value={counts.verified}
          sublabel="Approved corporate accounts"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Action / Failed"
          value={counts.failed}
          sublabel="Resubmission or rejection recorded"
          icon={<AlertTriangle className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Total Submissions"
          value={data?.pagination.totalRecords ?? records.length}
          sublabel="Organization KYC dossiers"
          icon={<Building2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Status Filter Toolbar ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search organization, ID, provider, or ref…"
        tabs={statusTabs}
        activeTab={statusFilter}
        onTabChange={setStatusFilter}
      />

      {/* ─── Organization KYC Queue Table ─── */}
      <OrgKycTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        remindingOrgId={remindingOrgId}
        onSelectRecord={(item) => setSelectedId(item.kycRecord.id)}
        onSendReminder={(orgId) => reminderMutation.mutate(orgId)}
      />

      {/* ─── Slide-Over Dossier Inspector ─── */}
      <OrgKycDrawer
        summaryItem={selectedItem}
        isReminding={
          Boolean(selectedItem) &&
          remindingOrgId === selectedItem?.organization.id
        }
        onClose={() => setSelectedId(null)}
        onSendReminder={(orgId) => reminderMutation.mutate(orgId)}
        onOpenDecision={(item) => setDecisionTarget(item)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedId(filteredRows[selectedIndex - 1].kycRecord.id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedId(filteredRows[selectedIndex + 1].kycRecord.id);
          }
        }}
      />

      {/* ─── Compliance Decision Modal ─── */}
      <KycDecisionModal
        open={Boolean(decisionTarget)}
        title="Review Organization KYC"
        targetName={decisionTarget?.organization.name || "Organization"}
        isSubmitting={reviewMutation.isPending}
        onClose={() => setDecisionTarget(null)}
        onSubmitDecision={async (payload) => {
          if (!decisionTarget) return;
          await reviewMutation.mutateAsync({
            kycRecordId: decisionTarget.kycRecord.id,
            orgId: decisionTarget.organization.id,
            payload,
          });
        }}
      />
    </div>
  );
}
