"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Download,
  Landmark,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useOrganizations } from "../hooks/use-organizations";
import { OrganizationsTable } from "../tables/OrganizationsTable";
import { OrganizationQuickDrawer } from "../drawers/OrganizationQuickDrawer";
import { UpdateOrgStatusModal } from "../modals/UpdateOrgStatusModal";
import {
  formatOrganizationCategory,
  getOrganizationOwnerName,
  normalizeCompanyType,
  type OrgCategoryTab,
  type OrgStatusFilter,
  type OrgVerificationFilter,
} from "./org-display";
import type { OrganizationRecord } from "../types/organizations.types";

function readInitialInspectId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get("inspect");
  } catch {
    return null;
  }
}

export function OrganizationsWorkspace() {
  const [page, setPage] = useState(1);
  const [categoryTab, setCategoryTab] = useState<OrgCategoryTab>("all");
  const [statusFilter, setStatusFilter] = useState<OrgStatusFilter>("all");
  const [verificationFilter, setVerificationFilter] =
    useState<OrgVerificationFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(
    readInitialInspectId
  );
  const [editingRecord, setEditingRecord] = useState<OrganizationRecord | null>(
    null
  );

  const { data, isLoading, isFetching, refetch } = useOrganizations(page, 20);
  const organizations = useMemo(
    () => data?.organizations ?? [],
    [data?.organizations]
  );

  const counts = useMemo(() => {
    let broker = 0;
    let propFirm = 0;
    let other = 0;
    let verified = 0;

    for (const rec of organizations) {
      const bucket = normalizeCompanyType(rec.organization?.companyType);
      if (bucket === "broker") broker += 1;
      else if (bucket === "prop_firm") propFirm += 1;
      else other += 1;

      if (rec.organization?.isVerified) verified += 1;
    }

    return { broker, propFirm, other, verified };
  }, [organizations]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return organizations.filter((rec) => {
      const org = rec.organization;
      const bucket = normalizeCompanyType(org?.companyType);
      if (categoryTab !== "all" && bucket !== categoryTab) return false;

      if (statusFilter === "active" && !org?.isActive) return false;
      if (statusFilter === "inactive" && org?.isActive) return false;

      if (verificationFilter === "verified" && !org?.isVerified) return false;
      if (verificationFilter === "unverified" && org?.isVerified) return false;

      if (!q) return true;
      const ownerName = getOrganizationOwnerName(rec.owner).toLowerCase();
      return (
        (org.name ?? "").toLowerCase().includes(q) ||
        (org.email ?? "").toLowerCase().includes(q) ||
        (org.legalEntityName ?? "").toLowerCase().includes(q) ||
        (org.country ?? "").toLowerCase().includes(q) ||
        (org.regulatoryInfo?.regulator ?? "").toLowerCase().includes(q) ||
        ownerName.includes(q) ||
        (rec.owner?.email ?? "").toLowerCase().includes(q) ||
        org.id.toLowerCase().includes(q)
      );
    });
  }, [organizations, categoryTab, statusFilter, verificationFilter, search]);

  const categoryTabs: FilterTabOption<OrgCategoryTab>[] = [
    { id: "all", label: "All Organizations", count: organizations.length },
    { id: "broker", label: "Brokers", count: counts.broker },
    { id: "prop_firm", label: "Prop Firms", count: counts.propFirm },
    { id: "other", label: "Other Entities", count: counts.other },
  ];

  const hasSecondaryFilters =
    statusFilter !== "all" || verificationFilter !== "all";

  const selectedIndex = useMemo(
    () =>
      selectedOrgId
        ? filteredRows.findIndex((r) => r.organization.id === selectedOrgId)
        : -1,
    [filteredRows, selectedOrgId]
  );

  const selectedSummary: OrganizationRecord | null =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-organizations",
      [
        "Organization ID",
        "Name",
        "Legal Entity",
        "Email",
        "Category",
        "Country",
        "Regulator",
        "Status",
        "KYC Verified",
        "Owner Name",
        "Owner Email",
        "Created",
      ],
      filteredRows.map(({ organization: o, owner }) => [
        o.id,
        o.name,
        o.legalEntityName ?? "",
        o.email ?? "",
        formatOrganizationCategory(o.companyType).label,
        o.country ?? "",
        o.regulatoryInfo?.regulator ?? "",
        o.isActive ? "Active" : "Suspended",
        o.isVerified ? "Verified" : "Unverified",
        getOrganizationOwnerName(owner),
        owner?.email ?? "",
        safeFormatDate(o.createdAt, "yyyy-MM-dd", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Organizations Directory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Corporate brokerage and prop-firm entities, regulatory standing, and
            signatory ownership.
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
            variant="outline"
            size="sm"
            disabled={filteredRows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
          <Link
            href="/clients"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <Users className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            Clients
          </Link>
          <Link
            href="/kyc/organizations"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Org KYC
          </Link>
        </div>
      </div>

      {/* ─── 4-Card KPI Summary Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Organizations"
          value={data?.pagination.totalRecords ?? organizations.length}
          sublabel="Registered corporate entities"
          icon={<Building2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Brokerages (Page)"
          value={counts.broker}
          sublabel="Multi-asset broker entities"
          icon={<Landmark className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Prop Firms (Page)"
          value={counts.propFirm}
          sublabel="Funded trading programs"
          icon={<TrendingUp className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="KYC Verified (Page)"
          value={counts.verified}
          sublabel="Approved compliance standing"
          icon={<ShieldCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Category Tabs, Search & Compliance Filters ─── */}
      <div className="space-y-3">
        <FilterToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search organizations by name, email, country, regulator, or owner…"
          tabs={categoryTabs}
          activeTab={categoryTab}
          onTabChange={setCategoryTab}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter by operational status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as OrgStatusFilter)
            }
            className="h-8 rounded-xl border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25"
          >
            <option value="all">Status: All</option>
            <option value="active">Active Only</option>
            <option value="inactive">Suspended Only</option>
          </select>

          <select
            aria-label="Filter by KYC verification standing"
            value={verificationFilter}
            onChange={(e) =>
              setVerificationFilter(e.target.value as OrgVerificationFilter)
            }
            className="h-8 rounded-xl border border-border bg-card px-2.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25"
          >
            <option value="all">Verification: All</option>
            <option value="verified">KYC Verified</option>
            <option value="unverified">Unverified</option>
          </select>

          {hasSecondaryFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              leftIcon={<RotateCcw className="w-3 h-3" />}
              onClick={() => {
                setStatusFilter("all");
                setVerificationFilter("all");
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      </div>

      {/* ─── Organizations Table ─── */}
      <OrganizationsTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          setSelectedOrgId(null);
        }}
        selectedId={selectedSummary?.organization.id ?? selectedOrgId}
        onSelectOrganization={(record) =>
          setSelectedOrgId(record.organization.id)
        }
        onEditStatus={(record) => setEditingRecord(record)}
      />

      {/* ─── Slide-Over Organization Inspector ─── */}
      <OrganizationQuickDrawer
        summaryRecord={selectedSummary}
        inspectOrgId={selectedOrgId}
        onClose={() => setSelectedOrgId(null)}
        onEditStatus={(record) => setEditingRecord(record)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedOrgId(filteredRows[selectedIndex - 1].organization.id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedOrgId(filteredRows[selectedIndex + 1].organization.id);
          }
        }}
      />

      {/* ─── Update Organization Status & KYC Modal ─── */}
      <UpdateOrgStatusModal
        record={editingRecord}
        onClose={() => setEditingRecord(null)}
      />
    </div>
  );
}
