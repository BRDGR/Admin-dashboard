import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type { AdminUser } from "@features/users/types/users.types";
import type {
  ByopRelationshipsResponse,
  ByopRelationship,
  AdminByopInvitePayload,
} from "../types/byop.types";

const BYOP_ENDPOINTS = {
  RELATIONSHIPS: "/admin/byop/relationships",
  RELATIONSHIP_DETAIL: (relationshipId: string) =>
    `/admin/byop/relationships/${encodeURIComponent(relationshipId)}`,
  CLEANUP_INVITATIONS: "/admin/byop/invitations",
  INVITE_PARTNER: "/byop/invite",
} as const;

export function normalizeByopRelationship(
  raw: Record<string, unknown>
): ByopRelationship {
  const nestedRel =
    raw.relationship && typeof raw.relationship === "object"
      ? (raw.relationship as Record<string, unknown>)
      : null;

  const base = nestedRel ? { ...nestedRel, ...raw } : raw;

  const rawOrg =
    (base.clientOrganization as { id?: string; name?: string } | undefined) ??
    (base.organization as { id?: string; name?: string } | undefined);

  const clientOrgId =
    rawOrg?.id ??
    (typeof base.clientOrgId === "string" ? base.clientOrgId : undefined) ??
    (typeof base.orgId === "string" ? base.orgId : undefined) ??
    "";

  const clientOrganization =
    rawOrg?.id || rawOrg?.name || clientOrgId
      ? {
          id: rawOrg?.id || clientOrgId,
          name: rawOrg?.name || (clientOrgId ? `Org ${clientOrgId.slice(0, 8)}…` : "Organization"),
        }
      : undefined;

  const partner =
    (base.partner as AdminUser | undefined) ??
    (base.partnerUser as AdminUser | undefined) ??
    (base.user as AdminUser | undefined);

  const relationshipId =
    (typeof base.relationshipId === "string" && base.relationshipId) ||
    (typeof nestedRel?.id === "string" && nestedRel.id) ||
    (typeof base.id === "string" && base.id) ||
    "";

  return {
    ...(base as ByopRelationship),
    relationshipId,
    clientOrgId: clientOrgId || undefined,
    partner,
    clientOrganization,
    createdAt:
      (typeof base.createdAt === "string" && base.createdAt) ||
      (typeof nestedRel?.createdAt === "string" && nestedRel.createdAt) ||
      "",
    updatedAt:
      (typeof base.updatedAt === "string" && base.updatedAt) ||
      (typeof nestedRel?.updatedAt === "string" && nestedRel.updatedAt) ||
      "",
  };
}

/** GET /admin/byop/relationships */
export async function listByopRelationships(params?: {
  page?: number;
  limit?: number;
  search?: string;
  clientOrgId?: string;
}): Promise<ByopRelationshipsResponse> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const url = withSearchParams(BYOP_ENDPOINTS.RELATIONSHIPS, {
    page,
    limit,
    search: params?.search?.trim() || undefined,
    clientOrgId: params?.clientOrgId || undefined,
  });

  const res = await apiRequest<ApiEnvelope<ByopRelationshipsResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load BYOP relationships");
  }

  const raw = res.data?.data;
  const rawRecords = Array.isArray(raw?.records) ? raw.records : [];
  const records = rawRecords.map((item) =>
    normalizeByopRelationship(item as unknown as Record<string, unknown>)
  );

  return {
    records,
    pagination: raw?.pagination ?? createEmptyPagination(page, records.length),
  };
}

/** GET /admin/byop/relationships/{relationshipId} */
export async function getByopRelationship(
  relationshipId: string
): Promise<ByopRelationship | null> {
  const res = await apiRequest<ApiEnvelope<Record<string, unknown>>>(
    BYOP_ENDPOINTS.RELATIONSHIP_DETAIL(relationshipId)
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load BYOP relationship details");
  }

  const data = res.data?.data;
  if (!data || typeof data !== "object") return null;

  if (Array.isArray(data.records) && data.records.length > 0) {
    return normalizeByopRelationship(
      data.records[0] as Record<string, unknown>
    );
  }

  return normalizeByopRelationship(data);
}

/** POST /byop/invite */
export async function inviteByopPartner(
  payload: AdminByopInvitePayload
): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<unknown>, AdminByopInvitePayload>(
    BYOP_ENDPOINTS.INVITE_PARTNER,
    {
      method: "POST",
      body: payload,
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to send BYOP partner invitation");
  }

  return { success: true };
}

/** DELETE /admin/byop/invitations */
export async function cleanupExpiredByopInvitations(): Promise<{
  success: boolean;
}> {
  const res = await apiRequest<ApiEnvelope<unknown>>(
    BYOP_ENDPOINTS.CLEANUP_INVITATIONS,
    {
      method: "DELETE",
    }
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to clean up expired BYOP invitations");
  }

  return { success: true };
}
