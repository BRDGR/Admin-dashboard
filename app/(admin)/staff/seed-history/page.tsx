import type { Metadata } from "next";
import { SeedHistoryWorkspace } from "@features/staff/components/SeedHistoryWorkspace";

export const metadata: Metadata = { title: "Staff — Seed History" };

export default function StaffSeedHistoryPage() {
  return <SeedHistoryWorkspace />;
}
