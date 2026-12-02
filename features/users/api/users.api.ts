import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import { createEmptyPagination, type ApiEnvelope } from "@/lib/types/common.types";
import type { UsersResponse, AdminUser } from "../types/users.types";

const USERS_ENDPOINTS = {
  LIST: "/admins/users",
} as const;

function normalizeUser(user: AdminUser): AdminUser {
  const resolvedAvatar = user.avatarUrl ?? user.imageUrl ?? null;
  return {
    ...user,
    avatarUrl: resolvedAvatar,
    imageUrl: resolvedAvatar,
  };
}

/** GET /admins/users */
export async function listUsers(params?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<UsersResponse> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const url = withSearchParams(USERS_ENDPOINTS.LIST, {
    page,
    limit,
    search: params?.search?.trim() || undefined,
  });

  const res = await apiRequest<ApiEnvelope<UsersResponse>>(url);
  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load platform users");
  }

  const raw = res.data?.data;
  const users = (raw?.users ?? []).map(normalizeUser);
  return {
    users,
    pagination: raw?.pagination ?? createEmptyPagination(page, users.length),
  };
}
