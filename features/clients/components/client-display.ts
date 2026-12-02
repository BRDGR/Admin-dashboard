import type { AdminClientRecord } from "../types/clients.types";

export type ClientFilterTab =
  | "all"
  | "active"
  | "inactive"
  | "with_company"
  | "without_company"
  | "verified";

export function getClientFullName(record: AdminClientRecord): string {
  const full = `${record.user?.firstName ?? ""} ${record.user?.lastName ?? ""}`.trim();
  return full || record.user?.email?.trim() || "Client Account";
}

export function getClientAvatar(record: AdminClientRecord): string | null {
  return (
    record.user?.avatarUrl ??
    record.user?.imageUrl ??
    record.partnerProfile?.avatarUrl ??
    record.partnerProfile?.imageUrl ??
    null
  );
}

export function getClientJurisdiction(record: AdminClientRecord): string {
  return (
    record.organization?.country?.trim() ||
    record.partnerProfile?.location?.trim() ||
    ""
  );
}

export function getClientUserId(record: AdminClientRecord): string {
  return record.user?.id || record.id;
}
