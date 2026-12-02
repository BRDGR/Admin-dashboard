import type { Metadata } from "next";
import { ByopInvitesWorkspace } from "@features/byop/components/ByopInvitesWorkspace";

export const metadata: Metadata = { title: "BYOP — Invite Codes" };

export default function ByopInvitesPage() {
  return <ByopInvitesWorkspace />;
}
