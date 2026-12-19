"use client";

import { ArrowUpRight, Building2, Phone } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import type { DemoRequest } from "../types/demo-requests.types";

export function formatDemoRequestStatus(status?: string): {
  label: string;
  tone: BadgeTone;
} {
  const s = (status ?? "pending_schedule").toLowerCase().trim();
  if (s === "scheduled") return { label: "Scheduled", tone: "brand" };
  if (s === "completed") return { label: "Completed", tone: "success" };
  if (s === "cancelled") return { label: "Cancelled", tone: "danger" };
  return { label: "Pending Schedule", tone: "warning" };
}

export interface DemoRequestsTableProps {
  rows: DemoRequest[];
  isLoading?: boolean;
  selectedId?: string | null;
  onSelectRequest: (req: DemoRequest) => void;
}

export function DemoRequestsTable({
  rows,
  isLoading = false,
  selectedId,
  onSelectRequest,
}: DemoRequestsTableProps) {
  const columns: DataTableColumn<DemoRequest>[] = [
    {
      id: "company",
      header: "Company",
      render: (req) => (
        <div className="space-y-0.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Building2 className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF] shrink-0" />
            <span className="truncate max-w-48">
              {req.companyName || "Unknown Company"}
            </span>
          </div>
          {req.companyType && (
            <p className="pl-5 text-[11px] text-muted-foreground capitalize">
              {req.companyType.replace(/_/g, " ")}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "contact",
      header: "Contact",
      render: (req) => (
        <div className="space-y-0.5 min-w-0">
          <p className="text-xs font-medium text-foreground truncate max-w-52">
            {req.email || "—"}
          </p>
          {req.phone && (
            <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Phone className="w-3 h-3 shrink-0" />
              {req.phone}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "message",
      header: "Request Notes",
      render: (req) => (
        <p className="text-xs text-muted-foreground line-clamp-2 max-w-72">
          {req.message?.trim() || "—"}
        </p>
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (req) => {
        const badge = formatDemoRequestStatus(req.status);
        return (
          <StatusBadge tone={badge.tone} dot>
            {badge.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "createdAt",
      header: "Requested",
      render: (req) => (
        <DateTimeCell value={req.createdAt} includeTime className="text-xs" />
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
      rowKey={(r) => r.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectRequest}
      itemLabel="demo requests"
      emptyTitle="No demo requests found"
      emptyDescription="No inbound demo inquiries matched your current search or filter."
    />
  );
}
