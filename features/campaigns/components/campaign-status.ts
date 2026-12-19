import type { BadgeTone } from "@ui/StatusBadge";
import type { AdminCampaignQueueItem } from "../types/campaigns.types";

export type CampaignStageBucket =
  | "pending"
  | "matching"
  | "assigned"
  | "active"
  | "closed";

export function formatCampaignStatus(status?: string): {
  label: string;
  tone: BadgeTone;
  bucket: CampaignStageBucket;
} {
  const s = (status ?? "submitted").toLowerCase();
  if (s === "submitted" || s === "in_review" || s === "pending_review") {
    return { label: "Pending Review", tone: "warning", bucket: "pending" };
  }
  if (s === "matching" || s === "approved") {
    return {
      label: s === "approved" ? "Approved" : "Matching",
      tone: "brand",
      bucket: "matching",
    };
  }
  if (s === "assigned") {
    return { label: "Assigned", tone: "purple", bucket: "assigned" };
  }
  if (s === "active") {
    return { label: "Active", tone: "success", bucket: "active" };
  }
  if (s === "changes_requested") {
    return { label: "Changes Requested", tone: "warning", bucket: "pending" };
  }
  if (s === "paused") {
    return { label: "Paused", tone: "neutral", bucket: "active" };
  }
  if (s === "completed") {
    return { label: "Completed", tone: "success", bucket: "closed" };
  }
  if (s === "rejected" || s === "cancelled") {
    return {
      label: s === "rejected" ? "Rejected" : "Cancelled",
      tone: "danger",
      bucket: "closed",
    };
  }
  return {
    label: status || "Draft",
    tone: "neutral",
    bucket: "pending",
  };
}

export function resolveCampaignOrg(item: AdminCampaignQueueItem): {
  id: string;
  name: string;
} {
  return {
    id: item.organization?.id ?? item.organizationId ?? "",
    name:
      item.organization?.name ??
      item.organizationName ??
      (item.organizationId
        ? `Org ${item.organizationId.slice(0, 8)}…`
        : "Client Organization"),
  };
}

export function isCampaignReviewable(status?: string): boolean {
  const s = (status ?? "").toLowerCase();
  return (
    s === "submitted" ||
    s === "in_review" ||
    s === "pending_review" ||
    s === "changes_requested"
  );
}

export function isCampaignActivatable(status?: string): boolean {
  const s = (status ?? "").toLowerCase();
  return s === "matching" || s === "approved" || s === "assigned";
}

export function isCampaignMatchable(status?: string): boolean {
  const s = (status ?? "").toLowerCase();
  return (
    s === "matching" ||
    s === "approved" ||
    s === "assigned" ||
    s === "active"
  );
}

export function formatBytes(bytes?: number | null): string | undefined {
  if (bytes === null || bytes === undefined || bytes <= 0) return undefined;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
