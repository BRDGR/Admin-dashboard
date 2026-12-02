import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listCampaignQueue,
  getCampaign360Overview,
  findAdminCampaignById,
  reviewCampaign,
  activateCampaign,
} from "../api/campaign-queue.api";
import type {
  CampaignReviewPayload,
  CampaignActivatePayload,
} from "../types/campaigns.types";
import { overviewQueryKeys } from "@features/overview/hooks/use-overview-metrics";

export const campaignsQueryKeys = {
  all: ["admin", "campaigns"] as const,
  queue: (page: number, limit: number) =>
    ["admin", "campaigns", "queue", page, limit] as const,
  detail: (campaignId: string) =>
    ["admin", "campaigns", campaignId, "detail"] as const,
  overview360: (period = "all", status = "all") =>
    ["admin", "campaigns", "overview-360", period, status] as const,
  materials: (campaignId: string) =>
    ["admin", "campaigns", campaignId, "materials"] as const,
  sharedMaterial: (campaignId: string, shareId: string) =>
    ["admin", "campaigns", campaignId, "materials", shareId] as const,
  matches: (campaignId: string, minMatchScore = 0, limit = 50) =>
    ["admin", "campaigns", campaignId, "matches", minMatchScore, limit] as const,
  assignments: (campaignId: string, status = "all", page = 1, limit = 50) =>
    [
      "admin",
      "campaigns",
      campaignId,
      "assignments",
      status,
      page,
      limit,
    ] as const,
  performance: (campaignId: string, period = "all", breakdown = "none") =>
    [
      "admin",
      "campaigns",
      campaignId,
      "performance",
      period,
      breakdown,
    ] as const,
  policy: (campaignId: string) =>
    ["admin", "campaigns", campaignId, "policy"] as const,
  partnerPerformance: (partnerUserId: string) =>
    ["admin", "campaigns", "partner-performance", partnerUserId] as const,
} as const;

export function useCampaignQueue(page = 1, limit = 50) {
  return useQuery({
    queryKey: campaignsQueryKeys.queue(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listCampaignQueue({ page, limit }),
  });
}

export function useCampaignDetail(campaignId: string) {
  return useQuery({
    queryKey: campaignsQueryKeys.detail(campaignId),
    enabled: Boolean(campaignId),
    queryFn: () => findAdminCampaignById(campaignId),
  });
}

export function useCampaign360Overview(params?: {
  period?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: campaignsQueryKeys.overview360(
      params?.period ?? "all",
      params?.status ?? "all"
    ),
    queryFn: () => getCampaign360Overview(params),
  });
}

export function useReviewCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      payload,
    }: {
      campaignId: string;
      payload: CampaignReviewPayload;
    }) => reviewCampaign({ campaignId, payload }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: campaignsQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success("Campaign review decision saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useActivateCampaign() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      payload,
    }: {
      campaignId: string;
      payload?: CampaignActivatePayload;
    }) => activateCampaign({ campaignId, payload }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: campaignsQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success("Campaign activated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
