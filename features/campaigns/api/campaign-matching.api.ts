import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type {
  CampaignMatchPartner,
  CampaignMatchResponse,
  AssignCampaignPayload,
  CampaignAssignment,
  CampaignAssignmentsResponse,
} from "../types/campaigns.types";

function normalizeMatchPartner(
  raw: Record<string, unknown>
): CampaignMatchPartner {
  const nestedUser =
    (raw.user as Record<string, unknown> | undefined) ??
    (raw.partnerUser as Record<string, unknown> | undefined) ??
    (raw.partner as Record<string, unknown> | undefined);
  const nestedProfile =
    (raw.partnerProfile as Record<string, unknown> | undefined) ??
    (raw.profile as Record<string, unknown> | undefined);

  const userId =
    (typeof raw.userId === "string" && raw.userId) ||
    (typeof raw.partnerUserId === "string" && raw.partnerUserId) ||
    (nestedUser && typeof nestedUser.id === "string" ? nestedUser.id : "") ||
    (typeof raw.partnerId === "string" && raw.partnerId) ||
    (typeof raw.id === "string" ? raw.id : "");

  const partnerId =
    (typeof raw.partnerId === "string" && raw.partnerId) ||
    (nestedProfile && typeof nestedProfile.id === "string"
      ? nestedProfile.id
      : "") ||
    userId;

  const nestedFullName = nestedUser
    ? `${String(nestedUser.firstName ?? "")} ${String(
        nestedUser.lastName ?? ""
      )}`.trim() || (nestedUser.name as string | undefined)
    : undefined;

  const partnerEmail =
    (typeof raw.partnerEmail === "string" && raw.partnerEmail) ||
    (typeof raw.email === "string" && raw.email) ||
    (nestedUser && typeof nestedUser.email === "string"
      ? nestedUser.email
      : undefined);

  const partnerName =
    (typeof raw.partnerName === "string" && raw.partnerName) ||
    (typeof raw.name === "string" && raw.name) ||
    nestedFullName ||
    partnerEmail ||
    (userId ? `Partner ${userId.slice(0, 8)}` : "Partner");

  const matchScore =
    typeof raw.matchScore === "number"
      ? raw.matchScore
      : typeof raw.score === "number"
      ? raw.score
      : 0;

  return {
    ...(raw as unknown as CampaignMatchPartner),
    partnerId,
    userId,
    partnerName,
    partnerEmail,
    matchScore,
    niches: Array.isArray(raw.niches)
      ? (raw.niches as string[])
      : Array.isArray(nestedProfile?.niches)
      ? (nestedProfile.niches as string[])
      : undefined,
    markets: Array.isArray(raw.markets)
      ? (raw.markets as string[])
      : Array.isArray(nestedProfile?.marketsServed)
      ? (nestedProfile.marketsServed as string[])
      : undefined,
    capacity:
      (typeof raw.capacity === "string" && raw.capacity) ||
      (typeof nestedProfile?.capacity === "string"
        ? nestedProfile.capacity
        : undefined),
    location:
      (typeof raw.location === "string" && raw.location) ||
      (typeof nestedProfile?.location === "string"
        ? nestedProfile.location
        : undefined),
    isVetted:
      typeof raw.isVetted === "boolean"
        ? raw.isVetted
        : typeof nestedProfile?.isVetted === "boolean"
        ? nestedProfile.isVetted
        : undefined,
  };
}

function normalizeAssignment(
  raw: Record<string, unknown>
): CampaignAssignment {
  const nestedPartner =
    (raw.partner as Record<string, unknown> | undefined) ??
    (raw.partnerUser as Record<string, unknown> | undefined) ??
    (raw.user as Record<string, unknown> | undefined);

  const nestedName = nestedPartner
    ? `${String(nestedPartner.firstName ?? "")} ${String(
        nestedPartner.lastName ?? ""
      )}`.trim() || (nestedPartner.name as string | undefined)
    : undefined;

  const partnerUserId =
    (typeof raw.partnerUserId === "string" && raw.partnerUserId) ||
    (typeof raw.userId === "string" && raw.userId) ||
    (nestedPartner && typeof nestedPartner.id === "string"
      ? nestedPartner.id
      : undefined);

  const partnerId =
    (typeof raw.partnerId === "string" && raw.partnerId) ||
    (typeof raw.partnerProfileId === "string" && raw.partnerProfileId) ||
    partnerUserId ||
    "";

  const partnerEmail =
    (typeof raw.partnerEmail === "string" && raw.partnerEmail) ||
    (nestedPartner && typeof nestedPartner.email === "string"
      ? nestedPartner.email
      : undefined);

  const partnerName =
    (typeof raw.partnerName === "string" && raw.partnerName) ||
    nestedName ||
    partnerEmail;

  return {
    ...(raw as unknown as CampaignAssignment),
    id:
      (typeof raw.id === "string" && raw.id) ||
      (typeof raw.assignmentId === "string" && raw.assignmentId) ||
      `${partnerId || "assignment"}-${String(raw.assignedAt ?? "")}`,
    partnerId,
    partnerUserId,
    partnerName,
    partnerEmail,
  };
}

const CAMPAIGN_MATCHING_ENDPOINTS = {
  MATCH: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/match`,
  ASSIGN: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/assign`,
  ASSIGNMENTS: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/assignments`,
} as const;

/** GET /admin/campaigns/{campaignId}/match */
export async function listCampaignMatches(
  campaignId: string,
  params?: { minMatchScore?: number; limit?: number }
): Promise<CampaignMatchResponse> {
  const url = withSearchParams(CAMPAIGN_MATCHING_ENDPOINTS.MATCH(campaignId), {
    minMatchScore: params?.minMatchScore,
    limit: params?.limit,
  });

  const res = await apiRequest<ApiEnvelope<CampaignMatchResponse>>(url, {
    silent: true,
  });

  if (res.status === 409 || res.status === 400) {
    return {
      matches: [],
      totalMatches: 0,
      blockedReason:
        res.error ||
        "Campaign must be approved into Matching stage before partner matching can run.",
    };
  }

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load partner matches");
  }

  const raw = res.data?.data;
  const rawMatches = Array.isArray(raw?.matches) ? raw.matches : [];
  const matches = rawMatches.map((m) =>
    normalizeMatchPartner(m as unknown as Record<string, unknown>)
  );
  return {
    matches,
    totalMatches: raw?.totalMatches ?? matches.length,
  };
}

/** POST /admin/campaigns/{campaignId}/assign */
export async function assignCampaignPartners(params: {
  campaignId: string;
  payload: AssignCampaignPayload;
}): Promise<{ success: boolean; assignedCount: number }> {
  const res = await apiRequest<
    ApiEnvelope<{ success: boolean; assignedCount?: number }>
  >(CAMPAIGN_MATCHING_ENDPOINTS.ASSIGN(params.campaignId), {
    method: "POST",
    body: params.payload,
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to assign partners to campaign");
  }

  return {
    success: true,
    assignedCount:
      res.data?.data?.assignedCount ?? params.payload.partnerUserIds.length,
  };
}

/** GET /admin/campaigns/{campaignId}/assignments */
export async function listCampaignAssignments(
  campaignId: string,
  params?: { status?: string; page?: number; limit?: number }
): Promise<CampaignAssignmentsResponse> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 50;
  const url = withSearchParams(
    CAMPAIGN_MATCHING_ENDPOINTS.ASSIGNMENTS(campaignId),
    {
      status:
        params?.status && params.status !== "all" ? params.status : undefined,
      page,
      limit,
    }
  );

  const res = await apiRequest<ApiEnvelope<CampaignAssignmentsResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load campaign assignments");
  }

  const raw = res.data?.data;
  const rawList = Array.isArray(raw?.assignments) ? raw.assignments : [];
  const assignments = rawList.map((item) =>
    normalizeAssignment(item as unknown as Record<string, unknown>)
  );
  return {
    assignments,
    pagination:
      raw?.pagination ?? createEmptyPagination(page, assignments.length),
  };
}
