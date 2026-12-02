import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import {
  createEmptyPagination,
  type ApiEnvelope,
  type Pagination,
} from "@/lib/types/common.types";
import type {
  DailyTaskAuditEntry,
  DailyTaskAuditParams,
  DailyTaskAuditResponse,
  DailyTaskNotification,
  DailyTaskNotificationsParams,
  DailyTaskNotificationsResponse,
  DailyTaskSubmission,
  DailyTaskVerificationItem,
  DailyTaskVerificationListParams,
  DailyTaskVerificationListResponse,
  VerifyDailyTaskSubmissionPayload,
} from "../types/daily-tasks.types";

export const DAILY_TASKS_OPS_ENDPOINTS = {
  SUBMISSIONS: "/admin/daily-tasks/submissions",
  SUBMISSION_DETAIL: (submissionId: string) =>
    `/admin/daily-tasks/submissions/${encodeURIComponent(submissionId)}`,
  VERIFY_SUBMISSION: (submissionId: string) =>
    `/admin/daily-tasks/submissions/${encodeURIComponent(submissionId)}/verify`,
  NOTIFICATIONS: "/admin/daily-tasks/notifications",
  RETRY_NOTIFICATION: (notificationId: string) =>
    `/admin/daily-tasks/notifications/${encodeURIComponent(notificationId)}/retry`,
  AUDIT: "/admin/daily-tasks/audit",
} as const;

function clampLimit(limit?: number, fallback = 20): number {
  if (!limit || limit < 1) return fallback;
  return Math.min(limit, 50);
}

/** GET /admin/daily-tasks/submissions */
export async function listDailyTaskVerificationQueue(
  params?: DailyTaskVerificationListParams
): Promise<DailyTaskVerificationListResponse> {
  const page = params?.page ?? 1;
  const limit = clampLimit(params?.limit, 20);
  const url = withSearchParams(DAILY_TASKS_OPS_ENDPOINTS.SUBMISSIONS, {
    page,
    limit,
    status:
      params?.status && params.status !== "all" ? params.status : undefined,
    taskId: params?.taskId || undefined,
  });

  const res = await apiRequest<
    ApiEnvelope<{
      items?: DailyTaskVerificationItem[];
      pagination?: Pagination;
    }>
  >(url, { silent404: true });

  if (res.status === 404) {
    return {
      items: [],
      pagination: createEmptyPagination(page, 0),
      endpointUnavailable: true,
    };
  }

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load verification queue"
    );
  }

  const raw = res.data?.data;
  const items = raw?.items ?? [];
  return {
    items,
    pagination: raw?.pagination ?? createEmptyPagination(page, items.length),
  };
}

/** GET /admin/daily-tasks/submissions/{submissionId} */
export async function getDailyTaskSubmissionDetail(
  submissionId: string
): Promise<DailyTaskVerificationItem | null> {
  const res = await apiRequest<ApiEnvelope<DailyTaskVerificationItem>>(
    DAILY_TASKS_OPS_ENDPOINTS.SUBMISSION_DETAIL(submissionId)
  );

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load submission detail"
    );
  }

  return res.data?.data ?? null;
}

/** POST /admin/daily-tasks/submissions/{submissionId}/verify */
export async function verifyDailyTaskSubmission(params: {
  submissionId: string;
  payload: VerifyDailyTaskSubmissionPayload;
}): Promise<DailyTaskSubmission | null> {
  const notes = params.payload.reviewerNotes?.trim();
  const res = await apiRequest<
    ApiEnvelope<{ submission?: DailyTaskSubmission }>
  >(DAILY_TASKS_OPS_ENDPOINTS.VERIFY_SUBMISSION(params.submissionId), {
    method: "POST",
    body: {
      status: params.payload.status,
      reviewerNotes: notes || undefined,
    },
  });

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to record verification decision"
    );
  }

  return res.data?.data?.submission ?? null;
}

/** GET /admin/daily-tasks/notifications */
export async function listDailyTaskNotifications(
  params?: DailyTaskNotificationsParams
): Promise<DailyTaskNotificationsResponse> {
  const page = params?.page ?? 1;
  const limit = clampLimit(params?.limit, 20);
  const url = withSearchParams(DAILY_TASKS_OPS_ENDPOINTS.NOTIFICATIONS, {
    page,
    limit,
    status:
      params?.status && params.status !== "all" ? params.status : undefined,
    taskId: params?.taskId || undefined,
  });

  const res = await apiRequest<
    ApiEnvelope<{
      notifications?: DailyTaskNotification[];
      items?: DailyTaskNotification[];
      pagination?: Pagination;
    }>
  >(url, { silent404: true });

  if (res.status === 404) {
    return {
      notifications: [],
      pagination: createEmptyPagination(page, 0),
      endpointUnavailable: true,
    };
  }

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message ||
        res.error ||
        "Failed to load task notification dispatch log"
    );
  }

  const raw = res.data?.data;
  const notifications = raw?.notifications ?? raw?.items ?? [];
  return {
    notifications,
    pagination:
      raw?.pagination ?? createEmptyPagination(page, notifications.length),
  };
}

/** POST /admin/daily-tasks/notifications/{notificationId}/retry */
export async function retryDailyTaskNotification(
  notificationId: string
): Promise<DailyTaskNotification | null> {
  const res = await apiRequest<
    ApiEnvelope<{ notification?: DailyTaskNotification }>
  >(DAILY_TASKS_OPS_ENDPOINTS.RETRY_NOTIFICATION(notificationId), {
    method: "POST",
  });

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message ||
        res.error ||
        "Failed to retry partner email notification"
    );
  }

  return res.data?.data?.notification ?? null;
}

/** GET /admin/daily-tasks/audit */
export async function listDailyTaskAuditLog(
  params?: DailyTaskAuditParams
): Promise<DailyTaskAuditResponse> {
  const page = params?.page ?? 1;
  const limit = clampLimit(params?.limit, 20);
  const url = withSearchParams(DAILY_TASKS_OPS_ENDPOINTS.AUDIT, {
    page,
    limit,
    taskId: params?.taskId || undefined,
    actor:
      params?.actor && params.actor !== "all" ? params.actor : undefined,
  });

  const res = await apiRequest<
    ApiEnvelope<{
      entries?: DailyTaskAuditEntry[];
      audit?: DailyTaskAuditEntry[];
      items?: DailyTaskAuditEntry[];
      pagination?: Pagination;
    }>
  >(url, { silent404: true });

  if (res.status === 404) {
    return {
      entries: [],
      pagination: createEmptyPagination(page, 0),
      endpointUnavailable: true,
    };
  }

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load daily task audit log"
    );
  }

  const raw = res.data?.data;
  const entries = raw?.entries ?? raw?.audit ?? raw?.items ?? [];
  return {
    entries,
    pagination: raw?.pagination ?? createEmptyPagination(page, entries.length),
  };
}
