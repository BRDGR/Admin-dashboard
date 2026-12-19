import type { Metadata } from "next";
import { DailyTaskNotificationsWorkspace } from "@features/daily-tasks/components/DailyTaskNotificationsWorkspace";

export const metadata: Metadata = { title: "Daily Tasks — Email Dispatch" };

export default function DailyTasksNotificationsPage() {
  return <DailyTaskNotificationsWorkspace />;
}
