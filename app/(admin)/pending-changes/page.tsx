import type { Metadata } from "next";
import { PendingChangesWorkspace } from "@features/pending-changes/components/PendingChangesWorkspace";

export const metadata: Metadata = { title: "Pending Changes" };

export default function PendingChangesPage() {
  return <PendingChangesWorkspace />;
}
