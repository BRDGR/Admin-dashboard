import type { Pagination } from "@/lib/types/common.types";
import type { AdminUser } from "@features/users/types/users.types";

export interface PartnerPortfolioItem {
  url: string;
  title: string;
  description: string;
}

export interface PartnerSocialAccount {
  platform: string;
  handle: string;
  followers?: number;
  url?: string;
}

export interface PartnerProfile {
  id: string;
  userId: string;
  ecosystemId: string | null;
  bio: string;
  location: string;
  languages: string[];
  industries: string[];
  marketsServed: string[];
  yearsExperience: number;
  partnershipExperience: string;
  capacity: "full_time" | "part_time";
  niches: string[];
  portfolio: PartnerPortfolioItem[];
  contactEmail: string;
  contactPhone: string;
  isVetted: boolean;
  imageUrl?: string | null;
  avatarUrl?: string | null;
  socialAccounts?: PartnerSocialAccount[];
  createdAt: string;
  updatedAt: string;
}

export interface PartnerRecord {
  partnerProfile: PartnerProfile;
  user: AdminUser;
}

export interface PartnersResponse {
  partners: PartnerRecord[];
  pagination: Pagination;
}

export interface PartnerDetailResponse {
  partner?: PartnerRecord;
  partners?: PartnerRecord[];
  user?: AdminUser;
  partnerProfile?: PartnerProfile;
}

export interface PartnerEligibilityRequirement {
  label: string;
  status: boolean;
}

export interface PartnerEligibilityGate {
  accountComplete?: boolean;
  campaignEligible?: boolean;
  isVetted?: boolean;
  kycVerified?: boolean;
  monitoringAuthorisationGranted?: boolean;
  prerequisitesMet?: boolean;
  profileComplete?: boolean;
  socialAccountsConnected?: boolean;
  workHistoryComplete?: boolean;
}

export interface PartnerEligibilityData {
  campaignEligibility?: string;
  gate?: PartnerEligibilityGate;
  partnerUserId?: string;
  requirements?: PartnerEligibilityRequirement[];
  isEligible?: boolean;
  kycApproved?: boolean;
  vettingApproved?: boolean;
  hasSocialAccounts?: boolean;
  reasons?: string[];
}

export interface NormalizedPartnerEligibility {
  partnerUserId: string;
  isEligible: boolean;
  statusLabel: string;
  checks: {
    key: string;
    label: string;
    passed: boolean;
  }[];
  reasons: string[];
  raw: PartnerEligibilityData;
}

export interface VetPartnerPayload {
  isVetted: boolean;
  vettingNotes?: string;
}
