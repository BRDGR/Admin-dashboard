import type { Pagination } from "@/lib/types/common.types";
import type { AdminUser } from "@features/users/types/users.types";
import type { PartnerProfile } from "@features/partners/types/partners.types";

export interface AdminClientOrganization {
  id: string;
  name: string;
  companyType?: string | null;
  country?: string | null;
  website?: string | null;
  status?: string | null;
  isVerified?: boolean | null;
  role?: string | null;
  createdAt?: string | null;
}

export interface AdminClientRecord {
  id: string;
  user: AdminUser;
  organization?: AdminClientOrganization | null;
  organizations?: AdminClientOrganization[];
  partnerProfile?: PartnerProfile | null;
  createdAt?: string;
}

export interface ClientsResponse {
  clients: AdminClientRecord[];
  records?: AdminClientRecord[];
  partners?: AdminClientRecord[];
  pagination: Pagination;
}
