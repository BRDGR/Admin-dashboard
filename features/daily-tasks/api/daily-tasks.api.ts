import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import {
  createEmptyPagination,
  type ApiEnvelope,
} from "@/lib/types/common.types";
import type {
  AdminDailyTasksKpis,
  DailyTask,
  DailyTaskDetailResponse,
  DailyTasksListParams,
  DailyTasksListResponse,
  DailyTaskSubmission,
  RejectDailyTaskPayload,
} from "../types/daily-tasks.types";

const LEGACY_MOCK_KEYS = [
  "brdgr_daily_tasks_v1",
  "brdgr_daily_submissions_v1",
  "brdgr_daily_notifications_v1",
  "brdgr_daily_audit_v1",
] as const;

if (typeof window !== "undefined") {
  for (const key of LEGACY_MOCK_KEYS) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage quota / privacy mode exceptions
    }
  }
}

export const DAILY_TASKS_ENDPOINTS = {
  KPIS: "/admin/daily-tasks/kpis",
  LIST: "/admin/daily-tasks",
  DETAIL: (taskId: string) =>
    `/admin/daily-tasks/${encodeURIComponent(taskId)}`,
  TASK_SUBMISSIONS: (taskId: string) =>
    `/admin/daily-tasks/${encodeURIComponent(taskId)}/submissions`,
  APPROVE: (taskId: string) =>
    `/admin/daily-tasks/${encodeURIComponent(taskId)}/approve`,
  REJECT: (taskId: string) =>
    `/admin/daily-tasks/${encodeURIComponent(taskId)}/reject`,
  PUBLISH: (taskId: string) =>
    `/admin/daily-tasks/${encodeURIComponent(taskId)}/publish`,
} as const;

const MAX_PAGE_SIZE = 50;

function clampPageSize(limit?: number, fallback = 20): number {
  if (!limit || limit < 1) return fallback;
  return Math.min(limit, MAX_PAGE_SIZE);
}

/** GET /admin/daily-tasks/kpis */
export async function getAdminDailyTasksKpis(): Promise<AdminDailyTasksKpis> {
  const res = await apiRequest<ApiEnvelope<Partial<AdminDailyTasksKpis>>>(
    DAILY_TASKS_ENDPOINTS.KPIS,
    { silent404: true }
  );

  if (res.status === 404) {
    return {
      pendingApprovalCount: 0,
      approvedNotPublishedCount: 0,
      submissionsToVerifyCount: 0,
      pastDeadlineUnverifiedCount: 0,
      failedNotificationsCount: 0,
      totalTasks: 0,
      publishedCount: 0,
    };
  }

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load daily task KPIs"
    );
  }

  const raw = res.data?.data;
  return {
    pendingApprovalCount: raw?.pendingApprovalCount ?? 0,
    approvedNotPublishedCount: raw?.approvedNotPublishedCount ?? 0,
    submissionsToVerifyCount: raw?.submissionsToVerifyCount ?? 0,
    pastDeadlineUnverifiedCount: raw?.pastDeadlineUnverifiedCount ?? 0,
    failedNotificationsCount: raw?.failedNotificationsCount,
    totalTasks: raw?.totalTasks,
    publishedCount: raw?.publishedCount,
  };
}

/** GET /admin/daily-tasks */
export async function listAdminDailyTasks(
  params?: DailyTasksListParams
): Promise<DailyTasksListResponse> {
  const page = params?.page ?? 1;
  const limit = clampPageSize(params?.limit, 20);
  const url = withSearchParams(DAILY_TASKS_ENDPOINTS.LIST, {
    page,
    limit,
    status:
      params?.status && params.status !== "all" ? params.status : undefined,
    orgId: params?.orgId || undefined,
    search: params?.search?.trim() || undefined,
  });

  const res = await apiRequest<ApiEnvelope<DailyTasksListResponse>>(url, {
    silent404: true,
  });

  if (res.status === 404) {
    return {
      tasks: [],
      pagination: createEmptyPagination(page, 0),
      endpointUnavailable: true,
    };
  }

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load daily tasks"
    );
  }

  const raw = res.data?.data;
  const tasks = raw?.tasks ?? [];
  return {
    tasks,
    pagination: raw?.pagination ?? createEmptyPagination(page, tasks.length),
  };
}

/**
 * Walks pagination (`hasNext`) up to max page size (50) so client-side
 * status tab counts reflect every task across pages per Daily Tasks API spec.
 */
export async function listAllAdminDailyTasks(params?: {
  orgId?: string;
  status?: DailyTasksListParams["status"];
}): Promise<DailyTask[]> {
  const collected: DailyTask[] = [];
  let page = 1;
  let hasNext = true;
  const maxPagesSafety = 25;

  while (hasNext && page <= maxPagesSafety) {
    const res = await listAdminDailyTasks({
      page,
      limit: MAX_PAGE_SIZE,
      orgId: params?.orgId,
      status: params?.status,
    });
    collected.push(...res.tasks);
    hasNext = Boolean(res.pagination.hasNext && res.pagination.nextPage);
    page = res.pagination.nextPage ?? page + 1;
  }

  return collected;
}

/** GET /admin/daily-tasks/{taskId} */
export async function getAdminDailyTask(
  taskId: string
): Promise<DailyTaskDetailResponse | null> {
  const res = await apiRequest<
    ApiEnvelope<DailyTaskDetailResponse | DailyTask>
  >(DAILY_TASKS_ENDPOINTS.DETAIL(taskId));

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load daily task detail"
    );
  }

  const raw = res.data?.data;
  if (!raw) return null;
  if ("task" in raw) {
    return {
      task: raw.task,
      submissions: raw.submissions,
    };
  }
  return { task: raw };
}

/** GET /admin/daily-tasks/{taskId}/submissions */
export async function listDailyTaskSubmissions(
  taskId: string
): Promise<DailyTaskSubmission[]> {
  const res = await apiRequest<
    ApiEnvelope<{ submissions?: DailyTaskSubmission[] }>
  >(DAILY_TASKS_ENDPOINTS.TASK_SUBMISSIONS(taskId));

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to load task submissions"
    );
  }

  return res.data?.data?.submissions ?? [];
}

/** POST /admin/daily-tasks/{taskId}/approve */
export async function approveDailyTask(params: {
  taskId: string;
  version?: number;
}): Promise<DailyTask | null> {
  const res = await apiRequest<ApiEnvelope<{ task?: DailyTask }>>(
    DAILY_TASKS_ENDPOINTS.APPROVE(params.taskId),
    {
      method: "POST",
      body:
        params.version !== undefined ? { version: params.version } : undefined,
    }
  );

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to approve daily task"
    );
  }

  return res.data?.data?.task ?? null;
}

/** POST /admin/daily-tasks/{taskId}/reject */
export async function rejectDailyTask(params: {
  taskId: string;
  payload: RejectDailyTaskPayload;
}): Promise<DailyTask | null> {
  const reason = params.payload.rejectionReason.trim();
  const res = await apiRequest<ApiEnvelope<{ task?: DailyTask }>>(
    DAILY_TASKS_ENDPOINTS.REJECT(params.taskId),
    {
      method: "POST",
      body: {
        rejectionReason: reason,
        reason,
      },
    }
  );

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to reject daily task"
    );
  }

  return res.data?.data?.task ?? null;
}

/** POST /admin/daily-tasks/{taskId}/publish */
export async function publishDailyTask(
  taskId: string
): Promise<DailyTask | null> {
  const res = await apiRequest<ApiEnvelope<{ task?: DailyTask }>>(
    DAILY_TASKS_ENDPOINTS.PUBLISH(taskId),
    {
      method: "POST",
    }
  );

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.message || res.error || "Failed to publish daily task"
    );
  }

  return res.data?.data?.task ?? null;
}
