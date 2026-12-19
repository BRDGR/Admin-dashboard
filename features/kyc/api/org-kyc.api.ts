import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type {
  OrgKycListResponse,
  KycRecord,
  KycRecordWithOrg,
  KycDocumentItem,
  NormalizedKycDocument,
  KycReviewPayload,
} from "../types/org-kyc.types";

const ORG_KYC_ENDPOINTS = {
  LIST: "/admin/kyc/",
  DETAIL: (kycRecordId: string) =>
    `/admin/kyc/${encodeURIComponent(kycRecordId)}`,
  BY_ORG: (orgId: string) =>
    `/admin/kyc/organizations/${encodeURIComponent(orgId)}/kyc`,
  REVIEW: (kycRecordId: string) =>
    `/admin/kyc/${encodeURIComponent(kycRecordId)}/review`,
  REMINDER: (orgId: string) =>
    `/admin/kyc/organizations/${encodeURIComponent(orgId)}/reminder`,
} as const;

export function normalizeKycDocuments(
  docs: KycDocumentItem[] | undefined,
  fallback: {
    documentType?: string;
    fileUrl?: string;
    documentUrl?: string;
    fileName?: string;
  },
  defaultDocType: string
): NormalizedKycDocument[] {
  if (Array.isArray(docs) && docs.length > 0) {
    return docs.map((d, idx) => ({
      id: d.id ?? `doc-${idx}`,
      documentType: d.documentType || defaultDocType,
      url: d.url || d.fileUrl || "",
      fileName:
        d.fileName ||
        `${defaultDocType.toLowerCase().replace(/\s+/g, "_")}.pdf`,
      uploadedAt: d.uploadedAt ?? null,
    }));
  }

  if (
    fallback.documentType ||
    fallback.fileUrl ||
    fallback.documentUrl ||
    fallback.fileName
  ) {
    return [
      {
        id: "doc-primary",
        documentType: fallback.documentType || defaultDocType,
        url: fallback.fileUrl || fallback.documentUrl || "",
        fileName: fallback.fileName || "submitted_document.pdf",
        uploadedAt: null,
      },
    ];
  }

  return [];
}

function normalizeOrgKycRecord(record: KycRecord): KycRecord {
  return {
    ...record,
    provider: record.provider?.trim() || "SumSub",
    normalizedDocuments: normalizeKycDocuments(
      record.documents,
      record,
      "Corporate Registration Document"
    ),
  };
}

/** GET /admin/kyc/ */
export async function listOrgKyc(
  page = 1,
  limit = 20
): Promise<OrgKycListResponse> {
  const url = withSearchParams(ORG_KYC_ENDPOINTS.LIST, { page, limit });
  const res = await apiRequest<ApiEnvelope<OrgKycListResponse>>(url);

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load organization KYC queue");
  }

  const raw = (res.data?.data ?? res.data) as
    | Partial<OrgKycListResponse>
    | undefined;
  const records: KycRecordWithOrg[] = (raw?.records ?? []).map((item) => ({
    organization: item.organization,
    kycRecord: normalizeOrgKycRecord(item.kycRecord),
  }));

  return {
    records,
    pagination: raw?.pagination ?? createEmptyPagination(page, records.length),
  };
}

/** GET /admin/kyc/organizations/{orgId}/kyc */
export async function getOrganizationKyc(
  orgId: string
): Promise<KycRecord | null> {
  const res = await apiRequest<ApiEnvelope<Record<string, unknown>>>(
    ORG_KYC_ENDPOINTS.BY_ORG(orgId),
    { silent404: true }
  );

  if (!res.ok || !res.data) return null;
  const d = (res.data.data ?? res.data) as Record<string, unknown>;
  const records = d.records as
    | Array<{ kycRecord?: KycRecord } & KycRecord>
    | undefined;
  const candidate =
    (d.kycRecord as KycRecord | undefined) ??
    records?.[0]?.kycRecord ??
    records?.[0] ??
    (d.id ? (d as unknown as KycRecord) : null);

  return candidate ? normalizeOrgKycRecord(candidate) : null;
}

/** GET /admin/kyc/{kycRecordId} */
export async function getOrgKycRecord(
  kycRecordId: string
): Promise<KycRecord | null> {
  const res = await apiRequest<ApiEnvelope<Record<string, unknown>>>(
    ORG_KYC_ENDPOINTS.DETAIL(kycRecordId)
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load organization KYC record");
  }

  const d = (res.data?.data ?? res.data) as Record<string, unknown> | null;
  if (!d) return null;
  const candidate =
    (d.kycRecord as KycRecord | undefined) ??
    (d.id ? (d as unknown as KycRecord) : null);

  return candidate ? normalizeOrgKycRecord(candidate) : null;
}

/** PATCH /admin/kyc/{kycRecordId}/review */
export async function reviewOrgKyc(params: {
  kycRecordId: string;
  payload: KycReviewPayload;
  orgId?: string;
}): Promise<{ success: boolean }> {
  const candidates = [
    ORG_KYC_ENDPOINTS.REVIEW(params.kycRecordId),
    ORG_KYC_ENDPOINTS.DETAIL(params.kycRecordId),
    ...(params.orgId
      ? [
          `/admin/kyc/organizations/${encodeURIComponent(params.orgId)}/review`,
          ORG_KYC_ENDPOINTS.BY_ORG(params.orgId),
        ]
      : []),
  ];

  let lastError = "Failed to save organization KYC review decision";
  for (const path of candidates) {
    const res = await apiRequest<ApiEnvelope<unknown>>(path, {
      method: "PATCH",
      body: params.payload,
      silent404: true,
    });
    if (res.ok) return { success: true };
    lastError = res.error ?? lastError;
    if (res.status !== 404 && res.status !== 405) break;
  }

  throw new Error(lastError);
}

/** POST /admin/kyc/organizations/{orgId}/reminder */
export async function sendOrganizationKycReminder(
  orgId: string
): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<unknown>>(
    ORG_KYC_ENDPOINTS.REMINDER(orgId),
    {
      method: "POST",
      body: {},
    }
  );

  if (!res.ok || res.error) {
    throw new Error(
      res.error ?? "Failed to send KYC reminder notification to organization"
    );
  }

  return { success: true };
}
