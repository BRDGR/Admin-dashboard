import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type {
  AdminCampaignQueueResponse,
  AdminCampaignQueueItem,
  Campaign360OverviewResponse,
  CampaignReviewPayload,
  CampaignActivatePayload,
} from "../types/campaigns.types";

const CAMPAIGN_QUEUE_ENDPOINTS = {
  QUEUE: "/admin/campaigns/queue",
  OVERVIEW_360: "/admin/campaigns/overview/360",
  REVIEW: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/review`,
  ACTIVATE: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/activate`,
} as const;

function parseCampaignRequirements(
  rawReq: Record<string, unknown> | string | undefined
): Record<string, unknown> {
  let obj: Record<string, unknown> = {};
  if (!rawReq) return obj;

  if (typeof rawReq === "string") {
    try {
      obj = JSON.parse(rawReq) as Record<string, unknown>;
    } catch {
      return {};
    }
  } else if (typeof rawReq === "object") {
    obj = { ...rawReq };
  }

  if (typeof obj.otherRequirements === "string") {
    try {
      const nested = JSON.parse(obj.otherRequirements) as Record<
        string,
        unknown
      >;
      obj = { ...obj, ...nested };
    } catch {
      // ignore unparseable nested field
    }
  }

  return obj;
}

export function normalizeCampaignItem(
  item: AdminCampaignQueueItem
): AdminCampaignQueueItem {
  const normalizedCurrency = item.budgetCurrency ?? item.currency ?? "USD";
  const normalizedBudget =
    item.budgetAmount !== undefined && item.budgetAmount !== null
      ? Number(item.budgetAmount)
      : typeof item.budgetMinor === "number"
      ? item.budgetMinor / 100
      : typeof item.budget === "number"
      ? item.budget
      : null;

  return {
    ...item,
    organizationName: item.organization?.name ?? item.organizationName,
    normalizedCurrency,
    normalizedBudget:
      normalizedBudget !== null && !Number.isNaN(normalizedBudget)
        ? normalizedBudget
        : null,
    parsedRequirements: parseCampaignRequirements(item.requirements),
  };
}

/** GET /admin/campaigns/queue */
export async function listCampaignQueue(params?: {
  page?: number;
  limit?: number;
}): Promise<AdminCampaignQueueResponse> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const url = withSearchParams(CAMPAIGN_QUEUE_ENDPOINTS.QUEUE, { page, limit });

  const res = await apiRequest<ApiEnvelope<AdminCampaignQueueResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load campaign queue");
  }

  const raw = res.data?.data;
  const list = (raw?.queue ?? raw?.campaigns ?? []).map(normalizeCampaignItem);

  return {
    queue: list,
    campaigns: list,
    pagination: raw?.pagination ?? createEmptyPagination(page, list.length),
  };
}

/** GET /admin/campaigns/overview/360 */
export async function getCampaign360Overview(params?: {
  period?: string;
  status?: string;
}): Promise<Campaign360OverviewResponse | null> {
  const url = withSearchParams(CAMPAIGN_QUEUE_ENDPOINTS.OVERVIEW_360, {
    period:
      params?.period && params.period !== "all" ? params.period : undefined,
    status:
      params?.status && params.status !== "all" ? params.status : undefined,
  });

  const res = await apiRequest<ApiEnvelope<Campaign360OverviewResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load Campaign 360 overview");
  }

  return res.data?.data ?? null;
}

/**
 * Resolves a single campaign by ID across paginated `/admin/campaigns/queue`
 * pages and falls back to `/admin/campaigns/overview/360` for active,
 * completed, or post-queue campaigns.
 */
export async function findAdminCampaignById(
  campaignId: string
): Promise<AdminCampaignQueueItem | null> {
  if (!campaignId) return null;

  let page = 1;
  let hasNext = true;
  const maxPagesSafety = 15;

  while (hasNext && page <= maxPagesSafety) {
    try {
      const queueRes = await listCampaignQueue({ page, limit: 50 });
      const match = queueRes.campaigns.find((c) => c.id === campaignId);
      if (match) return match;

      hasNext = Boolean(
        queueRes.pagination.hasNext && queueRes.pagination.nextPage
      );
      page = queueRes.pagination.nextPage ?? page + 1;
    } catch {
      break;
    }
  }

  try {
    const overview = await getCampaign360Overview();
    const overviewItem = (overview?.campaigns ?? []).find(
      (c) => c.id === campaignId
    );
    if (!overview || !overviewItem) return null;

    return normalizeCampaignItem({
      id: overviewItem.id,
      name: overviewItem.name,
      status: overviewItem.status as AdminCampaignQueueItem["status"],
      category: overviewItem.category,
      startDate: overviewItem.startDate,
      endDate: overviewItem.endDate,
      organization: overviewItem.organization,
      organizationId: overviewItem.organization?.id,
      organizationName: overviewItem.organization?.name,
      budgetCurrency: overview.summary?.currency ?? "USD",
      parsedRequirements: {
        targetTraffic: overviewItem.targetTraffic,
        totalTraffic: overviewItem.totalTraffic,
        achievementPct: overviewItem.achievementPct,
        partnersAssigned: overviewItem.partnersAssigned,
        activePartners: overviewItem.activePartners,
        targetPosition: overviewItem.targetPosition,
        actualPosition: overviewItem.actualPosition,
      },
    });
  } catch {
    return null;
  }
}

/** PATCH /admin/campaigns/{campaignId}/review */
export async function reviewCampaign(params: {
  campaignId: string;
  payload: CampaignReviewPayload;
}): Promise<AdminCampaignQueueItem | null> {
  const res = await apiRequest<ApiEnvelope<AdminCampaignQueueItem>>(
    CAMPAIGN_QUEUE_ENDPOINTS.REVIEW(params.campaignId),
    {
      method: "PATCH",
      body: params.payload,
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Campaign review failed");
  }

  return res.data?.data ? normalizeCampaignItem(res.data.data) : null;
}

/** PATCH /admin/campaigns/{campaignId}/activate */
export async function activateCampaign(params: {
  campaignId: string;
  payload?: CampaignActivatePayload;
}): Promise<AdminCampaignQueueItem | null> {
  const body = params.payload ?? {
    generateTrackingLinks: true,
    notifyPartners: true,
  };

  const res = await apiRequest<
    ApiEnvelope<{ success: boolean; campaign?: AdminCampaignQueueItem }>
  >(CAMPAIGN_QUEUE_ENDPOINTS.ACTIVATE(params.campaignId), {
    method: "PATCH",
    body,
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to activate campaign");
  }

  return res.data?.data?.campaign
    ? normalizeCampaignItem(res.data.data.campaign)
    : null;
}
