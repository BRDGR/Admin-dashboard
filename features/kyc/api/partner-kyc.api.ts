import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type { KycReviewPayload } from "../types/org-kyc.types";
import type {
  PartnerKycListResponse,
  PartnerKycRecord,
  SendPartnerReminderOptions,
} from "../types/partner-kyc.types";
import { normalizeKycDocuments } from "./org-kyc.api";

const PARTNER_KYC_ENDPOINTS = {
  LIST: "/admin/partners/kyc/records",
  DETAIL: (kycRecordId: string) =>
    `/admin/partners/kyc/records/${encodeURIComponent(kycRecordId)}`,
  REVIEW: (kycRecordId: string) =>
    `/admin/partners/kyc/records/${encodeURIComponent(kycRecordId)}/review`,
  REMINDER: (partnerUserId: string) =>
    `/admin/partners/kyc/${encodeURIComponent(partnerUserId)}/reminder`,
} as const;

function normalizePartnerKycRecord(record: PartnerKycRecord): PartnerKycRecord {
  return {
    ...record,
    provider: record.provider?.trim() || "SumSub",
    normalizedDocuments: normalizeKycDocuments(
      record.documents,
      record,
      "Government Photo Identification"
    ),
  };
}

/** GET /admin/partners/kyc/records */
export async function listPartnerKyc(
  page = 1,
  limit = 20
): Promise<PartnerKycListResponse> {
  const url = withSearchParams(PARTNER_KYC_ENDPOINTS.LIST, { page, limit });
  const res = await apiRequest<ApiEnvelope<PartnerKycListResponse>>(url);

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load partner KYC records");
  }

  const raw = (res.data?.data ?? res.data) as
    | Partial<PartnerKycListResponse>
    | undefined;
  const records = (raw?.records ?? []).map(normalizePartnerKycRecord);

  return {
    records,
    pagination: raw?.pagination ?? createEmptyPagination(page, records.length),
  };
}

/** GET /admin/partners/kyc/records/{kycRecordId} */
export async function getPartnerKycRecord(
  kycRecordId: string
): Promise<PartnerKycRecord | null> {
  const res = await apiRequest<ApiEnvelope<Record<string, unknown>>>(
    PARTNER_KYC_ENDPOINTS.DETAIL(kycRecordId)
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load partner KYC record");
  }

  const d = (res.data?.data ?? res.data) as Record<string, unknown> | null;
  if (!d) return null;

  const records = d.records as
    | Array<{ kycRecord?: PartnerKycRecord } & PartnerKycRecord>
    | undefined;
  const candidate =
    (d.kycRecord as PartnerKycRecord | undefined) ??
    records?.[0]?.kycRecord ??
    records?.[0] ??
    (d.kycRecordId ? (d as unknown as PartnerKycRecord) : null);

  return candidate ? normalizePartnerKycRecord(candidate) : null;
}

/** PATCH /admin/partners/kyc/records/{kycRecordId}/review */
export async function reviewPartnerKyc(params: {
  kycRecordId: string;
  payload: KycReviewPayload;
}): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<unknown>>(
    PARTNER_KYC_ENDPOINTS.REVIEW(params.kycRecordId),
    {
      method: "PATCH",
      body: params.payload,
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to save partner KYC decision");
  }

  return { success: true };
}

/** POST /admin/partners/kyc/{partnerUserId}/reminder */
export async function sendPartnerKycReminder(
  partnerUserId: string,
  options?: SendPartnerReminderOptions
): Promise<{ success: boolean }> {
  const candidates: string[] = [
    PARTNER_KYC_ENDPOINTS.REMINDER(partnerUserId),
    ...(options?.kycRecordId
      ? [
          `/admin/partners/kyc/records/${encodeURIComponent(
            options.kycRecordId
          )}/reminder`,
        ]
      : []),
    `/admin/kyc/partners/${encodeURIComponent(partnerUserId)}/reminder`,
    ...(options?.partnerProfileId
      ? [PARTNER_KYC_ENDPOINTS.REMINDER(options.partnerProfileId)]
      : []),
  ];

  let lastError = "Failed to send KYC reminder notification to partner";
  for (const path of candidates) {
    const res = await apiRequest<ApiEnvelope<unknown>>(path, {
      method: "POST",
      body: {},
      silent: true,
    });
    if (res.ok) return { success: true };
    lastError = res.error ?? lastError;
    if (res.status !== 404 && res.status !== 405) break;
  }

  throw new Error(lastError);
}
