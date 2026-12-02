"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Download,
  RefreshCw,
  Shield,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useUsers } from "../hooks/use-users";
import { UsersTable } from "../tables/UsersTable";
import { UserQuickDrawer } from "../drawers/UserQuickDrawer";
import { DeleteUserModal } from "../modals/DeleteUserModal";
import {
  formatUserRole,
  getUserFullName,
  isDeletableUser,
  type UserRoleBucket,
} from "./user-display";
import type { AdminUser } from "../types/users.types";

function readInitialInspectId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return new URLSearchParams(window.location.search).get("inspect");
  } catch {
    return null;
  }
}

export function UsersWorkspace() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRoleBucket>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inspectedId, setInspectedId] = useState<string | null>(
    readInitialInspectId
  );
  const [deleteTargets, setDeleteTargets] = useState<AdminUser[] | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    setSelectedIds([]);
  };

  const { data, isLoading, isFetching, refetch } = useUsers(
    page,
    20,
    debouncedSearch
  );
  const users = useMemo(() => data?.users ?? [], [data?.users]);

  const pageStats = useMemo(() => {
    let active = 0;
    let verified = 0;
    let partner = 0;
    let client = 0;
    let staff = 0;

    for (const u of users) {
      if (u.isActive) active += 1;
      if (u.emailVerifiedAt) verified += 1;
      const { bucket } = formatUserRole(u.role);
      if (bucket === "partner") partner += 1;
      else if (bucket === "client") client += 1;
      else staff += 1;
    }

    return { active, verified, partner, client, staff };
  }, [users]);

  const filteredRows = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return users.filter((u) => {
      const { bucket } = formatUserRole(u.role);
      if (roleFilter !== "all" && bucket !== roleFilter) {
        return false;
      }
      if (!q) return true;
      const fullName = getUserFullName(u).toLowerCase();
      return (
        fullName.includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        (u.role ?? "").toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
      );
    });
  }, [users, roleFilter, searchInput]);

  const roleTabs: FilterTabOption<UserRoleBucket>[] = [
    { id: "all", label: "All", count: users.length },
    { id: "partner", label: "Partners", count: pageStats.partner },
    { id: "client", label: "Clients", count: pageStats.client },
    { id: "staff", label: "Admins & Staff", count: pageStats.staff },
  ];

  const selectedDeletableUsers = useMemo(() => {
    const selectedSet = new Set(selectedIds);
    return filteredRows.filter(
      (u) => isDeletableUser(u) && selectedSet.has(u.id)
    );
  }, [filteredRows, selectedIds]);

  const inspectedIndex = useMemo(
    () =>
      inspectedId
        ? filteredRows.findIndex((u) => u.id === inspectedId)
        : -1,
    [filteredRows, inspectedId]
  );

  const inspectedUser: AdminUser | null =
    inspectedIndex >= 0 ? filteredRows[inspectedIndex] : null;

  const handleToggleSelection = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleToggleAllDeletable = () => {
    const deletableIds = filteredRows
      .filter(isDeletableUser)
      .map((u) => u.id);
    if (deletableIds.length === 0) return;

    const selectedSet = new Set(selectedIds);
    const allSelected = deletableIds.every((id) => selectedSet.has(id));

    if (allSelected) {
      const clearSet = new Set(deletableIds);
      setSelectedIds((prev) => prev.filter((id) => !clearSet.has(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...deletableIds])));
    }
  };

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-platform-users",
      [
        "User ID",
        "Name",
        "Email",
        "Role",
        "Status",
        "Email Verified",
        "Last Login",
        "Joined",
      ],
      filteredRows.map((u) => [
        u.id,
        getUserFullName(u),
        u.email ?? "",
        formatUserRole(u.role).label,
        u.isActive ? "Active" : "Inactive",
        u.emailVerifiedAt
          ? safeFormatDate(u.emailVerifiedAt, "yyyy-MM-dd HH:mm", "")
          : "Unverified",
        u.lastLoginAt
          ? safeFormatDate(u.lastLoginAt, "yyyy-MM-dd HH:mm", "")
          : "Never",
        safeFormatDate(u.createdAt, "yyyy-MM-dd", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Platform Users
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Global account index across partners, clients, and internal
            governance staff.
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
            href="/byop/invites"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
            Invite Partner
          </Link>
          <Link
            href="/staff"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            Staff Console
          </Link>
        </div>
      </div>

      {/* ─── KPI Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricStatCard
          label="Total Registered"
          value={data?.pagination.totalRecords ?? users.length}
          sublabel="All platform user accounts"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Active (This Page)"
          value={pageStats.active}
          sublabel="Accounts enabled for sign-in"
          icon={<UserCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Verified (This Page)"
          value={pageStats.verified}
          sublabel="Confirmed primary email addresses"
          icon={<BadgeCheck className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Admins & Staff (This Page)"
          value={pageStats.staff}
          sublabel="Managed via Staff Console"
          tooltip="Internal admin roles are protected from removal here and routed to /staff."
          icon={<Shield className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Search & Role Filter Toolbar ─── */}
      <div className="space-y-2">
        <FilterToolbar
          searchValue={searchInput}
          onSearchChange={handleSearchChange}
          searchPlaceholder="Search platform users by name or email…"
          tabs={roleTabs}
          activeTab={roleFilter}
          onTabChange={(tab) => {
            setRoleFilter(tab);
            setSelectedIds([]);
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
          <span>
            Search queries the server across all registered users; role tabs
            filter the current page.
          </span>
          <span className="flex items-center gap-2">
            Full directories:
            <Link
              href="/partners"
              className="font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
            >
              Partners
            </Link>
            <span>·</span>
            <Link
              href="/clients"
              className="font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
            >
              Clients
            </Link>
            <span>·</span>
            <Link
              href="/staff"
              className="font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
            >
              Staff
            </Link>
          </span>
        </div>
      </div>

      {/* ─── Bulk Selection Bar ─── */}
      {selectedDeletableUsers.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3">
          <p className="text-xs font-medium text-foreground">
            <span className="font-bold">{selectedDeletableUsers.length}</span>{" "}
            deletable user account
            {selectedDeletableUsers.length === 1 ? "" : "s"} selected on this
            page
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedIds([])}
            >
              Clear Selection
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => setDeleteTargets(selectedDeletableUsers)}
            >
              Delete Selected ({selectedDeletableUsers.length})
            </Button>
          </div>
        </div>
      )}

      {/* ─── Users Table ─── */}
      <UsersTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={handlePageChange}
        selectedId={inspectedUser?.id ?? inspectedId}
        selectedIds={selectedDeletableUsers.map((u) => u.id)}
        onToggleSelection={handleToggleSelection}
        onToggleAllDeletable={handleToggleAllDeletable}
        onSelectUser={(user) => setInspectedId(user.id)}
        onDeleteRequest={(user) => setDeleteTargets([user])}
      />

      {/* ─── Quick User Inspector Drawer ─── */}
      <UserQuickDrawer
        user={inspectedUser}
        onClose={() => setInspectedId(null)}
        onDeleteRequest={(user) => setDeleteTargets([user])}
        hasPrev={inspectedIndex > 0}
        hasNext={
          inspectedIndex >= 0 && inspectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (inspectedIndex > 0) {
            setInspectedId(filteredRows[inspectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (inspectedIndex >= 0 && inspectedIndex < filteredRows.length - 1) {
            setInspectedId(filteredRows[inspectedIndex + 1].id);
          }
        }}
      />

      {/* ─── Single / Bulk Account Deletion Modal ─── */}
      <DeleteUserModal
        users={deleteTargets ?? []}
        open={Boolean(deleteTargets && deleteTargets.length > 0)}
        onClose={() => setDeleteTargets(null)}
        onDeleted={(deletedIds) => {
          const deletedSet = new Set(deletedIds);
          setSelectedIds((prev) => prev.filter((id) => !deletedSet.has(id)));
          if (inspectedId && deletedSet.has(inspectedId)) {
            setInspectedId(null);
          }
        }}
      />
    </div>
  );
}
