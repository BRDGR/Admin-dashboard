import type { Metadata } from "next";
import { CampaignDetailWorkspace } from "@features/campaigns/components/CampaignDetailWorkspace";

export const metadata: Metadata = { title: "Campaigns — Dossier" };

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = await params;
  return <CampaignDetailWorkspace campaignId={decodeURIComponent(campaignId)} />;
}
