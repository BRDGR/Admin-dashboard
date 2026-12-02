import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type {
  OrganizationsResponse,
  OrganizationRecord,
  Organization,
  OrganizationStatusPayload,
} from "../types/organizations.types";

const ORGANIZATIONS_ENDPOINTS = {
  LIST: "/admin/organizations",
  DETAIL: (orgId: string) => `/admin/organizations/${encodeURIComponent(orgId)}`,
  UPDATE_STATUS: (orgId: string) =>
    `/admin/organizations/${encodeURIComponent(orgId)}/status`,
} as const;

function normalizeOrgRecord(
  rec: OrganizationRecord | Organization
): OrganizationRecord {
  if ("organization" in rec && rec.organization) {
    return rec;
  }
  const org = rec as Organization;
  return {
    organization: org,
    owner: {
      id: "",
      firstName: "",
      lastName: "",
      email: org.email ?? "",
    },
  };
}

/** GET /admin/organizations */
export async function listOrganizations(
  page = 1,
  limit = 20
): Promise<OrganizationsResponse> {
  const url = withSearchParams(ORGANIZATIONS_ENDPOINTS.LIST, { page, limit });
  const res = await apiRequest<ApiEnvelope<OrganizationsResponse>>(url);

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load organizations");
  }

  const envelope = res.data as unknown as Record<string, unknown> | null;
  const payload = (envelope?.data ?? envelope) as
    | {
        organizations?: Array<OrganizationRecord | Organization>;
        pagination?: OrganizationsResponse["pagination"];
      }
    | null;

  const organizations = (payload?.organizations ?? []).map(normalizeOrgRecord);
  return {
    organizations,
    pagination:
      payload?.pagination ?? createEmptyPagination(page, organizations.length),
  };
}

/** GET /admin/organizations/{orgId} */
export async function getOrganization(
  orgId: string
): Promise<Organization | null> {
  const res = await apiRequest<ApiEnvelope<{ organization?: Organization }>>(
    ORGANIZATIONS_ENDPOINTS.DETAIL(orgId)
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load organization details");
  }

  const envelope = res.data as unknown as Record<string, unknown> | null;
  const payload = (envelope?.data ?? envelope) as
    | { organization?: Organization }
    | Organization
    | null;

  if (!payload) return null;
  return "organization" in payload
    ? (payload.organization ?? null)
    : (payload as Organization);
}

/** PATCH /admin/organizations/{orgId}/status */
export async function updateOrganizationStatus(
  orgId: string,
  payload: OrganizationStatusPayload
): Promise<Organization | null> {
  const res = await apiRequest<ApiEnvelope<{ organization?: Organization }>>(
    ORGANIZATIONS_ENDPOINTS.UPDATE_STATUS(orgId),
    {
      method: "PATCH",
      body: payload,
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to update organization status");
  }

  return res.data?.data?.organization ?? null;
}
