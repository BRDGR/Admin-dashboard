import type { Metadata } from "next";
import { PartnersWorkspace } from "@features/partners/components/PartnersWorkspace";

export const metadata: Metadata = { title: "Partners" };

export default function PartnersPage() {
  return <PartnersWorkspace />;
}
