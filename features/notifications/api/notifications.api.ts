import { apiRequest } from "@http/api-client";
import { withSearchParams } from "@http/url";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  NotificationsResponse,
  NotificationItem,
  UnreadCountResponse,
} from "../types/notifications.types";

const NOTIFICATIONS_ENDPOINTS = {
  LIST: "/notifications",
  UNREAD_COUNT: "/notifications/unread-count",
  MARK_READ: (id: string) => `/notifications/${encodeURIComponent(id)}/read`,
  MARK_ALL_READ: "/notifications/read-all",
  DELETE: (id: string) => `/notifications/${encodeURIComponent(id)}`,
} as const;

/** GET /notifications */
export async function listNotifications(params?: {
  page?: number;
  limit?: number;
  type?: string;
}): Promise<NotificationsResponse> {
  const url = withSearchParams(NOTIFICATIONS_ENDPOINTS.LIST, {
    page: params?.page ?? 1,
    limit: params?.limit ?? 20,
    type: params?.type && params.type !== "all" ? params.type : undefined,
  });

  const res = await apiRequest<ApiEnvelope<NotificationsResponse>>(url, {
    silent404: true,
    timeoutMs: 8000,
  });

  if (!res.ok || !res.data?.data) {
    return { notifications: [], unreadCount: 0 };
  }

  const raw = res.data.data;
  const notifications = raw.notifications ?? [];
  return {
    notifications,
    unreadCount:
      typeof raw.unreadCount === "number"
        ? raw.unreadCount
        : notifications.filter((n) => !n.readAt).length,
    pagination: raw.pagination,
  };
}

/** GET /notifications/unread-count */
export async function getUnreadNotificationsCount(
  type?: string
): Promise<number> {
  const url = withSearchParams(NOTIFICATIONS_ENDPOINTS.UNREAD_COUNT, {
    type: type && type !== "all" ? type : undefined,
  });

  const res = await apiRequest<ApiEnvelope<UnreadCountResponse>>(url, {
    silent404: true,
    silent: true,
    timeoutMs: 8000,
  });

  if (!res.ok || !res.data?.data) return 0;
  return res.data.data.unreadCount ?? res.data.data.count ?? 0;
}

/** PATCH /notifications/{notificationId}/read */
export async function markNotificationRead(params: {
  id: string;
  type?: string;
}): Promise<NotificationItem | null> {
  const url = withSearchParams(NOTIFICATIONS_ENDPOINTS.MARK_READ(params.id), {
    type: params.type,
  });

  const res = await apiRequest<ApiEnvelope<NotificationItem>>(url, {
    method: "PATCH",
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to mark notification as read");
  }

  return res.data?.data ?? null;
}

/** PATCH /notifications/read-all */
export async function markAllNotificationsRead(
  type?: string
): Promise<{ success: boolean }> {
  const url = withSearchParams(NOTIFICATIONS_ENDPOINTS.MARK_ALL_READ, {
    type,
  });

  const res = await apiRequest<ApiEnvelope<{ success: boolean }>>(url, {
    method: "PATCH",
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to mark all notifications as read");
  }

  return { success: true };
}

/** DELETE /notifications/{notificationId} */
export async function deleteNotification(params: {
  id: string;
  type?: string;
}): Promise<{ success: boolean }> {
  const url = withSearchParams(NOTIFICATIONS_ENDPOINTS.DELETE(params.id), {
    type: params.type,
  });

  const res = await apiRequest<ApiEnvelope<{ success: boolean }>>(url, {
    method: "DELETE",
  });

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to delete notification");
  }

  return { success: true };
}
