"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  UserCheck,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import {
  usePartnerKycList,
  useReviewPartnerKyc,
  useSendPartnerKycReminder,
} from "../hooks/use-partner-kyc";
import { formatKycStatus, type KycStatusBucket } from "../tables/OrgKycTable";
import {
  PartnerKycTable,
  getPartnerKycFullName,
} from "../tables/PartnerKycTable";
import { PartnerKycDrawer } from "../drawers/PartnerKycDrawer";
import { KycDecisionModal } from "../modals/KycDecisionModal";
import type { PartnerKycRecord } from "../types/partner-kyc.types";

type StatusFilter = "all" | KycStatusBucket;

export function PartnerKycWorkspace() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decisionTarget, setDecisionTarget] =
    useState<PartnerKycRecord | null>(null);

  const { data, isLoading, isFetching, refetch } = usePartnerKycList(page, 20);
  const reviewMutation = useReviewPartnerKyc();
  const reminderMutation = useSendPartnerKycReminder();

  const records = useMemo(() => data?.records ?? [], [data?.records]);

  const counts = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let failed = 0;
    for (const r of records) {
      const bucket = formatKycStatus(r.status, r.decisionNotes).bucket;
      if (bucket === "pending") pending += 1;
      else if (bucket === "verified") verified += 1;
      else failed += 1;
    }
    return { pending, verified, failed };
  }, [records]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const bucket = formatKycStatus(r.status, r.decisionNotes).bucket;
      if (statusFilter !== "all" && bucket !== statusFilter) return false;
      if (!q) return true;
      const fullName = getPartnerKycFullName(r).toLowerCase();
      return (
        fullName.includes(q) ||
        (r.partnerUser?.email ?? "").toLowerCase().includes(q) ||
        (r.partnerUser?.id ?? "").toLowerCase().includes(q) ||
        r.kycRecordId.toLowerCase().includes(q) ||
        (r.provider ?? "").toLowerCase().includes(q) ||
        (r.providerReferenceId ?? "").toLowerCase().includes(q)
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
        ? filteredRows.findIndex((r) => r.kycRecordId === selectedId)
        : -1,
    [filteredRows, selectedId]
  );

  const selectedRecord =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const remindingUserId = useMemo(() => {
    if (!reminderMutation.isPending || !reminderMutation.variables) return null;
    const v = reminderMutation.variables;
    return typeof v === "string" ? v : v.partnerUserId;
  }, [reminderMutation.isPending, reminderMutation.variables]);

  const triggerReminder = (record: PartnerKycRecord) => {
    if (!record.partnerUser?.id) return;
    reminderMutation.mutate({
      partnerUserId: record.partnerUser.id,
      partnerProfileId: record.partnerProfile?.id,
      kycRecordId: record.kycRecordId,
    });
  };

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-partner-kyc",
      [
        "Partner Name",
        "Email",
        "Partner User ID",
        "KYC Record ID",
        "Provider",
        "Provider Reference",
        "Documents",
        "Status",
        "Submitted At",
        "Decided At",
        "Decision Notes",
      ],
      filteredRows.map((r) => [
        getPartnerKycFullName(r),
        r.partnerUser?.email ?? "",
        r.partnerUser?.id ?? "",
        r.kycRecordId,
        r.provider || "SumSub",
        r.providerReferenceId || "",
        r.normalizedDocuments?.length ?? 0,
        formatKycStatus(r.status, r.decisionNotes).label,
        safeFormatDate(
          r.submittedAt || r.createdAt,
          "yyyy-MM-dd HH:mm",
          ""
        ),
        safeFormatDate(r.decidedAt, "yyyy-MM-dd HH:mm", ""),
        r.decisionNotes ?? "",
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Partner KYC
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Individual partner identity scans, provider verification references,
            and compliance sign-off.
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
          sublabel="Awaiting identity verification"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Verified Partners"
          value={counts.verified}
          sublabel="Identity-cleared partners"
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
          sublabel="Partner KYC dossiers"
          icon={<UserCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Status Filter Toolbar ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search partner name, email, ID, or provider ref…"
        tabs={statusTabs}
        activeTab={statusFilter}
        onTabChange={setStatusFilter}
      />

      {/* ─── Partner KYC Queue Table ─── */}
      <PartnerKycTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        remindingUserId={remindingUserId}
        onSelectRecord={(r) => setSelectedId(r.kycRecordId)}
        onSendReminder={triggerReminder}
      />

      {/* ─── Slide-Over Dossier Inspector ─── */}
      <PartnerKycDrawer
        summaryRecord={selectedRecord}
        isReminding={
          Boolean(selectedRecord?.partnerUser?.id) &&
          remindingUserId === selectedRecord?.partnerUser?.id
        }
        onClose={() => setSelectedId(null)}
        onSendReminder={triggerReminder}
        onOpenDecision={(r) => setDecisionTarget(r)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedId(filteredRows[selectedIndex - 1].kycRecordId);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedId(filteredRows[selectedIndex + 1].kycRecordId);
          }
        }}
      />

      {/* ─── Compliance Decision Modal ─── */}
      <KycDecisionModal
        open={Boolean(decisionTarget)}
        title="Review Partner KYC"
        targetName={
          decisionTarget ? getPartnerKycFullName(decisionTarget) : "Partner"
        }
        isSubmitting={reviewMutation.isPending}
        onClose={() => setDecisionTarget(null)}
        onSubmitDecision={async (payload) => {
          if (!decisionTarget) return;
          await reviewMutation.mutateAsync({
            kycRecordId: decisionTarget.kycRecordId,
            payload,
          });
        }}
      />
    </div>
  );
}
