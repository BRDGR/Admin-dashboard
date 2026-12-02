import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listCampaignMatches,
  assignCampaignPartners,
  listCampaignAssignments,
} from "../api/campaign-matching.api";
import type { AssignCampaignPayload } from "../types/campaigns.types";
import { campaignsQueryKeys } from "./use-campaign-queue";

export function useCampaignMatches(
  campaignId: string,
  params?: { minMatchScore?: number; limit?: number; enabled?: boolean }
) {
  return useQuery({
    queryKey: campaignsQueryKeys.matches(
      campaignId,
      params?.minMatchScore ?? 0,
      params?.limit ?? 50
    ),
    enabled: Boolean(campaignId) && (params?.enabled ?? true),
    queryFn: () =>
      listCampaignMatches(campaignId, {
        minMatchScore: params?.minMatchScore,
        limit: params?.limit,
      }),
  });
}

export function useCampaignAssignments(
  campaignId: string,
  params?: { status?: string; page?: number; limit?: number }
) {
  return useQuery({
    queryKey: campaignsQueryKeys.assignments(
      campaignId,
      params?.status ?? "all",
      params?.page ?? 1,
      params?.limit ?? 50
    ),
    enabled: Boolean(campaignId),
    queryFn: () => listCampaignAssignments(campaignId, params),
  });
}

export function useAssignCampaignPartners() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      campaignId,
      payload,
    }: {
      campaignId: string;
      payload: AssignCampaignPayload;
    }) => assignCampaignPartners({ campaignId, payload }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: campaignsQueryKeys.all });
      qc.invalidateQueries({
        queryKey: campaignsQueryKeys.assignments(vars.campaignId),
      });
      toast.success("Partners assigned to campaign");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
