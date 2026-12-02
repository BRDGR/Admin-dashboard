"use client";

import { ArrowUpRight, Building2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { WaitlistEntry } from "../types/waitlist.types";

function formatWaitlistStatus(status?: string): {
  label: string;
  tone: BadgeTone;
} {
  const s = (status ?? "pending").toLowerCase().trim();
  if (s === "approved") return { label: "Approved", tone: "success" };
  if (s === "rejected") return { label: "Rejected", tone: "danger" };
  return { label: "Pending", tone: "warning" };
}

export interface WaitlistTableProps {
  rows: WaitlistEntry[];
  isLoading?: boolean;
  selectedId?: string | null;
  onSelectEntry: (entry: WaitlistEntry) => void;
}

export function WaitlistTable({
  rows,
  isLoading = false,
  selectedId,
  onSelectEntry,
}: WaitlistTableProps) {
  const columns: DataTableColumn<WaitlistEntry>[] = [
    {
      id: "applicant",
      header: "Applicant",
      render: (entry) => (
        <EntityIdentityCell
          name={entry.fullName || entry.email || "Signup"}
          subtitle={entry.email || "—"}
        />
      ),
    },
    {
      id: "company",
      header: "Company & Role",
      render: (entry) => (
        <div className="space-y-0.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <span className="truncate max-w-44">{entry.company || "—"}</span>
          </div>
          {entry.role && (
            <p className="pl-5 text-[11px] text-muted-foreground truncate max-w-44 capitalize">
              {entry.role.replace(/_/g, " ")}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "lookingFor",
      header: "Looking For",
      render: (entry) => (
        <p className="text-xs text-muted-foreground line-clamp-2 max-w-72">
          {entry.lookingFor?.trim() || "—"}
        </p>
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (entry) => {
        const badge = formatWaitlistStatus(entry.status);
        return (
          <StatusBadge tone={badge.tone} dot>
            {badge.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "createdAt",
      header: "Joined",
      render: (entry) => (
        <DateTimeCell value={entry.createdAt} includeTime className="text-xs" />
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
      rowKey={(e) => e.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectEntry}
      itemLabel="signups"
      emptyTitle="No waitlist entries found"
      emptyDescription="No inbound waitlist signups matched your current search or filter."
    />
  );
}
