import type { Pagination } from "@/lib/types/common.types";

export type UserRole =
  | "partner"
  | "client"
  | "admin"
  | "ops_admin"
  | "super_admin"
  | "staff"
  | "reviewer"
  | "support";

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  emailVerifiedAt: string | null;
  lastLoginAt?: string | null;
  imageUrl?: string | null;
  avatarUrl?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface UsersResponse {
  users: AdminUser[];
  pagination: Pagination;
}
