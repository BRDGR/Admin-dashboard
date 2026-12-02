import type { Pagination } from "@/lib/types/common.types";
import type {
  KycStatus,
  KycDocumentItem,
  NormalizedKycDocument,
} from "./org-kyc.types";

export interface PartnerKycUserSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface PartnerKycRecord {
  kycRecordId: string;
  status: KycStatus;
  provider?: string;
  providerReferenceId?: string;
  decisionNotes?: string | null;
  documentType?: string;
  fileUrl?: string;
  documentUrl?: string;
  fileName?: string;
  documents?: KycDocumentItem[];
  normalizedDocuments?: NormalizedKycDocument[];
  submittedAt: string;
  decidedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  partnerUser: PartnerKycUserSummary;
  partnerProfile: { id: string };
}

export interface PartnerKycListResponse {
  records: PartnerKycRecord[];
  pagination: Pagination;
}

export interface SendPartnerReminderOptions {
  partnerProfileId?: string;
  kycRecordId?: string;
}
