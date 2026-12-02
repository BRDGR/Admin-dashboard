import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  CampaignPerformanceResponse,
  CampaignPerformancePolicy,
  CampaignEvaluationResponse,
  CampaignPipPayload,
  PartnerCampaignPerformanceResponse,
} from "../types/campaigns.types";

const CAMPAIGN_PERFORMANCE_ENDPOINTS = {
  PERFORMANCE: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/performance`,
  POLICY: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/performance/policy`,
  EVALUATE: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/performance/evaluate`,
  PLACE_ON_PIP: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/performance/pip`,
  PARTNER_PERFORMANCE: (partnerUserId: string) =>
    `/admin/campaigns/partners/${encodeURIComponent(
      partnerUserId
    )}/performance`,
} as const;

/** GET /admin/campaigns/{campaignId}/performance */
export async function getCampaignPerformance(
  campaignId: string,
  params?: { period?: string; breakdown?: string }
): Promise<CampaignPerformanceResponse | null> {
  const url = withSearchParams(
    CAMPAIGN_PERFORMANCE_ENDPOINTS.PERFORMANCE(campaignId),
    {
      period:
        params?.period && params.period !== "all" ? params.period : undefined,
      breakdown:
        params?.breakdown && params.breakdown !== "none"
          ? params.breakdown
          : undefined,
    }
  );

  const res = await apiRequest<ApiEnvelope<CampaignPerformanceResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load campaign performance");
  }

  return res.data?.data ?? null;
}

/** GET /admin/campaigns/{campaignId}/performance/policy */
export async function getCampaignPerformancePolicy(
  campaignId: string
): Promise<CampaignPerformancePolicy | null> {
  const res = await apiRequest<
    ApiEnvelope<{ policy?: CampaignPerformancePolicy }>
  >(CAMPAIGN_PERFORMANCE_ENDPOINTS.POLICY(campaignId), { silent404: true });

  if (!res.ok || !res.data?.data) return null;
  return res.data.data.policy ?? null;
}

/** POST /admin/campaigns/{campaignId}/performance/evaluate */
export async function evaluateCampaignPerformance(
  campaignId: string
): Promise<CampaignEvaluationResponse | null> {
  const res = await apiRequest<ApiEnvelope<CampaignEvaluationResponse>>(
    CAMPAIGN_PERFORMANCE_ENDPOINTS.EVALUATE(campaignId),
    { method: "POST" }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to evaluate campaign performance");
  }

  return res.data?.data ?? null;
}

/** POST /admin/campaigns/{campaignId}/performance/pip */
export async function placeCampaignOnPip(params: {
  campaignId: string;
  payload: CampaignPipPayload;
}): Promise<{ success: boolean; message: string }> {
  const res = await apiRequest<
    ApiEnvelope<{ success?: boolean; message?: string }>
  >(CAMPAIGN_PERFORMANCE_ENDPOINTS.PLACE_ON_PIP(params.campaignId), {
    method: "POST",
    body: params.payload,
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to issue formal PIP");
  }

  return {
    success: true,
    message: res.data?.message ?? "Partner placed on PIP",
  };
}

/** GET /admin/campaigns/partners/{partnerUserId}/performance */
export async function getPartnerCampaignPerformance(
  partnerUserId: string
): Promise<PartnerCampaignPerformanceResponse | null> {
  const res = await apiRequest<ApiEnvelope<PartnerCampaignPerformanceResponse>>(
    CAMPAIGN_PERFORMANCE_ENDPOINTS.PARTNER_PERFORMANCE(partnerUserId),
    { silent404: true }
  );

  if (!res.ok || !res.data?.data) return null;
  return res.data.data;
}
