import type { Metadata } from "next";
import { DailyTaskAuditWorkspace } from "@features/daily-tasks/components/DailyTaskAuditWorkspace";

export const metadata: Metadata = { title: "Daily Tasks — Audit Log" };

export default function DailyTasksAuditPage() {
  return <DailyTaskAuditWorkspace />;
}
