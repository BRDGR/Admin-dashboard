import type { BadgeTone } from "@ui/StatusBadge";
import type {
  OrganizationOwner,
  OrganizationRecord,
} from "../types/organizations.types";

export type OrgCategoryTab = "all" | "broker" | "prop_firm" | "other";
export type OrgStatusFilter = "all" | "active" | "inactive";
export type OrgVerificationFilter = "all" | "verified" | "unverified";

export type NormalizedCompanyType = "broker" | "prop_firm" | "other";

export function normalizeCompanyType(type?: string | null): NormalizedCompanyType {
  if (!type) return "other";
  const normalized = type.toLowerCase().trim();
  if (normalized.includes("broker")) return "broker";
  if (normalized.includes("prop") || normalized.includes("funded")) {
    return "prop_firm";
  }
  return "other";
}

export function formatOrganizationCategory(type?: string | null): {
  label: string;
  tone: BadgeTone;
  bucket: NormalizedCompanyType;
} {
  const bucket = normalizeCompanyType(type);
  if (bucket === "broker") {
    return { label: "Brokerage", tone: "brand", bucket };
  }
  if (bucket === "prop_firm") {
    return { label: "Prop Firm", tone: "purple", bucket };
  }
  const fallback = type?.trim()
    ? type
        .trim()
        .replace(/_/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase())
    : "Enterprise";
  return { label: fallback, tone: "neutral", bucket };
}

export function getOrganizationOwnerName(owner?: Partial<OrganizationOwner> | null): string {
  const full = `${owner?.firstName ?? ""} ${owner?.lastName ?? ""}`.trim();
  return full || owner?.email?.trim() || "—";
}

export function getOrganizationId(record: OrganizationRecord): string {
  return record.organization.id;
}
