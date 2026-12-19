import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getCampaignPerformance,
  getCampaignPerformancePolicy,
  evaluateCampaignPerformance,
  placeCampaignOnPip,
  getPartnerCampaignPerformance,
} from "../api/campaign-performance.api";
import type { CampaignPipPayload } from "../types/campaigns.types";
import { campaignsQueryKeys } from "./use-campaign-queue";

export function useCampaignPerformance(
  campaignId: string,
  params?: { period?: string; breakdown?: string }
) {
  return useQuery({
    queryKey: campaignsQueryKeys.performance(
      campaignId,
      params?.period ?? "all",
      params?.breakdown ?? "none"
    ),
    enabled: Boolean(campaignId),
    queryFn: () => getCampaignPerformance(campaignId, params),
  });
}

export function useCampaignPerformancePolicy(campaignId: string) {
  return useQuery({
    queryKey: campaignsQueryKeys.policy(campaignId),
    enabled: Boolean(campaignId),
    queryFn: () => getCampaignPerformancePolicy(campaignId),
  });
}

export function usePartnerCampaignPerformance(partnerUserId: string) {
  return useQuery({
    queryKey: campaignsQueryKeys.partnerPerformance(partnerUserId),
    enabled: Boolean(partnerUserId),
    queryFn: () => getPartnerCampaignPerformance(partnerUserId),
  });
}

export function useEvaluateCampaignPerformance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => evaluateCampaignPerformance(campaignId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: campaignsQueryKeys.all });
      toast.success("Campaign SLA evaluation completed");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function usePlaceCampaignOnPip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      payload,
    }: {
      campaignId: string;
      payload: CampaignPipPayload;
    }) => placeCampaignOnPip({ campaignId, payload }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: campaignsQueryKeys.all });
      toast.success("Performance Improvement Plan (PIP) issued");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
