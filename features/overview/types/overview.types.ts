export interface OverviewPoint {
  key: string;
  label: string;
  fullLabel: string;
  totalUsers: number;
  activePartners: number;
  activeCampaigns: number;
  activePartnerships: number;
}

export interface OverviewDistributionSlice {
  key: string;
  label: string;
  value: number;
  color: string;
  href?: string;
}

export interface OverviewKycBreakdown {
  verified: number;
  pending: number;
  rejected: number;
  total: number;
}

export interface OverviewRecentPartnerItem {
  userId: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  location: string;
  industries: string[];
  isVetted: boolean;
  isByop: boolean;
  createdAt: string;
}

export interface OverviewRecentCampaignItem {
  id: string;
  name: string;
  organizationName: string;
  status: string;
  budget: number;
  currency: string;
  submittedAt: string;
}

export interface OverviewPendingKycItem {
  id: string;
  kind: "partner" | "organization";
  name: string;
  subtitle: string;
  status: string;
  submittedAt: string;
  href: string;
}

export interface OverviewMetricsData {
  totals: {
    totalUsers: number;
    activePartners: number;
    activeCampaigns: number;
    activePartnerships: number;
    totalOrganizations: number;
    verifiedOrganizations: number;
    activeUsersSample: number;
    verifiedUsersSample: number;
  };
  timelineSeries: OverviewPoint[];
  vsUsersSeries: OverviewPoint[];
  userRoleSlices: OverviewDistributionSlice[];
  partnerNetworkSlices: OverviewDistributionSlice[];
  campaignStageSlices: OverviewDistributionSlice[];
  compliance: {
    partnerKyc: OverviewKycBreakdown;
    orgKyc: OverviewKycBreakdown;
    pendingChangesCount: number;
    pendingCampaignsCount: number;
  };
  recentPartners: OverviewRecentPartnerItem[];
  recentCampaigns: OverviewRecentCampaignItem[];
  pendingKycQueue: OverviewPendingKycItem[];
  generatedAt: string;
}
