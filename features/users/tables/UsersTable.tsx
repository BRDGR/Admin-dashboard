"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Shield,
  Trash2,
  UserCheck,
} from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import { safeFormatDate } from "@/lib/utils";
import {
  formatUserRole,
  getUserFullName,
  isDeletableUser,
} from "../components/user-display";
import type { AdminUser } from "../types/users.types";

export interface UsersTableProps {
  rows: AdminUser[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  selectedIds: string[];
  onToggleSelection: (userId: string) => void;
  onToggleAllDeletable: () => void;
  onSelectUser: (user: AdminUser) => void;
  onDeleteRequest: (user: AdminUser) => void;
}

export function UsersTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  selectedIds,
  onToggleSelection,
  onToggleAllDeletable,
  onSelectUser,
  onDeleteRequest,
}: UsersTableProps) {
  const { openPartnerProfile } = useEntityProfile();

  const deletableRows = rows.filter(isDeletableUser);
  const selectedSet = new Set(selectedIds);
  const allDeletableSelected =
    deletableRows.length > 0 &&
    deletableRows.every((u) => selectedSet.has(u.id));

  const columns: DataTableColumn<AdminUser>[] = [
    {
      id: "select",
      header: (
        <input
          type="checkbox"
          aria-label="Select all deletable client and partner accounts on page"
          disabled={deletableRows.length === 0}
          checked={allDeletableSelected}
          onChange={onToggleAllDeletable}
          className="h-3.5 w-3.5 rounded border-border accent-[#0364FF] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
        />
      ),
      cellClassName: "w-10",
      render: (user) => {
        const canDelete = isDeletableUser(user);
        if (!canDelete) {
          return (
            <Tooltip
              content="Staff & admin accounts are managed in the Staff console"
              side="right"
            >
              <span
                className="inline-flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  disabled
                  aria-label={`${getUserFullName(user)} cannot be bulk deleted`}
                  className="h-3.5 w-3.5 rounded border-border opacity-35 cursor-not-allowed"
                />
              </span>
            </Tooltip>
          );
        }

        return (
          <div onClick={(e) => e.stopPropagation()}>
            <input
              type="checkbox"
              aria-label={`Select ${getUserFullName(user)}`}
              checked={selectedSet.has(user.id)}
              onChange={() => onToggleSelection(user.id)}
              className="h-3.5 w-3.5 rounded border-border accent-[#0364FF] cursor-pointer"
            />
          </div>
        );
      },
    },
    {
      id: "user",
      header: "User",
      render: (user) => (
        <EntityIdentityCell
          name={getUserFullName(user)}
          subtitle={user.email || "—"}
          avatarUrl={user.avatarUrl ?? user.imageUrl}
        />
      ),
    },
    {
      id: "role",
      header: "Role",
      render: (user) => {
        const { label, tone } = formatUserRole(user.role);
        return <StatusBadge tone={tone}>{label}</StatusBadge>;
      },
    },
    {
      id: "status",
      header: "Status",
      render: (user) => (
        <StatusBadge tone={user.isActive ? "success" : "danger"} dot>
          {user.isActive ? "Active" : "Inactive"}
        </StatusBadge>
      ),
    },
    {
      id: "verification",
      header: "Verification",
      render: (user) =>
        user.emailVerifiedAt ? (
          <Tooltip
            content={`Verified ${safeFormatDate(
              user.emailVerifiedAt,
              "MMM d, yyyy · HH:mm"
            )}`}
            side="top"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Verified
            </span>
          </Tooltip>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            Unverified
          </span>
        ),
    },
    {
      id: "activity",
      header: "Joined / Last Login",
      render: (user) => (
        <div className="space-y-0.5">
          <DateTimeCell value={user.createdAt} className="text-xs font-medium" />
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <span>Last:</span>
            <DateTimeCell
              value={user.lastLoginAt}
              includeTime
              fallback="Never"
              className="text-[11px]"
            />
          </div>
        </div>
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-40",
      render: (user) => {
        const { bucket } = formatUserRole(user.role);
        const canDelete = isDeletableUser(user);

        return (
          <div
            className="inline-flex items-center justify-end gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {bucket === "partner" && (
              <Tooltip content="Open Partner 360° Profile" side="top">
                <button
                  type="button"
                  onClick={() => openPartnerProfile(user.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
                >
                  <UserCheck className="w-3 h-3 text-[#0364FF] dark:text-[#6FA6FF]" />
                  360°
                </button>
              </Tooltip>
            )}

            {bucket === "staff" && (
              <Tooltip content="Open in Staff Console" side="top">
                <Link
                  href={`/staff?inspect=${encodeURIComponent(user.id)}`}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors"
                >
                  <Shield className="w-3 h-3 text-muted-foreground" />
                  Staff
                </Link>
              </Tooltip>
            )}

            {canDelete && (
              <Tooltip content="Remove user account" side="top">
                <button
                  type="button"
                  aria-label={`Remove ${getUserFullName(user)}`}
                  onClick={() => onDeleteRequest(user)}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
            )}

            <button
              type="button"
              onClick={() => onSelectUser(user)}
              className="inline-flex items-center gap-0.5 px-1.5 py-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-80 group-hover/row:opacity-100 transition-opacity cursor-pointer"
            >
              Inspect
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(u) => u.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectUser}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="users"
      emptyTitle="No matching users found"
      emptyDescription="No platform accounts matched your current search or role filter."
    />
  );
}
