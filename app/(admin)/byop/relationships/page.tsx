import type { Metadata } from "next";
import { ByopRelationshipsWorkspace } from "@features/byop/components/ByopRelationshipsWorkspace";

export const metadata: Metadata = { title: "BYOP — Relationships" };

export default function ByopRelationshipsPage() {
  return <ByopRelationshipsWorkspace />;
}
