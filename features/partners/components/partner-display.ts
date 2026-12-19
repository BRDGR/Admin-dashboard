import type { BadgeTone } from "@ui/StatusBadge";
import type { PartnerRecord } from "../types/partners.types";

export type PartnerScopeTab = "all" | "normal" | "unmatched" | "byop";
export type VettingFilter = "all" | "vetted" | "pending";
export type AccountStatusFilter = "all" | "active" | "inactive";
export type CapacityFilter = "all" | "full_time" | "part_time";

export function getPartnerUserId(record: PartnerRecord): string {
  return (
    record.user?.id ||
    record.partnerProfile?.userId ||
    record.partnerProfile?.id ||
    ""
  );
}

export function getPartnerFullName(record: PartnerRecord): string {
  const full = `${record.user?.firstName ?? ""} ${record.user?.lastName ?? ""}`.trim();
  return (
    full ||
    record.user?.email?.trim() ||
    record.partnerProfile?.contactEmail?.trim() ||
    "Partner"
  );
}

export function getPartnerAvatar(record: PartnerRecord): string | null {
  return (
    record.partnerProfile?.avatarUrl ??
    record.partnerProfile?.imageUrl ??
    record.user?.avatarUrl ??
    record.user?.imageUrl ??
    null
  );
}

export function getPartnerChannel(record: PartnerRecord): {
  label: string;
  tone: BadgeTone;
  isByop: boolean;
} {
  const isByop = Boolean(record.partnerProfile?.ecosystemId);
  return isByop
    ? { label: "BYOP Partner", tone: "purple", isByop: true }
    : { label: "BRDGR Network", tone: "brand", isByop: false };
}

export function formatPartnerCapacity(capacity?: string | null): string {
  const normalized = (capacity ?? "").trim().toLowerCase();
  if (normalized === "full_time") return "Full-Time";
  if (normalized === "part_time") return "Part-Time";
  if (!normalized) return "—";
  return normalized
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
