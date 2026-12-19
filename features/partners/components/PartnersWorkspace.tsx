"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Download,
  Link2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import {
  useByopPartners,
  useNormalPartners,
  usePartners,
  useUnmatchedPartners,
} from "../hooks/use-partners";
import { PartnersTable } from "../tables/PartnersTable";
import { PartnerQuickDrawer } from "../drawers/PartnerQuickDrawer";
import { VetPartnerModal } from "../modals/VetPartnerModal";
import { DeletePartnerModal } from "../modals/DeletePartnerModal";
import {
  formatPartnerCapacity,
  getPartnerChannel,
  getPartnerFullName,
  getPartnerUserId,
  type AccountStatusFilter,
  type CapacityFilter,
  type PartnerScopeTab,
  type VettingFilter,
} from "./partner-display";
import type { PartnerRecord } from "../types/partners.types";

function readInitialParam(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get(key);
  } catch {
    return null;
  }
}

function readInitialScope(): PartnerScopeTab {
  const raw = readInitialParam("scope");
  if (
    raw === "all" ||
    raw === "normal" ||
    raw === "unmatched" ||
    raw === "byop"
  ) {
    return raw;
  }
  return "all";
}

export function PartnersWorkspace() {
  const [scope, setScope] = useState<PartnerScopeTab>(readInitialScope);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [vettingFilter, setVettingFilter] = useState<VettingFilter>("all");
  const [statusFilter, setStatusFilter] = useState<AccountStatusFilter>("all");
  const [capacityFilter, setCapacityFilter] = useState<CapacityFilter>("all");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(() =>
    readInitialParam("inspect")
  );
  const [vetTarget, setVetTarget] = useState<PartnerRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PartnerRecord | null>(null);

  // Active paginated table query per scope
  const allListQ = usePartners(page, 20, scope === "all");
  const normalListQ = useNormalPartners(page, 20, scope === "normal");
  const unmatchedListQ = useUnmatchedPartners(page, 20, scope === "unmatched");
  const byopListQ = useByopPartners(page, 20, scope === "byop");

  // Standard page-1 queries (limit = 20) for inactive scopes keep KPI totals and tab switches instant
  const allCountQ = usePartners(1, 20, scope !== "all");
  const normalCountQ = useNormalPartners(1, 20, scope !== "normal");
  const unmatchedCountQ = useUnmatchedPartners(1, 20, scope !== "unmatched");
  const byopCountQ = useByopPartners(1, 20, scope !== "byop");

  const activeQuery =
    scope === "all"
      ? allListQ
      : scope === "normal"
        ? normalListQ
        : scope === "unmatched"
          ? unmatchedListQ
          : byopListQ;

  const partners = useMemo(
    () => activeQuery.data?.partners ?? [],
    [activeQuery.data?.partners]
  );

  const totalAll =
    scope === "all"
      ? allListQ.data?.pagination?.totalRecords
      : allCountQ.data?.pagination?.totalRecords;
  const totalNormal =
    scope === "normal"
      ? normalListQ.data?.pagination?.totalRecords
      : normalCountQ.data?.pagination?.totalRecords;
  const totalUnmatched =
    scope === "unmatched"
      ? unmatchedListQ.data?.pagination?.totalRecords
      : unmatchedCountQ.data?.pagination?.totalRecords;
  const totalByop =
    scope === "byop"
      ? byopListQ.data?.pagination?.totalRecords
      : byopCountQ.data?.pagination?.totalRecords;

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((record) => {
      const vetted = Boolean(record.partnerProfile?.isVetted);
      if (vettingFilter === "vetted" && !vetted) return false;
      if (vettingFilter === "pending" && vetted) return false;

      const active = Boolean(record.user?.isActive);
      if (statusFilter === "active" && !active) return false;
      if (statusFilter === "inactive" && active) return false;

      if (
        capacityFilter !== "all" &&
        record.partnerProfile?.capacity !== capacityFilter
      ) {
        return false;
      }

      if (!q) return true;
      const name = getPartnerFullName(record).toLowerCase();
      const email = (record.user?.email ?? "").toLowerCase();
      const location = (record.partnerProfile?.location ?? "").toLowerCase();
      const industries = (record.partnerProfile?.industries ?? [])
        .join(" ")
        .toLowerCase();
      const niches = (record.partnerProfile?.niches ?? [])
        .join(" ")
        .toLowerCase();

      return (
        name.includes(q) ||
        email.includes(q) ||
        location.includes(q) ||
        industries.includes(q) ||
        niches.includes(q) ||
        getPartnerUserId(record).toLowerCase().includes(q)
      );
    });
  }, [partners, search, vettingFilter, statusFilter, capacityFilter]);

  const scopeTabs: FilterTabOption<PartnerScopeTab>[] = [
    { id: "all", label: "All Partners", count: totalAll },
    { id: "normal", label: "BRDGR Network", count: totalNormal },
    { id: "unmatched", label: "Match-Ready", count: totalUnmatched },
    { id: "byop", label: "BYOP Partners", count: totalByop },
  ];

  const hasSecondaryFilters =
    vettingFilter !== "all" ||
    statusFilter !== "all" ||
    capacityFilter !== "all";

  const selectedIndex = useMemo(
    () =>
      selectedUserId
        ? filteredRows.findIndex((r) => getPartnerUserId(r) === selectedUserId)
        : -1,
    [filteredRows, selectedUserId]
  );

  const selectedPartner: PartnerRecord | null =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleScopeChange = (nextScope: PartnerScopeTab) => {
    setScope(nextScope);
    setPage(1);
    setSelectedUserId(null);
  };

  const handleResetFilters = () => {
    setVettingFilter("all");
    setStatusFilter("all");
    setCapacityFilter("all");
  };

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      `brdgr-partners-${scope}`,
      [
        "Partner User ID",
        "Name",
        "Email",
        "Channel",
        "Location",
        "Industries",
        "Capacity",
        "Years Experience",
        "Vetting State",
        "Account Status",
        "Joined",
      ],
      filteredRows.map((r) => [
        getPartnerUserId(r),
        getPartnerFullName(r),
        r.user?.email || r.partnerProfile?.contactEmail || "",
        getPartnerChannel(r).label,
        r.partnerProfile?.location || "",
        (r.partnerProfile?.industries ?? []).join(" | "),
        formatPartnerCapacity(r.partnerProfile?.capacity),
        String(r.partnerProfile?.yearsExperience ?? 0),
        r.partnerProfile?.isVetted ? "Vetted" : "Pending Vetting",
        r.user?.isActive ? "Active" : "Inactive",
        safeFormatDate(
          r.user?.createdAt || r.partnerProfile?.createdAt,
          "yyyy-MM-dd",
          ""
        ),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Partners & Vetting
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review BRDGR network partners, client-invited BYOP partners,
            eligibility gates, and vetting approvals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={activeQuery.isFetching && !activeQuery.isLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => activeQuery.refetch()}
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
          <Link
            href="/byop/relationships"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <Link2 className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            BYOP Network
          </Link>
          <Link
            href="/kyc/partners"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Partner KYC
          </Link>
        </div>
      </div>

      {/* ─── 4-Card KPI Summary Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Partners"
          value={totalAll ?? 0}
          sublabel="All onboarded partner accounts"
          icon={<Users className="w-4 h-4" />}
          isLoading={
            scope === "all" ? allListQ.isLoading : allCountQ.isLoading
          }
        />
        <MetricStatCard
          label="BRDGR Network"
          value={totalNormal ?? 0}
          sublabel="Marketplace-sourced partners"
          icon={<ShieldCheck className="w-4 h-4" />}
          isLoading={
            scope === "normal" ? normalListQ.isLoading : normalCountQ.isLoading
          }
        />
        <MetricStatCard
          label="Match-Ready"
          value={totalUnmatched ?? 0}
          sublabel="Vetted partners ready for campaigns"
          icon={<Sparkles className="w-4 h-4" />}
          isLoading={
            scope === "unmatched"
              ? unmatchedListQ.isLoading
              : unmatchedCountQ.isLoading
          }
        />
        <MetricStatCard
          label="BYOP Partners"
          value={totalByop ?? 0}
          sublabel="Client-invited ecosystem partners"
          icon={<Link2 className="w-4 h-4" />}
          isLoading={
            scope === "byop" ? byopListQ.isLoading : byopCountQ.isLoading
          }
        />
      </div>

      {/* ─── Scope Tabs, Search & Secondary Filters ─── */}
      <div className="space-y-3">
        <FilterToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Filter current page by name, email, location, or industry…"
          tabs={scopeTabs}
          activeTab={scope}
          onTabChange={handleScopeChange}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by vetting state"
            value={vettingFilter}
            onChange={(e) => setVettingFilter(e.target.value as VettingFilter)}
            className="h-8 rounded-xl border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25"
          >
            <option value="all">Vetting: All</option>
            <option value="vetted">Vetted Only</option>
            <option value="pending">Pending Vetting</option>
          </select>

          <select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as AccountStatusFilter)
            }
            className="h-8 rounded-xl border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25"
          >
            <option value="all">Status: All</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <select
            aria-label="Filter by partner capacity"
            value={capacityFilter}
            onChange={(e) => setCapacityFilter(e.target.value as CapacityFilter)}
            className="h-8 rounded-xl border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25"
          >
            <option value="all">Capacity: All</option>
            <option value="full_time">Full-Time</option>
            <option value="part_time">Part-Time</option>
          </select>

          {hasSecondaryFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="w-3 h-3" />}
              onClick={handleResetFilters}
            >
              Reset Filters
            </Button>
          )}
        </div>
      </div>

      {/* ─── Partners Directory Table ─── */}
      <PartnersTable
        rows={filteredRows}
        scope={scope}
        isLoading={activeQuery.isLoading}
        pagination={activeQuery.data?.pagination}
        onPageChange={setPage}
        selectedId={selectedPartner ? getPartnerUserId(selectedPartner) : selectedUserId}
        onSelectPartner={(record) => setSelectedUserId(getPartnerUserId(record))}
        onVetRequest={(record) => setVetTarget(record)}
      />

      {/* ─── Quick Inspector Drawer ─── */}
      <PartnerQuickDrawer
        partner={selectedPartner}
        onClose={() => setSelectedUserId(null)}
        onVetRequest={(record) => setVetTarget(record)}
        onDeleteRequest={(record) => setDeleteTarget(record)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedUserId(getPartnerUserId(filteredRows[selectedIndex - 1]));
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedUserId(getPartnerUserId(filteredRows[selectedIndex + 1]));
          }
        }}
      />

      {/* ─── Vetting Decision Modal ─── */}
      <VetPartnerModal
        partner={vetTarget}
        onClose={() => setVetTarget(null)}
      />

      {/* ─── Delete Partner Confirmation Modal ─── */}
      <DeletePartnerModal
        partner={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={(deletedId) => {
          if (selectedUserId === deletedId) {
            setSelectedUserId(null);
          }
        }}
      />
    </div>
  );
}
