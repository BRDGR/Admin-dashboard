import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import {
  createEmptyPagination,
  type ApiEnvelope,
  type Pagination,
} from "@/lib/types/common.types";
import type {
  PendingChangesResponse,
  PendingChangeItem,
  ReviewPendingChangePayload,
} from "../types/pending-changes.types";

const PENDING_CHANGES_ENDPOINTS = {
  LIST: "/admin/pending-changes",
  DETAIL: (id: string) => `/admin/pending-changes/${encodeURIComponent(id)}`,
  REVIEW: (id: string) =>
    `/admin/pending-changes/${encodeURIComponent(id)}/review`,
} as const;

function unwrapPendingList(
  rawBody: unknown,
  fallbackPage: number
): PendingChangesResponse {
  if (!rawBody || typeof rawBody !== "object") {
    return {
      pendingChanges: [],
      pagination: createEmptyPagination(fallbackPage, 0),
    };
  }

  const envelope = rawBody as Record<string, unknown>;
  const inner =
    envelope.data !== undefined ? envelope.data : (rawBody as unknown);

  let items: PendingChangeItem[] = [];
  let pagination: Pagination | undefined;

  if (Array.isArray(inner)) {
    items = inner as PendingChangeItem[];
  } else if (inner && typeof inner === "object") {
    const obj = inner as {
      pendingChanges?: PendingChangeItem[];
      records?: PendingChangeItem[];
      items?: PendingChangeItem[];
      pagination?: Pagination;
    };
    items = obj.pendingChanges ?? obj.records ?? obj.items ?? [];
    pagination = obj.pagination;
  }

  if (!pagination && "pagination" in envelope && envelope.pagination) {
    pagination = envelope.pagination as Pagination;
  }

  return {
    pendingChanges: items,
    pagination: pagination ?? createEmptyPagination(fallbackPage, items.length),
  };
}

/** GET /admin/pending-changes */
export async function listPendingChanges(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<PendingChangesResponse> {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const url = withSearchParams(PENDING_CHANGES_ENDPOINTS.LIST, {
    page,
    limit,
    status:
      params?.status && params.status !== "all" ? params.status : undefined,
  });

  const res = await apiRequest<ApiEnvelope<PendingChangesResponse>>(url);
  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load pending changes"
    );
  }

  return unwrapPendingList(res.data, page);
}

/** GET /admin/pending-changes/{id} */
export async function getPendingChange(
  id: string
): Promise<PendingChangeItem | null> {
  const res = await apiRequest<
    ApiEnvelope<{ pendingChange?: PendingChangeItem } | PendingChangeItem>
  >(PENDING_CHANGES_ENDPOINTS.DETAIL(id));

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load pending change details"
    );
  }

  const raw = res.data?.data;
  if (!raw) return null;
  return "pendingChange" in raw
    ? (raw.pendingChange ?? null)
    : (raw as PendingChangeItem);
}

/** POST /admin/pending-changes/{id}/review */
export async function reviewPendingChange(params: {
  id: string;
  payload: ReviewPendingChangePayload;
}): Promise<PendingChangeItem | null> {
  const res = await apiRequest<
    ApiEnvelope<{ pendingChange?: PendingChangeItem }>
  >(PENDING_CHANGES_ENDPOINTS.REVIEW(params.id), {
    method: "POST",
    body: {
      decision: params.payload.decision,
      reviewNote: params.payload.reviewNote?.trim() || undefined,
    },
  });

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to submit pending change review"
    );
  }

  return res.data?.data?.pendingChange ?? null;
}
