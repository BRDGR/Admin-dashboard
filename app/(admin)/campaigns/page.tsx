import type { Metadata } from "next";
import { CampaignQueueWorkspace } from "@features/campaigns/components/CampaignQueueWorkspace";

export const metadata: Metadata = { title: "Campaigns — Queue" };

export default function CampaignsPage() {
  return <CampaignQueueWorkspace />;
}
