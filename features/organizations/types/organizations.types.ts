import type { Pagination } from "@/lib/types/common.types";

export interface Organization {
  id: string;
  name: string;
  email: string;
  logoUrl?: string | null;
  website?: string;
  description?: string;
  companyType?: string;
  legalEntityName?: string;
  country?: string;
  operatingRegions?: string[];
  status: string;
  isActive: boolean;
  isVerified: boolean;
  isDeleted: boolean;
  planId: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  closedAt: string | null;
  regulatoryInfo?: {
    regulator?: string;
    licenseNumber?: string;
    jurisdictions?: string[];
  };
  productsServices?: {
    primary?: string[];
    platforms?: string[];
  };
  existingPartnershipsContext?: {
    notes?: string;
    currentPartners?: number;
  };
  byoPartnersContext?: {
    notes?: string;
    hasBYOPartners?: boolean;
  };
}

export interface OrganizationOwner {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface OrganizationRecord {
  organization: Organization;
  owner: OrganizationOwner;
}

export interface OrganizationsResponse {
  organizations: OrganizationRecord[];
  pagination: Pagination;
}

export interface OrganizationStatusPayload {
  isActive?: boolean;
  isVerified?: boolean;
}
