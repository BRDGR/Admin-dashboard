import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  AdminInviteCodesResponse,
  AdminInviteCodeRecord,
  AdminInviteCodeUsageItem,
} from "../types/invite-codes.types";

const INVITE_CODES_ENDPOINTS = {
  LIST: "/admin/invite",
  DETAIL: (codeId: string) => `/admin/invite/${encodeURIComponent(codeId)}`,
} as const;

function normalizeInviteCodeRecord(
  raw: Record<string, unknown>
): AdminInviteCodeRecord {
  const nested =
    raw.inviteCode && typeof raw.inviteCode === "object"
      ? (raw.inviteCode as Record<string, unknown>)
      : null;

  const base = nested ? { ...nested, ...raw } : raw;

  return {
    ...(base as AdminInviteCodeRecord),
    id:
      (typeof nested?.id === "string" && nested.id) ||
      (typeof base.id === "string" && base.id) ||
      "",
    orgId:
      (typeof base.orgId === "string" && base.orgId) ||
      ((base.organization as { id?: string } | undefined)?.id ?? ""),
    code: typeof base.code === "string" ? base.code : "",
    usedCount: typeof base.usedCount === "number" ? base.usedCount : 0,
    maxUses: typeof base.maxUses === "number" ? base.maxUses : null,
    expiresAt: typeof base.expiresAt === "string" ? base.expiresAt : null,
    isActive: typeof base.isActive === "boolean" ? base.isActive : true,
    createdAt: typeof base.createdAt === "string" ? base.createdAt : "",
    organization: base.organization as AdminInviteCodeRecord["organization"],
    usages: Array.isArray(base.usages)
      ? (base.usages as AdminInviteCodeUsageItem[])
      : undefined,
  };
}

/** GET /admin/invite */
export async function listAdminInviteCodes(params?: {
  orgId?: string;
  page?: number;
  limit?: number;
}): Promise<AdminInviteCodesResponse> {
  const url = withSearchParams(INVITE_CODES_ENDPOINTS.LIST, {
    orgId: params?.orgId || undefined,
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
  });

  const res = await apiRequest<ApiEnvelope<AdminInviteCodesResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load organization invite codes");
  }

  const raw = res.data?.data;
  const rawCodes = Array.isArray(raw?.inviteCodes) ? raw.inviteCodes : [];
  return {
    inviteCodes: rawCodes.map((c) =>
      normalizeInviteCodeRecord(c as unknown as Record<string, unknown>)
    ),
    pagination: raw?.pagination,
  };
}

/** GET /admin/invite/{codeId} */
export async function getAdminInviteCode(
  codeId: string
): Promise<AdminInviteCodeRecord | null> {
  const res = await apiRequest<ApiEnvelope<Record<string, unknown>>>(
    INVITE_CODES_ENDPOINTS.DETAIL(codeId)
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load invite code details");
  }

  const raw = res.data?.data;
  if (!raw || typeof raw !== "object") return null;
  return normalizeInviteCodeRecord(raw);
}
