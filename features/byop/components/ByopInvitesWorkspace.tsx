"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Download,
  Hash,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { useOrganizations } from "@features/organizations/hooks/use-organizations";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useAdminInviteCodes } from "../hooks/use-invite-codes";
import {
  InviteCodesTable,
  resolveInviteCodeState,
} from "../tables/InviteCodesTable";
import { InviteCodeDrawer } from "../drawers/InviteCodeDrawer";
import { InviteByopPartnerModal } from "../modals/InviteByopPartnerModal";
import { CleanupInvitationsModal } from "../modals/CleanupInvitationsModal";

type CodeFilter = "all" | "active" | "inactive";

export function ByopInvitesWorkspace() {
  const [page, setPage] = useState(1);
  const [orgFilter, setOrgFilter] = useState("");
  const [codeFilter, setCodeFilter] = useState<CodeFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [cleanupOpen, setCleanupOpen] = useState(false);
  const [referenceNowMs, setReferenceNowMs] = useState(() => Date.now());

  const { data: orgsData } = useOrganizations(1, 100);
  const { data, isLoading, isFetching, refetch } = useAdminInviteCodes({
    orgId: orgFilter || undefined,
    page,
    limit: 20,
  });

  const organizations = orgsData?.organizations ?? [];
  const rawCodes = useMemo(
    () => data?.inviteCodes ?? [],
    [data?.inviteCodes]
  );

  const stats = useMemo(() => {
    let active = 0;
    let inactive = 0;
    let totalRedemptions = 0;

    for (const c of rawCodes) {
      totalRedemptions += c.usedCount ?? 0;
      const state = resolveInviteCodeState(c, referenceNowMs).state;
      if (state === "active") active += 1;
      else inactive += 1;
    }

    return { active, inactive, totalRedemptions };
  }, [rawCodes, referenceNowMs]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rawCodes.filter((c) => {
      const state = resolveInviteCodeState(c, referenceNowMs).state;
      if (codeFilter === "active" && state !== "active") return false;
      if (codeFilter === "inactive" && state === "active") return false;
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.orgId.toLowerCase().includes(q) ||
        (c.organization?.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [codeFilter, rawCodes, referenceNowMs, search]);

  const filterTabs: FilterTabOption<CodeFilter>[] = [
    { id: "all", label: "All", count: rawCodes.length },
    { id: "active", label: "Active", count: stats.active },
    {
      id: "inactive",
      label: "Expired / Exhausted",
      count: stats.inactive,
    },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId ? filteredRows.findIndex((c) => c.id === selectedId) : -1,
    [filteredRows, selectedId]
  );

  const selectedCode =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleRefresh = () => {
    setReferenceNowMs(Date.now());
    refetch();
  };

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-byop-invite-codes",
      [
        "Invite Code",
        "Code ID",
        "Organization",
        "Organization ID",
        "Used Count",
        "Max Uses",
        "Status",
        "Created At",
        "Expires At",
      ],
      filteredRows.map((c) => [
        c.code,
        c.id,
        c.organization?.name ?? "",
        c.orgId,
        c.usedCount,
        c.maxUses ?? "Unlimited",
        resolveInviteCodeState(c, referenceNowMs).label,
        safeFormatDate(c.createdAt, "yyyy-MM-dd HH:mm", ""),
        safeFormatDate(c.expiresAt, "yyyy-MM-dd HH:mm", "Never"),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            BYOP Invite Codes
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Organization invite code ledger, redemption utilization, and expired
            invitation cleanup.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<Trash2 className="w-3.5 h-3.5 text-rose-500" />}
            onClick={() => setCleanupOpen(true)}
          >
            Purge Expired
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setInviteOpen(true)}
          >
            Invite Partner
          </Button>
        </div>
      </div>

      {/* ─── Summary Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Invite Codes"
          value={data?.pagination?.totalRecords ?? rawCodes.length}
          sublabel="Issued organization codes"
          icon={<Hash className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Active Codes"
          value={stats.active}
          sublabel="Valid for partner redemption"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Total Redemptions"
          value={stats.totalRedemptions}
          sublabel="Partners onboarded via code"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Expired / Exhausted"
          value={stats.inactive}
          sublabel="Past expiry, disabled, or full"
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search, Status Tabs & Organization Filter ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invite code, organization, or ID…"
        tabs={filterTabs}
        activeTab={codeFilter}
        onTabChange={setCodeFilter}
        rightSlot={
          <select
            aria-label="Filter by organization"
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

      {/* ─── Invite Codes Table ─── */}
      <InviteCodesTable
        rows={filteredRows}
        referenceNowMs={referenceNowMs}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectCode={(code) => setSelectedId(code.id)}
      />

      {/* ─── Slide-Over Redemption Inspector ─── */}
      <InviteCodeDrawer
        summaryCode={selectedCode}
        referenceNowMs={referenceNowMs}
        onClose={() => setSelectedId(null)}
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

      {/* ─── Modals ─── */}
      <InviteByopPartnerModal
        open={inviteOpen}
        defaultOrgId={orgFilter}
        onClose={() => setInviteOpen(false)}
      />
      <CleanupInvitationsModal
        open={cleanupOpen}
        onClose={() => setCleanupOpen(false)}
      />
    </div>
  );
}
