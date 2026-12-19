"use client";

import { CopyableCode } from "@ui/CopyableCode";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import type { Pagination } from "@/lib/types/common.types";
import type {
  CampaignAssignment,
  CampaignAssignmentStatus,
} from "../types/campaigns.types";

const ASSIGNMENT_STATUS_MAP: Record<
  CampaignAssignmentStatus,
  { label: string; tone: BadgeTone }
> = {
  accepted: { label: "Accepted", tone: "success" },
  assigned: { label: "Assigned", tone: "brand" },
  declined: { label: "Declined", tone: "danger" },
  expired: { label: "Expired", tone: "neutral" },
};

export interface CampaignAssignmentsTableProps {
  rows: CampaignAssignment[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
}

export function CampaignAssignmentsTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
}: CampaignAssignmentsTableProps) {
  const { openPartnerProfile } = useEntityProfile();

  const columns: DataTableColumn<CampaignAssignment>[] = [
    {
      id: "partner",
      header: "Assigned Partner",
      render: (a) => {
        const pId = a.partnerUserId ?? a.partnerId ?? "";
        const name =
          a.partnerName ||
          a.partnerEmail ||
          (pId ? `Partner ${pId.slice(0, 8)}` : "Assigned Partner");
        return (
          <button
            type="button"
            disabled={!pId}
            onClick={() => {
              if (pId) openPartnerProfile(pId);
            }}
            className="text-left hover:opacity-85 transition-opacity cursor-pointer disabled:cursor-default disabled:hover:opacity-100"
          >
            <EntityIdentityCell
              size="sm"
              name={name}
              subtitle={a.partnerEmail}
            />
          </button>
        );
      },
    },
    {
      id: "tier",
      header: "Invitation Tier",
      render: (a) => (
        <span className="text-xs font-medium text-foreground capitalize">
          {a.invitationType || "Standard"}
        </span>
      ),
    },
    {
      id: "trackingLink",
      header: "Tracking Link",
      render: (a) =>
        a.trackingLink ? (
          <CopyableCode
            value={a.trackingLink}
            truncate
            maxChars={28}
            label="Tracking link"
          />
        ) : (
          <span className="text-xs text-muted-foreground">Pending launch</span>
        ),
    },
    {
      id: "assignedAt",
      header: "Assigned At",
      render: (a) => (
        <DateTimeCell
          value={a.assignedAt}
          includeTime
          className="text-xs"
        />
      ),
    },
    {
      id: "respondedAt",
      header: "Responded",
      render: (a) => (
        <DateTimeCell
          value={a.respondedAt}
          includeTime
          fallback="Awaiting"
          className="text-xs"
        />
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (a) => {
        const cfg = ASSIGNMENT_STATUS_MAP[a.status] ?? {
          label: a.status,
          tone: "neutral" as const,
        };
        return (
          <StatusBadge tone={cfg.tone} dot>
            {cfg.label}
          </StatusBadge>
        );
      },
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(a, idx) => a.id || `assignment-${idx}`}
      isLoading={isLoading}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="assignments"
      emptyTitle="No partner assignments yet"
      emptyDescription="Assign matched partners above to begin onboarding them onto this campaign."
    />
  );
}
