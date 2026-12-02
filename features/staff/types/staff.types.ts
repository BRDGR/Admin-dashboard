import type { Pagination } from "@/lib/types/common.types";

export type StaffRole = "admin" | "ops_admin" | "super_admin";

export interface StaffMember {
  id: string;
  staffRecordId?: string;
  firstName: string;
  lastName: string;
  email: string;
  role: StaffRole;
  staffRole?: string;
  isActive: boolean;
  imageUrl?: string | null;
  avatarUrl?: string | null;
  emailVerifiedAt?: string | null;
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface StaffResponse {
  staff: StaffMember[];
  pagination: Pagination;
}

export interface CreateStaffPayload {
  firstName: string;
  lastName: string;
  email: string;
  role: StaffRole;
}
