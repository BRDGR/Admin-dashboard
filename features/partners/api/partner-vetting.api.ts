import { apiRequest } from "@http/api-client";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  PartnerEligibilityData,
  NormalizedPartnerEligibility,
  VetPartnerPayload,
} from "../types/partners.types";

const PARTNER_VETTING_ENDPOINTS = {
  ELIGIBILITY: (id: string) =>
    `/admin/partners/${encodeURIComponent(id)}/eligibility`,
  VET: (id: string) => `/admin/partners/${encodeURIComponent(id)}/vet`,
} as const;

function normalizeEligibility(
  partnerUserId: string,
  raw: PartnerEligibilityData
): NormalizedPartnerEligibility {
  const gate = raw.gate ?? {};

  const checks: NormalizedPartnerEligibility["checks"] =
    Array.isArray(raw.requirements) && raw.requirements.length > 0
      ? raw.requirements.map((req, idx) => ({
          key: `req-${idx}`,
          label: req.label,
          passed: Boolean(req.status),
        }))
      : [
          {
            key: "accountComplete",
            label: "Account Setup Complete",
            passed: Boolean(
              gate.accountComplete ?? gate.profileComplete ?? true
            ),
          },
          {
            key: "kycVerified",
            label: "Identity KYC Verified",
            passed: Boolean(gate.kycVerified ?? raw.kycApproved),
          },
          {
            key: "isVetted",
            label: "Admin Vetting Approved",
            passed: Boolean(gate.isVetted ?? raw.vettingApproved),
          },
          {
            key: "socialAccountsConnected",
            label: "Social Channels Connected",
            passed: Boolean(
              gate.socialAccountsConnected ?? raw.hasSocialAccounts
            ),
          },
          {
            key: "workHistoryComplete",
            label: "Partnership History Complete",
            passed: Boolean(gate.workHistoryComplete ?? true),
          },
          {
            key: "monitoringAuthorisationGranted",
            label: "Monitoring Authorization Granted",
            passed: Boolean(gate.monitoringAuthorisationGranted ?? true),
          },
        ];

  const isEligible = Boolean(
    gate.campaignEligible ??
      raw.isEligible ??
      raw.campaignEligibility?.toLowerCase() === "eligible"
  );

  return {
    partnerUserId: raw.partnerUserId ?? partnerUserId,
    isEligible,
    statusLabel:
      raw.campaignEligibility ?? (isEligible ? "Eligible" : "Incomplete"),
    checks,
    reasons: raw.reasons ?? [],
    raw,
  };
}

/** GET /admin/partners/{partnerUserId}/eligibility */
export async function getPartnerEligibility(
  partnerUserId: string,
  partnerProfileId?: string
): Promise<NormalizedPartnerEligibility | null> {
  let res = await apiRequest<ApiEnvelope<PartnerEligibilityData>>(
    PARTNER_VETTING_ENDPOINTS.ELIGIBILITY(partnerUserId),
    { silent404: true }
  );

  if (
    res.status === 404 &&
    partnerProfileId &&
    partnerProfileId !== partnerUserId
  ) {
    res = await apiRequest<ApiEnvelope<PartnerEligibilityData>>(
      PARTNER_VETTING_ENDPOINTS.ELIGIBILITY(partnerProfileId),
      { silent404: true }
    );
  }

  if (!res.ok || !res.data?.data) return null;
  return normalizeEligibility(partnerUserId, res.data.data);
}

/** PATCH /admin/partners/{partnerUserId}/vet */
export async function vetPartner(params: {
  partnerUserId: string;
  partnerProfileId?: string;
  payload: VetPartnerPayload;
}): Promise<{ isVetted: boolean }> {
  let res = await apiRequest<ApiEnvelope<{ isVetted: boolean }>>(
    PARTNER_VETTING_ENDPOINTS.VET(params.partnerUserId),
    {
      method: "PATCH",
      body: params.payload,
      silent404: true,
    }
  );

  if (
    res.status === 404 &&
    params.partnerProfileId &&
    params.partnerProfileId !== params.partnerUserId
  ) {
    res = await apiRequest<ApiEnvelope<{ isVetted: boolean }>>(
      PARTNER_VETTING_ENDPOINTS.VET(params.partnerProfileId),
      {
        method: "PATCH",
        body: params.payload,
      }
    );
  }

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to update partner vetting status");
  }

  return { isVetted: res.data?.data?.isVetted ?? params.payload.isVetted };
}
