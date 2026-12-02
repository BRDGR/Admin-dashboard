"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Download,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useClients } from "../hooks/use-clients";
import { ClientsTable } from "../tables/ClientsTable";
import { ClientDetailDrawer } from "../drawers/ClientDetailDrawer";
import { DeleteClientModal } from "../modals/DeleteClientModal";
import {
  getClientFullName,
  getClientJurisdiction,
  getClientUserId,
  type ClientFilterTab,
} from "./client-display";
import type { AdminClientRecord } from "../types/clients.types";

function readInitialInspectId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get("inspect");
  } catch {
    return null;
  }
}

export function ClientsWorkspace() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<ClientFilterTab>("all");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(
    readInitialInspectId
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminClientRecord | null>(
    null
  );

  const { data, isLoading, isFetching, refetch } = useClients(page, 20);
  const clients = useMemo(() => data?.clients ?? [], [data?.clients]);

  const counts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    let withCompany = 0;
    let withoutCompany = 0;
    let verified = 0;

    for (const c of clients) {
      if (c.user?.isActive) active += 1;
      else inactive += 1;

      if (c.organization) {
        withCompany += 1;
        if (c.organization.isVerified) verified += 1;
      } else {
        withoutCompany += 1;
      }
    }

    return { active, inactive, withCompany, withoutCompany, verified };
  }, [clients]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (filterTab === "active" && !c.user?.isActive) return false;
      if (filterTab === "inactive" && c.user?.isActive) return false;
      if (filterTab === "with_company" && !c.organization) return false;
      if (filterTab === "without_company" && c.organization) return false;
      if (filterTab === "verified" && !c.organization?.isVerified) return false;

      if (!q) return true;
      const name = getClientFullName(c).toLowerCase();
      const email = (c.user?.email ?? "").toLowerCase();
      const orgName = (c.organization?.name ?? "").toLowerCase();
      const companyType = (c.organization?.companyType ?? "").toLowerCase();
      const country = getClientJurisdiction(c).toLowerCase();

      return (
        name.includes(q) ||
        email.includes(q) ||
        orgName.includes(q) ||
        companyType.includes(q) ||
        country.includes(q) ||
        getClientUserId(c).toLowerCase().includes(q)
      );
    });
  }, [clients, filterTab, search]);

  const filterTabs: FilterTabOption<ClientFilterTab>[] = [
    { id: "all", label: "All", count: clients.length },
    { id: "active", label: "Active", count: counts.active },
    { id: "inactive", label: "Inactive", count: counts.inactive },
    { id: "with_company", label: "With Company", count: counts.withCompany },
    { id: "without_company", label: "Unlinked", count: counts.withoutCompany },
    { id: "verified", label: "Verified KYC", count: counts.verified },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedClientId
        ? filteredRows.findIndex((c) => getClientUserId(c) === selectedClientId)
        : -1,
    [filteredRows, selectedClientId]
  );

  const selectedSummary: AdminClientRecord | null =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-clients",
      [
        "Client User ID",
        "Name",
        "Email",
        "Corporate Entity",
        "Entity Type",
        "Jurisdiction",
        "Entity Verified",
        "Email Verified",
        "Account Status",
        "Joined",
      ],
      filteredRows.map((c) => [
        getClientUserId(c),
        getClientFullName(c),
        c.user?.email ?? "",
        c.organization?.name ?? "Unlinked",
        c.organization?.companyType ?? "",
        getClientJurisdiction(c),
        c.organization?.isVerified ? "Verified" : "Pending",
        c.user?.emailVerifiedAt ? "Verified" : "Unverified",
        c.user?.isActive ? "Active" : "Inactive",
        safeFormatDate(c.user?.createdAt || c.createdAt, "yyyy-MM-dd", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Clients Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Registered client signatories, linked corporate entities, and KYC
            verification standing.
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
            href="/kyc/organizations"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            Org KYC
          </Link>
          <Link
            href="/organizations"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
          >
            <Building2 className="w-3.5 h-3.5" />
            Organizations
          </Link>
        </div>
      </div>

      {/* ─── 4-Card KPI Summary Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Clients"
          value={data?.pagination.totalRecords ?? clients.length}
          sublabel="Registered client accounts"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Active (This Page)"
          value={counts.active}
          sublabel="Enabled signatory accounts"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Corporate Entities"
          value={counts.withCompany}
          sublabel="Linked to an organization"
          icon={<Building2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Verified Entities"
          value={counts.verified}
          sublabel="KYC-approved organizations"
          icon={<ShieldCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Filter Tabs ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search clients by name, email, organization, type, or country…"
        tabs={filterTabs}
        activeTab={filterTab}
        onTabChange={setFilterTab}
      />

      {/* ─── Clients Table ─── */}
      <ClientsTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          setSelectedClientId(null);
        }}
        selectedId={
          selectedSummary ? getClientUserId(selectedSummary) : selectedClientId
        }
        onSelectClient={(client) =>
          setSelectedClientId(getClientUserId(client))
        }
      />

      {/* ─── Slide-Over Client & Multi-Org Drawer ─── */}
      <ClientDetailDrawer
        summaryClient={selectedSummary}
        inspectClientId={selectedClientId}
        onClose={() => setSelectedClientId(null)}
        onDeleteRequest={(client) => setDeleteTarget(client)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedClientId(
              getClientUserId(filteredRows[selectedIndex - 1])
            );
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedClientId(
              getClientUserId(filteredRows[selectedIndex + 1])
            );
          }
        }}
      />

      {/* ─── Client Removal Modal ─── */}
      <DeleteClientModal
        client={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={(deletedId) => {
          if (selectedClientId === deletedId) {
            setSelectedClientId(null);
          }
        }}
      />
    </div>
  );
}
