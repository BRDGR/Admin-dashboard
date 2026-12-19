import type { Metadata } from "next";
import { DailyTaskQueueWorkspace } from "@features/daily-tasks/components/DailyTaskQueueWorkspace";

export const metadata: Metadata = { title: "Daily Tasks — Approval Queue" };

export default function DailyTasksQueuePage() {
  return <DailyTaskQueueWorkspace />;
}
