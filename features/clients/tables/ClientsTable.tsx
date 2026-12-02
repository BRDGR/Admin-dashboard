"use client";

import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe2,
  ShieldCheck,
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
  getClientAvatar,
  getClientFullName,
  getClientJurisdiction,
  getClientUserId,
} from "../components/client-display";
import type { AdminClientRecord } from "../types/clients.types";

export interface ClientsTableProps {
  rows: AdminClientRecord[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectClient: (client: AdminClientRecord) => void;
}

export function ClientsTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectClient,
}: ClientsTableProps) {
  const { openOrganizationProfile } = useEntityProfile();

  const columns: DataTableColumn<AdminClientRecord>[] = [
    {
      id: "client",
      header: "Client Account",
      render: (client) => (
        <EntityIdentityCell
          name={getClientFullName(client)}
          subtitle={client.user?.email || "—"}
          avatarUrl={getClientAvatar(client)}
        />
      ),
    },
    {
      id: "organization",
      header: "Corporate Entity",
      render: (client) => {
        const org = client.organization;
        if (!org) {
          return (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground italic">
              <Building2 className="w-3.5 h-3.5 opacity-60 shrink-0" />
              Unlinked
            </span>
          );
        }

        const extraOrgs = Math.max(0, (client.organizations?.length ?? 1) - 1);

        return (
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openOrganizationProfile(org.id);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] transition-colors truncate max-w-52 cursor-pointer"
              >
                <Building2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{org.name}</span>
              </button>

              {org.isVerified && (
                <Tooltip content="Verified Corporate Entity" side="top">
                  <span className="inline-flex shrink-0">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  </span>
                </Tooltip>
              )}

              {extraOrgs > 0 && (
                <span className="px-1.5 py-0.5 rounded-md bg-secondary text-[10px] font-semibold text-muted-foreground border border-border">
                  +{extraOrgs}
                </span>
              )}
            </div>

            {org.companyType && (
              <div className="pl-5 text-[11px] text-muted-foreground capitalize">
                {org.companyType.replace(/_/g, " ")}
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "jurisdiction",
      header: "Jurisdiction",
      render: (client) => {
        const country = getClientJurisdiction(client);
        if (!country) {
          return <span className="text-xs text-muted-foreground">—</span>;
        }
        return (
          <span className="inline-flex items-center gap-1.5 text-xs text-foreground">
            <Globe2 className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            {country}
          </span>
        );
      },
    },
    {
      id: "verification",
      header: "Verification",
      render: (client) =>
        client.user?.emailVerifiedAt ? (
          <Tooltip
            content={`Verified ${safeFormatDate(
              client.user.emailVerifiedAt,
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
          <span className="inline-flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            Unverified
          </span>
        ),
    },
    {
      id: "status",
      header: "Status",
      render: (client) => {
        const active = Boolean(client.user?.isActive);
        return (
          <StatusBadge tone={active ? "success" : "danger"} dot>
            {active ? "Active" : "Inactive"}
          </StatusBadge>
        );
      },
    },
    {
      id: "joined",
      header: "Joined",
      render: (client) => (
        <DateTimeCell
          value={client.user?.createdAt || client.createdAt}
          className="text-xs"
        />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-36",
      render: (client) => {
        const org = client.organization;
        return (
          <div
            className="inline-flex items-center justify-end gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {org && (
              <Tooltip content="Open Organization 360° Profile" side="top">
                <button
                  type="button"
                  onClick={() => openOrganizationProfile(org.id)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-border bg-background hover:bg-secondary text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
                >
                  <Building2 className="w-3 h-3 text-[#0364FF] dark:text-[#6FA6FF]" />
                  Org
                </button>
              </Tooltip>
            )}

            <button
              type="button"
              onClick={() => onSelectClient(client)}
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
      rowKey={(c) => getClientUserId(c)}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectClient}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="clients"
      emptyTitle="No matching clients"
      emptyDescription="No client accounts matched your current search or filter tab."
    />
  );
}
