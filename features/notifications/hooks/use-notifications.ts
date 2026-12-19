import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listNotifications,
  getUnreadNotificationsCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from "../api/notifications.api";

export const notificationsQueryKeys = {
  all: ["admin", "notifications"] as const,
  list: (page: number, limit: number, type = "all") =>
    ["admin", "notifications", "list", page, limit, type] as const,
  unreadCount: (type = "all") =>
    ["admin", "notifications", "unread-count", type] as const,
} as const;

export function useNotifications(
  params?: { page?: number; limit?: number; type?: string },
  enabled = true
) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const type = params?.type ?? "all";

  return useQuery({
    queryKey: notificationsQueryKeys.list(page, limit, type),
    enabled,
    staleTime: 15_000,
    queryFn: () => listNotifications({ page, limit, type }),
  });
}

export function useUnreadNotificationsCount(type = "all", enabled = true) {
  return useQuery({
    queryKey: notificationsQueryKeys.unreadCount(type),
    enabled,
    refetchInterval: 30_000,
    staleTime: 15_000,
    retry: false,
    queryFn: () => getUnreadNotificationsCount(type),
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { id: string; type?: string }) =>
      markNotificationRead(params),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationsQueryKeys.all });
    },
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (type?: string) => markAllNotificationsRead(type),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationsQueryKeys.all });
      toast.success("All notifications marked as read");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { id: string; type?: string }) =>
      deleteNotification(params),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notificationsQueryKeys.all });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
