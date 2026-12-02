"use client";

import { useMemo, useState } from "react";
import {
  Download,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useStaff } from "../hooks/use-staff";
import {
  StaffTable,
  formatStaffRole,
  getStaffFullName,
} from "../tables/StaffTable";
import { StaffDetailDrawer } from "../drawers/StaffDetailDrawer";
import { CreateStaffModal } from "../modals/CreateStaffModal";
import type { StaffMember, StaffRole } from "../types/staff.types";

type RoleFilter = "all" | StaffRole;

function readInitialInspectId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get("inspect");
  } catch {
    return null;
  }
}

export function StaffDirectoryWorkspace() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(
    readInitialInspectId
  );
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading } = useStaff(page, 20);
  const allStaff = useMemo(() => data?.staff ?? [], [data?.staff]);

  const roleCounts = useMemo(() => {
    let superAdmin = 0;
    let opsAdmin = 0;
    let admin = 0;
    let active = 0;

    for (const m of allStaff) {
      if (m.isActive) active += 1;
      const r = (m.staffRole ?? m.role ?? "admin").toLowerCase();
      if (r === "super_admin") superAdmin += 1;
      else if (r === "ops_admin") opsAdmin += 1;
      else admin += 1;
    }

    return { superAdmin, opsAdmin, admin, active };
  }, [allStaff]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allStaff.filter((m) => {
      const normalizedRole = (
        m.staffRole ??
        m.role ??
        "admin"
      ).toLowerCase() as StaffRole;
      if (roleFilter !== "all" && normalizedRole !== roleFilter) {
        return false;
      }
      if (!q) return true;
      const fullName = getStaffFullName(m).toLowerCase();
      return fullName.includes(q) || m.email.toLowerCase().includes(q);
    });
  }, [allStaff, roleFilter, search]);

  const roleTabs: FilterTabOption<RoleFilter>[] = [
    { id: "all", label: "All", count: allStaff.length },
    { id: "super_admin", label: "Super Admin", count: roleCounts.superAdmin },
    { id: "ops_admin", label: "Ops Admin", count: roleCounts.opsAdmin },
    { id: "admin", label: "Admin", count: roleCounts.admin },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedMemberId
        ? filteredRows.findIndex(
            (m) =>
              m.id === selectedMemberId || m.staffRecordId === selectedMemberId
          )
        : -1,
    [filteredRows, selectedMemberId]
  );

  const selectedSummary: StaffMember | null =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-staff-directory",
      [
        "Name",
        "Email",
        "Role",
        "Status",
        "Email Verified",
        "Last Sign-In",
        "Joined",
      ],
      filteredRows.map((m) => [
        getStaffFullName(m),
        m.email,
        formatStaffRole(m).label,
        m.isActive ? "Active" : "Inactive",
        m.emailVerifiedAt
          ? safeFormatDate(m.emailVerifiedAt, "yyyy-MM-dd HH:mm", "")
          : "Pending",
        m.lastLoginAt
          ? safeFormatDate(m.lastLoginAt, "yyyy-MM-dd HH:mm", "")
          : "Never",
        safeFormatDate(m.createdAt, "yyyy-MM-dd", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Admin Directory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Internal BRDGR administrators, operational reviewers, and governance
            role assignments.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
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
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => setCreateOpen(true)}
          >
            Provision Staff
          </Button>
        </div>
      </div>

      {/* ─── Summary Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricStatCard
          label="Total Staff"
          value={data?.pagination.totalRecords ?? allStaff.length}
          sublabel="Provisioned internal accounts"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Active Accounts"
          value={roleCounts.active}
          sublabel="Enabled for console sign-in"
          icon={<UserCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Super Admins"
          value={roleCounts.superAdmin}
          sublabel="Governance & approval keyholders"
          tooltip="Super Admins can provision staff, review maker-checker pending changes, and inspect database seed history."
          icon={<ShieldCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Role Filter Toolbar ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search staff by name or email…"
        tabs={roleTabs}
        activeTab={roleFilter}
        onTabChange={setRoleFilter}
      />

      {/* ─── Directory Table ─── */}
      <StaffTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={setPage}
        selectedId={selectedSummary?.id ?? selectedMemberId}
        onSelectMember={(member) => setSelectedMemberId(member.id)}
      />

      {/* ─── Right Slide-Over Detail Inspector ─── */}
      <StaffDetailDrawer
        summaryMember={selectedSummary}
        inspectStaffId={selectedMemberId}
        onClose={() => setSelectedMemberId(null)}
        hasPrev={selectedIndex > 0}
        hasNext={selectedIndex >= 0 && selectedIndex < filteredRows.length - 1}
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedMemberId(filteredRows[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedMemberId(filteredRows[selectedIndex + 1].id);
          }
        }}
      />

      {/* ─── Provision Staff Modal ─── */}
      <CreateStaffModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
