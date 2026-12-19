import type { Pagination } from "@/lib/types/common.types";

export type KycStatus =
  | "pending"
  | "verified"
  | "failed"
  | "rejected"
  | "approved";

export interface KycDocumentItem {
  id?: string;
  documentType?: string;
  url?: string;
  fileUrl?: string;
  fileName?: string;
  uploadedAt?: string;
}

export interface NormalizedKycDocument {
  id: string;
  documentType: string;
  url: string;
  fileName: string;
  uploadedAt: string | null;
}

export interface KycReviewPayload {
  status: KycStatus;
  decisionNotes?: string;
}

export interface KycRecord {
  id: string;
  orgId: string;
  status: KycStatus;
  provider: string;
  providerReferenceId: string;
  decisionNotes: string | null;
  documentType?: string;
  fileUrl?: string;
  documentUrl?: string;
  fileName?: string;
  documents?: KycDocumentItem[];
  normalizedDocuments?: NormalizedKycDocument[];
  submittedAt: string;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface KycRecordWithOrg {
  kycRecord: KycRecord;
  organization: { id: string; name: string };
}

export interface OrgKycListResponse {
  records: KycRecordWithOrg[];
  pagination: Pagination;
}
