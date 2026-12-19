import { useQuery } from "@tanstack/react-query";
import {
  listCampaignMaterials,
  getCampaignSharedMaterial,
} from "../api/campaign-materials.api";
import { campaignsQueryKeys } from "./use-campaign-queue";

export function useCampaignMaterials(campaignId: string) {
  return useQuery({
    queryKey: campaignsQueryKeys.materials(campaignId),
    enabled: Boolean(campaignId),
    queryFn: () => listCampaignMaterials(campaignId),
  });
}

export function useCampaignSharedMaterial(campaignId: string, shareId: string) {
  return useQuery({
    queryKey: campaignsQueryKeys.sharedMaterial(campaignId, shareId),
    enabled: Boolean(campaignId && shareId),
    queryFn: () => getCampaignSharedMaterial(campaignId, shareId),
  });
}
