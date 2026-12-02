import type { Pagination } from "@/lib/types/common.types";

export type CampaignStatus =
  | "submitted"
  | "in_review"
  | "approved"
  | "rejected"
  | "changes_requested"
  | "active"
  | "paused"
  | "completed"
  | "matching"
  | "assigned"
  | "pending_review"
  | "cancelled";

export type CampaignReviewAction = "approve" | "reject" | "request_changes";
export type CampaignAssignmentStatus =
  | "assigned"
  | "accepted"
  | "declined"
  | "expired";

export interface AdminCampaignQueueItem {
  id: string;
  name: string;
  status: CampaignStatus;
  organizationId?: string;
  organizationName?: string;
  organization?: {
    id: string;
    name: string;
    [key: string]: unknown;
  };
  category?: string;
  startDate?: string;
  endDate?: string;
  budgetAmount?: string | number;
  budgetCurrency?: string;
  budgetMinor?: number;
  budget?: number;
  currency?: string;
  normalizedBudget?: number | null;
  normalizedCurrency?: string;
  parsedRequirements?: Record<string, unknown>;
  idealPartnerType?: string;
  partnershipModel?: string;
  targetRegions?: string[];
  targetNiches?: string[];
  requirements?: Record<string, unknown> | string;
  reviewStage?: string;
  submittedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface AdminCampaignQueueResponse {
  queue?: AdminCampaignQueueItem[];
  campaigns: AdminCampaignQueueItem[];
  pagination: Pagination;
}

export interface CampaignReviewPayload {
  status: CampaignStatus;
  reason?: string;
  rejectionReason?: string;
  notes?: string;
  requestedChanges?: string[];
}

export interface CampaignMaterialFile {
  id?: string;
  url: string;
  publicId?: string;
  fileName?: string;
  name?: string;
  mimeType?: string;
  type?: string;
  format?: string;
  fileSize?: string | number;
  size?: number;
  thumbnailUrl?: string;
  duration?: number;
}

export interface NormalizedMaterialAsset {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  mediaKind: "image" | "video" | "document";
  sizeBytes: number | null;
  thumbnailUrl: string | null;
}

export interface CampaignMaterialShare {
  id: string;
  shareId?: string;
  campaignId?: string;
  title?: string;
  description?: string;
  notes?: string;
  files?: CampaignMaterialFile[];
  assets?: CampaignMaterialFile[];
  normalizedAssets?: NormalizedMaterialAsset[];
  sharedBy?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
  createdAt?: string;
  updatedAt?: string;
  [key: string]: unknown;
}

export interface CampaignMaterialsResponse {
  materials?: CampaignMaterialShare[];
  shares: CampaignMaterialShare[];
  pagination?: Pagination;
}

export interface CampaignSharedMaterialResponse {
  share: CampaignMaterialShare | null;
}

export interface MatchScoreBreakdown {
  audienceReach?: number;
  geoFit?: number;
  verticalFit?: number;
  pastPerformance?: number;
}

export interface CampaignMatchPartner {
  partnerId: string;
  userId: string;
  partnerName: string;
  partnerEmail?: string;
  matchScore: number;
  scoreBreakdown?: MatchScoreBreakdown;
  niches?: string[];
  markets?: string[];
  capacity?: string;
  location?: string;
  isVetted?: boolean;
}

export interface CampaignMatchResponse {
  matches: CampaignMatchPartner[];
  totalMatches: number;
  blockedReason?: string;
}

export interface AssignCampaignPayload {
  partnerUserIds: string[];
  destinationUrl: string;
  invitationType?: "standard" | "exclusive" | "direct";
  customMessage?: string;
}

export interface CampaignAssignment {
  id: string;
  campaignId: string;
  partnerId: string;
  partnerUserId?: string;
  partnerName?: string;
  partnerEmail?: string;
  status: CampaignAssignmentStatus;
  invitationType?: string;
  trackingLink?: string;
  assignedAt: string;
  respondedAt?: string;
  [key: string]: unknown;
}

export interface CampaignAssignmentsResponse {
  assignments: CampaignAssignment[];
  pagination: Pagination;
}

export interface CampaignActivatePayload {
  generateTrackingLinks?: boolean;
  notifyPartners?: boolean;
}

export interface Campaign360Summary {
  totalCampaigns: number;
  activeCampaigns: number;
  matchingCampaigns: number;
  pendingReviewCampaigns: number;
  completedCampaigns: number;
  cancelledCampaigns?: number;
  totalBudgetAllocated?: number;
  totalConversions?: number;
  averageRoi?: number;
  currency?: string;
  [key: string]: unknown;
}

export interface Campaign360CampaignItem {
  id: string;
  name: string;
  status: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  organization?: { id: string; name: string };
  targetTraffic?: number;
  totalTraffic?: number;
  achievementPct?: number;
  partnersAssigned?: number;
  activePartners?: number;
  targetPosition?: number;
  actualPosition?: number;
  [key: string]: unknown;
}

export interface Campaign360OverviewResponse {
  summary: Campaign360Summary;
  campaigns: Campaign360CampaignItem[];
  pagination: Pagination;
}

export interface CampaignPerformanceData {
  clicks: number;
  impressions: number;
  conversions: number;
  spend: number;
  revenue: number;
  conversionRate: number;
  roas: number;
  status: string;
  period?: string;
  [key: string]: unknown;
}

export interface CampaignPerformanceResponse {
  performance: CampaignPerformanceData;
}

export interface PartnerCampaignPerformanceResponse {
  performance?: {
    partnerUserId?: string;
    partnerName?: string;
    clicks: number;
    impressions?: number;
    conversions: number;
    spend?: number;
    revenue?: number;
    conversionRate: number;
    roas?: number;
    status?: string;
    [key: string]: unknown;
  };
  campaigns?: AdminCampaignQueueItem[];
  [key: string]: unknown;
}

export interface CampaignEvaluationResponse {
  evaluation: {
    passed: boolean;
    currentMetrics: Record<string, unknown>;
    thresholds: Record<string, unknown>;
    flags: string[];
    recommendedAction: string;
  };
}

export interface CampaignPerformancePolicy {
  campaignId?: string;
  minConversionRate?: number;
  maxCpa?: number;
  minWeeklyConversions?: number;
  evaluationFrequencyDays?: number;
  autoPauseOnBreach?: boolean;
  lastEvaluatedAt?: string;
  [key: string]: unknown;
}

export interface CampaignPipPayload {
  partnerUserId?: string;
  reason: string;
  durationDays: number;
  targetMetrics: {
    minConversionRate?: number;
    minConversions?: number;
    [key: string]: number | undefined;
  };
  autoPauseOnFailure?: boolean;
}
