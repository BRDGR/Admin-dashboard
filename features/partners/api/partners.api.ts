import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type {
  PartnersResponse,
  PartnerRecord,
  PartnerDetailResponse,
} from "../types/partners.types";

const PARTNERS_ENDPOINTS = {
  LIST: "/admin/partners",
  LIST_NORMAL: "/admin/partners/normal",
  LIST_BYOP: "/admin/partners/byop",
  LIST_UNMATCHED: "/admin/partners/unmatched",
  DETAIL: (userId: string) => `/admin/partners/${encodeURIComponent(userId)}`,
  DELETE: (userId: string) => `/admin/partners/${encodeURIComponent(userId)}`,
} as const;

function normalizePartnerRecord(record: Partial<PartnerRecord>): PartnerRecord {
  const rawUser = record.user;
  const rawProfile = record.partnerProfile;

  const userAvatar =
    rawUser?.avatarUrl ??
    rawUser?.imageUrl ??
    rawProfile?.avatarUrl ??
    rawProfile?.imageUrl ??
    null;

  const fallbackUserId = rawUser?.id ?? rawProfile?.userId ?? "";

  return {
    user: {
      id: fallbackUserId,
      firstName: rawUser?.firstName ?? "",
      lastName: rawUser?.lastName ?? "",
      email: rawUser?.email ?? rawProfile?.contactEmail ?? "",
      role: rawUser?.role ?? "partner",
      isActive: rawUser?.isActive ?? true,
      emailVerifiedAt: rawUser?.emailVerifiedAt ?? null,
      lastLoginAt: rawUser?.lastLoginAt ?? null,
      createdAt: rawUser?.createdAt ?? rawProfile?.createdAt ?? "",
      updatedAt: rawUser?.updatedAt ?? rawProfile?.updatedAt,
      avatarUrl: userAvatar,
      imageUrl: userAvatar,
    },
    partnerProfile: {
      id: rawProfile?.id ?? fallbackUserId,
      userId: rawProfile?.userId ?? fallbackUserId,
      ecosystemId: rawProfile?.ecosystemId ?? null,
      bio: rawProfile?.bio ?? "",
      location: rawProfile?.location ?? "",
      languages: Array.isArray(rawProfile?.languages) ? rawProfile.languages : [],
      industries: Array.isArray(rawProfile?.industries)
        ? rawProfile.industries
        : [],
      marketsServed: Array.isArray(rawProfile?.marketsServed)
        ? rawProfile.marketsServed
        : [],
      yearsExperience:
        typeof rawProfile?.yearsExperience === "number"
          ? rawProfile.yearsExperience
          : 0,
      partnershipExperience: rawProfile?.partnershipExperience ?? "",
      capacity: rawProfile?.capacity ?? "full_time",
      niches: Array.isArray(rawProfile?.niches) ? rawProfile.niches : [],
      portfolio: Array.isArray(rawProfile?.portfolio) ? rawProfile.portfolio : [],
      contactEmail: rawProfile?.contactEmail ?? rawUser?.email ?? "",
      contactPhone: rawProfile?.contactPhone ?? "",
      isVetted: Boolean(rawProfile?.isVetted),
      createdAt: rawProfile?.createdAt ?? rawUser?.createdAt ?? "",
      updatedAt: rawProfile?.updatedAt ?? rawProfile?.createdAt ?? "",
      avatarUrl: userAvatar,
      imageUrl: userAvatar,
      socialAccounts: Array.isArray(rawProfile?.socialAccounts)
        ? rawProfile.socialAccounts
        : [],
    },
  };
}

async function fetchPartnerCollection(
  endpoint: string,
  page: number,
  limit: number
): Promise<PartnersResponse> {
  const url = withSearchParams(endpoint, { page, limit });
  const res = await apiRequest<ApiEnvelope<PartnersResponse>>(url);

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load partners");
  }

  const raw = res.data?.data;
  const partners = (raw?.partners ?? [])
    .filter(Boolean)
    .map(normalizePartnerRecord);
  return {
    partners,
    pagination: raw?.pagination ?? createEmptyPagination(page, partners.length),
  };
}

/** GET /admin/partners */
export function listPartners(page = 1, limit = 20): Promise<PartnersResponse> {
  return fetchPartnerCollection(PARTNERS_ENDPOINTS.LIST, page, limit);
}

/** GET /admin/partners/normal */
export function listNormalPartners(
  page = 1,
  limit = 20
): Promise<PartnersResponse> {
  return fetchPartnerCollection(PARTNERS_ENDPOINTS.LIST_NORMAL, page, limit);
}

/** GET /admin/partners/byop */
export function listByopPartners(
  page = 1,
  limit = 20
): Promise<PartnersResponse> {
  return fetchPartnerCollection(PARTNERS_ENDPOINTS.LIST_BYOP, page, limit);
}

/** Unmatched vetted partners ready for campaign matching */
export async function listUnmatchedPartners(
  page = 1,
  limit = 20
): Promise<PartnersResponse> {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(10, limit));
  const url = withSearchParams(PARTNERS_ENDPOINTS.LIST_UNMATCHED, {
    page: safePage,
    limit: safeLimit,
  });

  let res = await apiRequest<ApiEnvelope<PartnersResponse>>(url, {
    silent: true,
  });

  if (res.status === 400) {
    res = await apiRequest<ApiEnvelope<PartnersResponse>>(
      PARTNERS_ENDPOINTS.LIST_UNMATCHED,
      { silent: true }
    );
  }

  const baseData =
    res.ok && res.data?.data
      ? {
          partners: (res.data.data.partners ?? [])
            .filter(Boolean)
            .map(normalizePartnerRecord),
          pagination:
            res.data.data.pagination ??
            createEmptyPagination(
              safePage,
              res.data.data.partners?.length ?? 0
            ),
        }
      : res.status === 404 || res.status === 400
        ? await listPartners(safePage, safeLimit)
        : null;

  if (!baseData) {
    throw new Error(res.error ?? "Failed to load unmatched partners");
  }

  const vettedOnly = baseData.partners.filter((p) =>
    Boolean(p.partnerProfile?.isVetted)
  );
  return {
    partners: vettedOnly,
    pagination: {
      ...baseData.pagination,
      totalRecords: vettedOnly.length,
    },
  };
}

/** GET /admin/partners/{userId} */
export async function getPartner(userId: string): Promise<PartnerRecord | null> {
  const res = await apiRequest<ApiEnvelope<PartnerDetailResponse>>(
    PARTNERS_ENDPOINTS.DETAIL(userId)
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load partner profile");
  }

  const raw = (res.data?.data ?? res.data) as PartnerDetailResponse | undefined;
  if (!raw) return null;

  if (raw.partner?.user && raw.partner?.partnerProfile) {
    return normalizePartnerRecord(raw.partner);
  }

  if (Array.isArray(raw.partners) && raw.partners.length > 0) {
    return normalizePartnerRecord(raw.partners[0]);
  }

  if (raw.user && raw.partnerProfile) {
    return normalizePartnerRecord({
      user: raw.user,
      partnerProfile: raw.partnerProfile,
    });
  }

  return null;
}

/** DELETE /admin/partners/{userId} */
export async function deletePartner(
  partnerUserId: string
): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<{ success: boolean }>>(
    PARTNERS_ENDPOINTS.DELETE(partnerUserId),
    { method: "DELETE" }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to delete partner");
  }

  return { success: true };
}
