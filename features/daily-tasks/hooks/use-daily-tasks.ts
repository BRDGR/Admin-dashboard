import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getAdminDailyTasksKpis,
  listAdminDailyTasks,
  listAllAdminDailyTasks,
  getAdminDailyTask,
  listDailyTaskSubmissions,
  approveDailyTask,
  rejectDailyTask,
  publishDailyTask,
} from "../api/daily-tasks.api";
import {
  listDailyTaskVerificationQueue,
  getDailyTaskSubmissionDetail,
  verifyDailyTaskSubmission,
  listDailyTaskNotifications,
  retryDailyTaskNotification,
  listDailyTaskAuditLog,
} from "../api/daily-tasks-ops.api";
import type {
  DailyTaskAuditParams,
  DailyTaskNotificationsParams,
  DailyTasksListParams,
  DailyTaskVerificationListParams,
  RejectDailyTaskPayload,
  VerifyDailyTaskSubmissionPayload,
} from "../types/daily-tasks.types";

export const dailyTasksQueryKeys = {
  all: ["admin", "daily-tasks"] as const,
  kpis: () => ["admin", "daily-tasks", "kpis"] as const,
  list: (params: DailyTasksListParams) =>
    [
      "admin",
      "daily-tasks",
      "list",
      params.page ?? 1,
      params.limit ?? 20,
      params.status ?? "all",
      params.orgId ?? "",
      params.search ?? "",
    ] as const,
  allPages: (orgId = "", status = "all") =>
    ["admin", "daily-tasks", "all-pages", orgId, status] as const,
  detail: (taskId: string) =>
    ["admin", "daily-tasks", "detail", taskId] as const,
  taskSubmissions: (taskId: string) =>
    ["admin", "daily-tasks", "task-submissions", taskId] as const,
  verifications: (params: DailyTaskVerificationListParams) =>
    [
      "admin",
      "daily-tasks",
      "verifications",
      params.page ?? 1,
      params.limit ?? 20,
      params.status ?? "all",
      params.taskId ?? "",
    ] as const,
  submissionDetail: (submissionId: string) =>
    ["admin", "daily-tasks", "submission-detail", submissionId] as const,
  notifications: (params: DailyTaskNotificationsParams) =>
    [
      "admin",
      "daily-tasks",
      "notifications",
      params.page ?? 1,
      params.limit ?? 20,
      params.status ?? "all",
      params.taskId ?? "",
    ] as const,
  audit: (params: DailyTaskAuditParams) =>
    [
      "admin",
      "daily-tasks",
      "audit",
      params.page ?? 1,
      params.limit ?? 20,
      params.taskId ?? "",
      params.actor ?? "all",
    ] as const,
} as const;

export function useAdminDailyTasksKpis() {
  return useQuery({
    queryKey: dailyTasksQueryKeys.kpis(),
    queryFn: getAdminDailyTasksKpis,
  });
}

export function useAdminDailyTasks(params: DailyTasksListParams = {}) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.list(params),
    placeholderData: keepPreviousData,
    queryFn: () => listAdminDailyTasks(params),
  });
}

export function useAllAdminDailyTasks(params?: {
  orgId?: string;
  status?: DailyTasksListParams["status"];
}) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.allPages(
      params?.orgId ?? "",
      params?.status ?? "all"
    ),
    queryFn: () => listAllAdminDailyTasks(params),
  });
}

export function useAdminDailyTask(taskId: string) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.detail(taskId),
    enabled: Boolean(taskId),
    queryFn: () => getAdminDailyTask(taskId),
  });
}

export function useDailyTaskSubmissions(taskId: string) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.taskSubmissions(taskId),
    enabled: Boolean(taskId),
    queryFn: () => listDailyTaskSubmissions(taskId),
  });
}

export function useApproveDailyTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { taskId: string; version?: number }) =>
      approveDailyTask(vars),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: dailyTasksQueryKeys.all });
      qc.invalidateQueries({
        queryKey: dailyTasksQueryKeys.detail(vars.taskId),
      });
      toast.success("Daily task approved and ready to publish");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRejectDailyTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { taskId: string; payload: RejectDailyTaskPayload }) =>
      rejectDailyTask(vars),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: dailyTasksQueryKeys.all });
      qc.invalidateQueries({
        queryKey: dailyTasksQueryKeys.detail(vars.taskId),
      });
      toast.success("Daily task rejected and returned to client");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function usePublishDailyTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => publishDailyTask(taskId),
    onSuccess: (_, taskId) => {
      qc.invalidateQueries({ queryKey: dailyTasksQueryKeys.all });
      qc.invalidateQueries({
        queryKey: dailyTasksQueryKeys.detail(taskId),
      });
      toast.success("Daily task published and partner notifications queued");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDailyTaskVerificationQueue(
  params: DailyTaskVerificationListParams = {}
) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.verifications(params),
    placeholderData: keepPreviousData,
    queryFn: () => listDailyTaskVerificationQueue(params),
  });
}

export function useDailyTaskSubmissionDetail(submissionId: string) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.submissionDetail(submissionId),
    enabled: Boolean(submissionId),
    queryFn: () => getDailyTaskSubmissionDetail(submissionId),
  });
}

export function useVerifyDailyTaskSubmission() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      submissionId: string;
      payload: VerifyDailyTaskSubmissionPayload;
    }) => verifyDailyTaskSubmission(vars),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: dailyTasksQueryKeys.all });
      qc.invalidateQueries({
        queryKey: dailyTasksQueryKeys.submissionDetail(vars.submissionId),
      });
      toast.success(`Submission marked as ${vars.payload.status}`);
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDailyTaskNotifications(
  params: DailyTaskNotificationsParams = {}
) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.notifications(params),
    placeholderData: keepPreviousData,
    queryFn: () => listDailyTaskNotifications(params),
  });
}

export function useRetryDailyTaskNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) =>
      retryDailyTaskNotification(notificationId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: dailyTasksQueryKeys.all });
      toast.success("Partner notification email re-queued");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDailyTaskAuditLog(params: DailyTaskAuditParams = {}) {
  return useQuery({
    queryKey: dailyTasksQueryKeys.audit(params),
    placeholderData: keepPreviousData,
    queryFn: () => listDailyTaskAuditLog(params),
  });
}
