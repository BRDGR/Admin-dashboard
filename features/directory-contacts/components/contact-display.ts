import type { BadgeTone } from "@ui/StatusBadge";
import type { ContactStatus, DirectoryContact } from "../types/directory-contacts.types";

export type ContactStatusFilter = "all" | ContactStatus;

export const CONTACT_STATUS_OPTIONS: {
  value: ContactStatus;
  label: string;
  tone: BadgeTone;
}[] = [
  { value: "new", label: "New", tone: "brand" },
  { value: "contacted", label: "Contacted", tone: "warning" },
  { value: "qualified", label: "Qualified", tone: "purple" },
  { value: "converted", label: "Converted", tone: "success" },
  { value: "unqualified", label: "Unqualified", tone: "neutral" },
];

export function formatContactStatus(status?: string | null): {
  label: string;
  tone: BadgeTone;
} {
  const s = (status ?? "new").toLowerCase().trim();
  const match = CONTACT_STATUS_OPTIONS.find((opt) => opt.value === s);
  if (match) return { label: match.label, tone: match.tone };
  return { label: status || "New", tone: "neutral" };
}

export function formatContactPriority(priority?: string | null): {
  label: string;
  dotClass: string;
  textClass: string;
} {
  const p = (priority ?? "medium").toLowerCase().trim();
  if (p === "high") {
    return {
      label: "High",
      dotClass: "bg-rose-500",
      textClass: "text-rose-600 dark:text-rose-400",
    };
  }
  if (p === "low") {
    return {
      label: "Low",
      dotClass: "bg-slate-400",
      textClass: "text-muted-foreground",
    };
  }
  return {
    label: "Medium",
    dotClass: "bg-amber-500",
    textClass: "text-amber-600 dark:text-amber-400",
  };
}

export function getAddedByName(contact: DirectoryContact): string {
  const added = contact.addedBy;
  if (!added) return "System";
  const full = `${added.firstName ?? ""} ${added.lastName ?? ""}`.trim();
  return full || added.email || "Staff";
}
