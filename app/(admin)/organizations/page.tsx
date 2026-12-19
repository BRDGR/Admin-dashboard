import type { Metadata } from "next";
import { OrganizationsWorkspace } from "@features/organizations/components/OrganizationsWorkspace";

export const metadata: Metadata = { title: "Organizations" };

export default function OrganizationsPage() {
  return <OrganizationsWorkspace />;
}
