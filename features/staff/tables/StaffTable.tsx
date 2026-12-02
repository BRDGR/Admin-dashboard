"use client";

import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import type { Pagination } from "@/lib/types/common.types";
import { safeFormatDate } from "@/lib/utils";
import type { StaffMember } from "../types/staff.types";

export function formatStaffRole(member: StaffMember): {
  label: string;
  tone: BadgeTone;
} {
  const raw = (member.staffRole ?? member.role ?? "admin").toLowerCase();
  if (raw === "super_admin") {
    return { label: "Super Admin", tone: "purple" };
  }
  if (raw === "ops_admin") {
    return { label: "Ops Admin", tone: "brand" };
  }
  return { label: "Admin", tone: "neutral" };
}

export function getStaffFullName(member: StaffMember): string {
  const full = `${member.firstName ?? ""} ${member.lastName ?? ""}`.trim();
  return full || member.email;
}

export interface StaffTableProps {
  rows: StaffMember[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectMember: (member: StaffMember) => void;
}

export function StaffTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectMember,
}: StaffTableProps) {
  const columns: DataTableColumn<StaffMember>[] = [
    {
      id: "member",
      header: "Staff Member",
      render: (member) => (
        <EntityIdentityCell
          name={getStaffFullName(member)}
          subtitle={member.email}
          avatarUrl={member.avatarUrl ?? member.imageUrl}
        />
      ),
    },
    {
      id: "role",
      header: "Governance Role",
      render: (member) => {
        const { label, tone } = formatStaffRole(member);
        return <StatusBadge tone={tone}>{label}</StatusBadge>;
      },
    },
    {
      id: "verified",
      header: "Email",
      render: (member) =>
        member.emailVerifiedAt ? (
          <Tooltip
            content={`Verified ${safeFormatDate(
              member.emailVerifiedAt,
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
            Pending
          </span>
        ),
    },
    {
      id: "status",
      header: "Status",
      render: (member) => (
        <StatusBadge tone={member.isActive ? "success" : "danger"} dot>
          {member.isActive ? "Active" : "Inactive"}
        </StatusBadge>
      ),
    },
    {
      id: "lastLogin",
      header: "Last Sign-In",
      render: (member) => (
        <DateTimeCell
          value={member.lastLoginAt}
          includeTime
          fallback="Never"
          className="text-xs"
        />
      ),
    },
    {
      id: "createdAt",
      header: "Joined",
      render: (member) => (
        <DateTimeCell value={member.createdAt} className="text-xs" />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-24",
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-0 group-hover/row:opacity-100 transition-opacity">
          Inspect
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(m) => m.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectMember}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="staff members"
      emptyTitle="No matching staff members"
      emptyDescription="No administrator accounts matched your current search or role filter."
    />
  );
}
