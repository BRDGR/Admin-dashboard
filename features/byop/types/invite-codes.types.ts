import type { Pagination } from "@/lib/types/common.types";

export interface AdminInviteCodeUsageItem {
  id?: string;
  userId?: string;
  partnerEmail?: string;
  partnerName?: string;
  joinedAt?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface AdminInviteCodeRecord {
  id: string;
  orgId: string;
  code: string;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  organization?: {
    id: string;
    name: string;
    companyType?: string;
  };
  usages?: AdminInviteCodeUsageItem[];
  [key: string]: unknown;
}

export interface AdminInviteCodesResponse {
  inviteCodes: AdminInviteCodeRecord[];
  pagination?: Pagination;
}
