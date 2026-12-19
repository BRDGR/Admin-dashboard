import type { Pagination } from "@/lib/types/common.types";
import type { AdminUser } from "@features/users/types/users.types";

export interface ByopAnalytics {
  totalRelationships: number;
  activePartners: number;
  linkedOrganizations: number;
  [key: string]: unknown;
}

export interface ByopRelationship {
  relationshipId: string;
  id?: string;
  clientOrgId?: string;
  partnerId?: string;
  createdAt: string;
  updatedAt: string;
  partner?: AdminUser;
  clientOrganization?: { id: string; name: string };
  status?: string;
  [key: string]: unknown;
}

export interface ByopRelationshipsResponse {
  records: ByopRelationship[];
  pagination: Pagination;
}

export interface AdminByopInvitePayload {
  clientOrgId: string;
  partnerEmail: string;
  firstName: string;
  lastName: string;
}
