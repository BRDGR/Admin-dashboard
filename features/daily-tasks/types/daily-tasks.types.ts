import type { Pagination } from "@/lib/types/common.types";

export type DailyTaskPlatform = "X.com" | "LinkedIn" | "Instagram" | "Other";

export type DailyTaskTimezone =
  | "WAT"
  | "GMT"
  | "UTC"
  | "CET"
  | "EAT"
  | "EST"
  | "PST";

export type DailyTaskStatus =
  | "Draft"
  | "Pending Approval"
  | "Approved"
  | "Rejected"
  | "Published"
  | "Cancelled";

export type DailyTaskSubmissionStatus =
  | "Pending"
  | "Submitted"
  | "Under Verification"
  | "Verified"
  | "Changes Required"
  | "Failed Verification"
  | "Evidence Requested";

export type DailyTaskVerificationDecision =
  | "Verified"
  | "Changes Required"
  | "Failed Verification"
  | "Evidence Requested";

export type DailyTaskEvidenceType =
  | "URL only"
  | "URL + screenshot"
  | "URL + other evidence";

export type DailyTaskNotificationStatus = "Queued" | "Sent" | "Failed";

export type DailyTaskAuditActor = "Client" | "Reviewer" | "Partner" | "System";

export interface DailyTaskRequirements {
  wording?: string;
  requiredWording?: string;
  hashtags?: string;
  requiredLink?: string;
}

export interface DailyTask {
  /** Public human-readable code (e.g. "T-1042") used in UI & routes */
  id: string;
  /** Underlying database UUID */
  taskId?: string;
  title: string;
  clientId: string;
  clientName: string;
  platform: DailyTaskPlatform;
  status: DailyTaskStatus;
  /** Current working version (e.g. 1, 2) */
  version: number;
  /** Live published snapshot version visible to partners */
  publishedVersion?: number | null;
  /** Local datetime string (YYYY-MM-DDTHH:mm) in `timezone` */
  deadline: string;
  /** Server-resolved UTC ISO timestamp */
  deadlineAt?: string;
  timezone: DailyTaskTimezone | string;
  instructions: string;
  requirements: DailyTaskRequirements;
  evidenceType: DailyTaskEvidenceType;
  /** 0 to 5 resubmissions allowed beyond initial submission */
  allowedResubmissions: number;
  assignedPartnerIds: string[];
  rejectionReason?: string | null;
  requestedPublicationAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyTaskSubmission {
  /** Assignment UUID */
  id: string;
  /** Public task code (e.g. "T-1042") or UUID */
  taskId: string;
  /** Partner user UUID */
  partnerId: string;
  partnerName: string;
  status: DailyTaskSubmissionStatus;
  attemptNumber: number;
  postUrl?: string | null;
  evidenceName?: string | null;
  evidenceUrl?: string | null;
  reviewerNotes?: string | null;
  confirmedOwnWork?: boolean;
  submittedAt?: string | null;
  verifiedAt?: string | null;
  taskVersion?: number;
}

export interface DailyTaskVerificationItem {
  task: DailyTask;
  submission: DailyTaskSubmission;
}

export interface DailyTaskNotification {
  id: string;
  taskId: string;
  partnerId: string;
  partnerName: string;
  status: DailyTaskNotificationStatus;
  errorMessage?: string | null;
  sentAt?: string | null;
  createdAt?: string;
}

export interface DailyTaskAuditEntry {
  id?: string;
  timestamp: string;
  createdAt?: string;
  actor: DailyTaskAuditActor;
  actorName?: string;
  action: string;
  targetObject: string;
  taskId?: string;
  reason?: string | null;
}

export interface AdminDailyTasksKpis {
  pendingApprovalCount: number;
  approvedNotPublishedCount: number;
  submissionsToVerifyCount: number;
  pastDeadlineUnverifiedCount: number;
  failedNotificationsCount?: number;
  totalTasks?: number;
  publishedCount?: number;
}

export interface DailyTasksListParams {
  page?: number;
  limit?: number;
  status?: DailyTaskStatus | "all";
  orgId?: string;
  search?: string;
}

export interface DailyTasksListResponse {
  tasks: DailyTask[];
  pagination: Pagination;
  endpointUnavailable?: boolean;
}

export interface DailyTaskDetailResponse {
  task: DailyTask;
  submissions?: DailyTaskSubmission[];
}

export interface DailyTaskVerificationListParams {
  page?: number;
  limit?: number;
  status?: DailyTaskSubmissionStatus | "all";
  taskId?: string;
}

export interface DailyTaskVerificationListResponse {
  items: DailyTaskVerificationItem[];
  pagination: Pagination;
  endpointUnavailable?: boolean;
}

export interface DailyTaskNotificationsParams {
  page?: number;
  limit?: number;
  status?: DailyTaskNotificationStatus | "all";
  taskId?: string;
}

export interface DailyTaskNotificationsResponse {
  notifications: DailyTaskNotification[];
  pagination: Pagination;
  endpointUnavailable?: boolean;
}

export interface DailyTaskAuditParams {
  page?: number;
  limit?: number;
  taskId?: string;
  actor?: DailyTaskAuditActor | "all";
}

export interface DailyTaskAuditResponse {
  entries: DailyTaskAuditEntry[];
  pagination: Pagination;
  endpointUnavailable?: boolean;
}

export interface RejectDailyTaskPayload {
  rejectionReason: string;
}

export interface VerifyDailyTaskSubmissionPayload {
  status: DailyTaskVerificationDecision;
  reviewerNotes?: string;
}
