import type { Metadata } from "next";
import { DailyTaskVerificationWorkspace } from "@features/daily-tasks/components/DailyTaskVerificationWorkspace";

export const metadata: Metadata = { title: "Daily Tasks — Verification Queue" };

export default function DailyTasksVerificationPage() {
  return <DailyTaskVerificationWorkspace />;
}
