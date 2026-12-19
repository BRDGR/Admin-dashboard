import type { BadgeTone } from "@ui/StatusBadge";
import type { AdminUser } from "../types/users.types";

export type UserRoleBucket = "all" | "partner" | "client" | "staff";

export interface RolePresentation {
  label: string;
  tone: BadgeTone;
  bucket: Exclude<UserRoleBucket, "all">;
}

export function getUserFullName(
  user: Pick<AdminUser, "firstName" | "lastName" | "email">
): string {
  const full = `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
  return full || user.email?.trim() || "User";
}

export function normalizeUserRole(role?: string | null): string {
  return (role ?? "client").trim().toLowerCase();
}

export function formatUserRole(role?: string | null): RolePresentation {
  const normalized = normalizeUserRole(role);

  if (normalized === "partner") {
    return { label: "Partner", tone: "purple", bucket: "partner" };
  }
  if (normalized === "client") {
    return { label: "Client", tone: "brand", bucket: "client" };
  }
  if (normalized === "super_admin") {
    return { label: "Super Admin", tone: "purple", bucket: "staff" };
  }
  if (normalized === "ops_admin") {
    return { label: "Ops Admin", tone: "warning", bucket: "staff" };
  }
  if (normalized === "admin") {
    return { label: "Admin", tone: "neutral", bucket: "staff" };
  }

  const label = normalized
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  return { label: label || "Staff", tone: "neutral", bucket: "staff" };
}

export function isDeletableUser(user: AdminUser): boolean {
  const role = normalizeUserRole(user.role);
  return role === "partner" || role === "client";
}
