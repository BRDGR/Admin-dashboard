import { format } from "date-fns";
import type { WaitlistEntry } from "@features/waitlist/types/waitlist.types";

export function exportToCsv(
  filenamePrefix: string,
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
) {
  const csv = [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filenamePrefix}-${format(new Date(), "yyyy-MM-dd")}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportWaitlistCSV(entries: WaitlistEntry[]) {
  const headers = [
    "Name",
    "Email",
    "Role",
    "Company",
    "Looking For",
    "Status",
    "Joined",
  ];
  const rows = entries.map((e) => [
    e.fullName,
    e.email,
    e.role,
    e.company,
    e.lookingFor,
    e.status,
    e.createdAt ? format(new Date(e.createdAt), "yyyy-MM-dd") : "",
  ]);
  exportToCsv("waitlist", headers, rows);
}
