import type { Metadata } from "next";
import { Campaign360Workspace } from "@features/campaigns/components/Campaign360Workspace";

export const metadata: Metadata = { title: "Campaigns — 360° Overview" };

export default function CampaignsOverviewPage() {
  return <Campaign360Workspace />;
}
