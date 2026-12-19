import type { Pagination } from "@/lib/types/common.types";

export type NotificationType =
  | "campaign_assignment"
  | "campaign_activated"
  | "campaign_review"
  | "campaign_paused"
  | "kyc_status"
  | "byop_invite"
  | "organization_invite"
  | "pending_change"
  | "system_alert"
  | (string & {});

export interface NotificationPayload {
  message?: string;
  campaignId?: string;
  campaignName?: string;
  assignmentId?: string;
  organizationId?: string;
  organizationName?: string;
  kycStatus?: string;
  [key: string]: unknown;
}

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  payload: NotificationPayload;
  channel: string;
  readAt: string | null;
  sentAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse {
  notifications: NotificationItem[];
  unreadCount: number;
  pagination?: Pagination;
}

export interface UnreadCountResponse {
  unreadCount: number;
  count?: number;
}
