"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Download,
  Handshake,
  Link2,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { useOrganizations } from "@features/organizations/hooks/use-organizations";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useByopAnalytics } from "../hooks/use-byop-analytics";
import { useByopRelationships } from "../hooks/use-byop-relationships";
import {
  ByopRelationshipsTable,
  getByopPartnerName,
  isByopRelationshipActive,
} from "../tables/ByopRelationshipsTable";
import { ByopRelationshipDrawer } from "../drawers/ByopRelationshipDrawer";
import { InviteByopPartnerModal } from "../modals/InviteByopPartnerModal";
import { CleanupInvitationsModal } from "../modals/CleanupInvitationsModal";

type StandingFilter = "all" | "active" | "inactive";

export function ByopRelationshipsWorkspace() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [orgFilter, setOrgFilter] = useState("");
  const [standingFilter, setStandingFilter] = useState<StandingFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [cleanupOpen, setCleanupOpen] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(id);
  }, [searchInput]);

  const { data: analytics, isLoading: isLoadingAnalytics } = useByopAnalytics();
  const { data: orgsData } = useOrganizations(1, 100);
  const { data, isLoading } = useByopRelationships({
    page,
    limit: 20,
    search: debouncedSearch,
    clientOrgId: orgFilter,
  });

  const organizations = orgsData?.organizations ?? [];
  const rawRecords = useMemo(() => data?.records ?? [], [data?.records]);

  const counts = useMemo(() => {
    let active = 0;
    let inactive = 0;
    for (const r of rawRecords) {
      if (isByopRelationshipActive(r)) active += 1;
      else inactive += 1;
    }
    return { active, inactive };
  }, [rawRecords]);

  const filteredRows = useMemo(() => {
    if (standingFilter === "all") return rawRecords;
    return rawRecords.filter((r) =>
      standingFilter === "active"
        ? isByopRelationshipActive(r)
        : !isByopRelationshipActive(r)
    );
  }, [rawRecords, standingFilter]);

  const standingTabs: FilterTabOption<StandingFilter>[] = [
    { id: "all", label: "All", count: rawRecords.length },
    { id: "active", label: "Active", count: counts.active },
    { id: "inactive", label: "Inactive", count: counts.inactive },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedId
        ? filteredRows.findIndex((r) => r.relationshipId === selectedId)
        : -1,
    [filteredRows, selectedId]
  );

  const selectedRelationship =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-byop-relationships",
      [
        "Relationship ID",
        "Partner Name",
        "Partner Email",
        "Client Organization",
        "Organization ID",
        "Standing",
        "Linked Since",
        "Updated At",
      ],
      filteredRows.map((r) => [
        r.relationshipId,
        getByopPartnerName(r),
        r.partner?.email ?? "",
        r.clientOrganization?.name ?? "",
        r.clientOrganization?.id ?? r.clientOrgId ?? "",
        isByopRelationshipActive(r) ? "Active" : "Inactive",
        safeFormatDate(r.createdAt, "yyyy-MM-dd HH:mm", ""),
        safeFormatDate(r.updatedAt, "yyyy-MM-dd HH:mm", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            BYOP Relationships
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Direct Bring-Your-Own-Partner bindings between client organizations
            and external partners.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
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

      {/* ─── BYOP Ecosystem Analytics Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricStatCard
          label="Total Relationships"
          value={
            analytics?.totalRelationships ??
            data?.pagination.totalRecords ??
            rawRecords.length
          }
          sublabel="Client-brought partner bindings"
          icon={<Link2 className="w-4 h-4" />}
          isLoading={isLoadingAnalytics && isLoading}
        />
        <MetricStatCard
          label="Active BYOP Partners"
          value={analytics?.activePartners ?? counts.active}
          sublabel="Currently active partner accounts"
          icon={<Handshake className="w-4 h-4" />}
          isLoading={isLoadingAnalytics}
        />
        <MetricStatCard
          label="Linked Organizations"
          value={analytics?.linkedOrganizations ?? 0}
          sublabel="Clients operating BYOP programs"
          icon={<Building2 className="w-4 h-4" />}
          isLoading={isLoadingAnalytics}
        />
      </div>

      {/* ─── Search, Standing Tabs & Organization Filter ─── */}
      <FilterToolbar
        searchValue={searchInput}
        onSearchChange={setSearchInput}
        searchPlaceholder="Search partner name, email, or organization…"
        tabs={standingTabs}
        activeTab={standingFilter}
        onTabChange={setStandingFilter}
        rightSlot={
          <select
            aria-label="Filter by client organization"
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

      {/* ─── Relationships Table ─── */}
      <ByopRelationshipsTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedId}
        onSelectRelationship={(rel) => setSelectedId(rel.relationshipId)}
      />

      {/* ─── Slide-Over Inspector ─── */}
      <ByopRelationshipDrawer
        summaryRelationship={selectedRelationship}
        onClose={() => setSelectedId(null)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedId(filteredRows[selectedIndex - 1].relationshipId);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedId(filteredRows[selectedIndex + 1].relationshipId);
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
