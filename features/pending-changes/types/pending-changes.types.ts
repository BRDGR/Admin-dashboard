import type { Pagination } from "@/lib/types/common.types";

export type PendingChangeStatus = "pending" | "approved" | "rejected";

export interface PendingChangeActor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface PendingChangeItem {
  id: string;
  method?: string;
  routeKey?: string;
  urlParams?: Record<string, unknown>;
  body?: Record<string, unknown>;
  status: PendingChangeStatus;
  reviewNote?: string | null;
  decidedAt?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  requesterId?: string;
  requester?: PendingChangeActor;
  reviewer?: PendingChangeActor | null;
}

export interface PendingChangesResponse {
  pendingChanges: PendingChangeItem[];
  pagination: Pagination;
}

export interface ReviewPendingChangePayload {
  decision: "approved" | "rejected";
  reviewNote?: string;
}
