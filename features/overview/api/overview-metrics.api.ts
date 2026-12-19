import { format, subDays, startOfDay } from "date-fns";
import { listUsers } from "@features/users/api/users.api";
import { listPartners } from "@features/partners/api/partners.api";
import { listOrganizations } from "@features/organizations/api/organizations.api";
import { listPartnerKyc } from "@features/kyc/api/partner-kyc.api";
import { listOrgKyc } from "@features/kyc/api/org-kyc.api";
import { listPendingChanges } from "@features/pending-changes/api/pending-changes.api";
import {
  listCampaignQueue,
  getCampaign360Overview,
} from "@features/campaigns/api/campaign-queue.api";
import { listCampaignAssignments } from "@features/campaigns/api/campaign-matching.api";
import { listByopRelationships } from "@features/byop/api/byop-relationships.api";
import { getByopAnalytics } from "@features/byop/api/byop-analytics.api";
import type { AdminUser } from "@features/users/types/users.types";
import type { PartnerRecord } from "@features/partners/types/partners.types";
import type { PartnerKycRecord } from "@features/kyc/types/partner-kyc.types";
import type {
  AdminCampaignQueueItem,
  CampaignAssignment,
} from "@features/campaigns/types/campaigns.types";
import type {
  OverviewDistributionSlice,
  OverviewKycBreakdown,
  OverviewMetricsData,
  OverviewPendingKycItem,
  OverviewPoint,
  OverviewRecentCampaignItem,
  OverviewRecentPartnerItem,
} from "../types/overview.types";

const MAX_PAGES = 5;
const PAGE_LIMIT = 50;

async function fetchAllUsers(): Promise<{
  users: AdminUser[];
  totalRecords: number;
}> {
  const first = await listUsers({ page: 1, limit: PAGE_LIMIT }).catch(() => null);
  if (!first) return { users: [], totalRecords: 0 };

  const totalPages = Math.min(first.pagination.totalPages || 1, MAX_PAGES);
  if (totalPages <= 1) {
    return {
      users: first.users,
      totalRecords: first.pagination.totalRecords ?? first.users.length,
    };
  }

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      listUsers({ page: i + 2, limit: PAGE_LIMIT }).catch(() => null)
    )
  );

  const all = [...first.users];
  for (const r of rest) {
    if (r?.users) all.push(...r.users);
  }
  return {
    users: all,
    totalRecords: first.pagination.totalRecords ?? all.length,
  };
}

async function fetchAllPartners(): Promise<PartnerRecord[]> {
  const first = await listPartners(1, PAGE_LIMIT).catch(() => null);
  if (!first) return [];

  const totalPages = Math.min(first.pagination.totalPages || 1, MAX_PAGES);
  if (totalPages <= 1) return first.partners;

  const rest = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, i) =>
      listPartners(i + 2, PAGE_LIMIT).catch(() => null)
    )
  );

  const all = [...first.partners];
  for (const r of rest) {
    if (r?.partners) all.push(...r.partners);
  }
  return all;
}

function toTimestamp(dateStr?: string | null): number | null {
  if (!dateStr) return null;
  const ms = new Date(dateStr).getTime();
  return Number.isNaN(ms) ? null : ms;
}

function normalizeDay(ms: number): number {
  return startOfDay(new Date(ms)).getTime();
}

function isRunningCampaignStatus(status?: string): boolean {
  const s = (status ?? "").toLowerCase();
  return s === "active" || s === "live";
}

function classifyCampaignStage(
  status?: string
): "pending" | "matching" | "assigned" | "active" | "closed" {
  const s = (status ?? "").toLowerCase().trim();
  if (s === "pending" || s === "pending_review" || s === "draft" || s === "submitted") {
    return "pending";
  }
  if (s === "matching" || s === "approved" || s === "ready_for_matching") {
    return "matching";
  }
  if (s === "assigned" || s === "matched") {
    return "assigned";
  }
  if (s === "active" || s === "live" || s === "running") {
    return "active";
  }
  return "closed";
}

function summarizeKycStatuses(statuses: Array<string | undefined>): OverviewKycBreakdown {
  let verified = 0;
  let pending = 0;
  let rejected = 0;

  for (const raw of statuses) {
    const s = (raw ?? "pending").toLowerCase();
    if (s === "verified" || s === "approved") verified += 1;
    else if (s === "rejected" || s === "declined") rejected += 1;
    else pending += 1;
  }

  return {
    verified,
    pending,
    rejected,
    total: statuses.length,
  };
}

function buildOverviewSeries(params: {
  userDates: number[];
  totalUsers: number;
  partnerDates: number[];
  activePartners: number;
  campaignDates: number[];
  activeCampaigns: number;
  partnershipDates: number[];
  activePartnerships: number;
}): { timelineSeries: OverviewPoint[]; vsUsersSeries: OverviewPoint[] } {
  const todayMs = startOfDay(new Date()).getTime();
  const allDays = [
    ...params.userDates,
    ...params.partnerDates,
    ...params.campaignDates,
    ...params.partnershipDates,
  ].map(normalizeDay);

  const earliestMs =
    allDays.length > 0
      ? Math.min(...allDays)
      : normalizeDay(subDays(new Date(), 30).getTime());

  const startDayMs =
    earliestMs >= todayMs
      ? normalizeDay(subDays(new Date(todayMs), 6).getTime())
      : earliestMs;

  const uniqueDays = new Set<number>([startDayMs, todayMs]);
  for (const d of allDays) uniqueDays.add(d);

  const totalSpanDays = Math.max(
    1,
    Math.round((todayMs - startDayMs) / 86_400_000)
  );
  const stepDays = Math.max(1, Math.ceil(totalSpanDays / 10));
  for (let d = startDayMs; d <= todayMs; d += stepDays * 86_400_000) {
    uniqueDays.add(normalizeDay(d));
  }

  const sortedDays = Array.from(uniqueDays).sort((a, b) => a - b);

  const userOffset = Math.max(0, params.totalUsers - params.userDates.length);
  const partnerOffset = Math.max(
    0,
    params.activePartners - params.partnerDates.length
  );
  const campaignOffset = Math.max(
    0,
    params.activeCampaigns - params.campaignDates.length
  );
  const partnershipOffset = Math.max(
    0,
    params.activePartnerships - params.partnershipDates.length
  );

  const countUpTo = (dates: number[], dayEndMs: number) =>
    dates.filter((ms) => ms <= dayEndMs).length;

  const timelineSeries: OverviewPoint[] = sortedDays.map((dayMs, idx) => {
    const dayEnd = dayMs + 86_399_999;
    const isLast = idx === sortedDays.length - 1;
    const u = Math.min(
      params.totalUsers,
      countUpTo(params.userDates, dayEnd) + (isLast ? userOffset : 0)
    );
    const p = Math.min(
      params.activePartners,
      countUpTo(params.partnerDates, dayEnd) + (isLast ? partnerOffset : 0)
    );
    const c = Math.min(
      params.activeCampaigns,
      countUpTo(params.campaignDates, dayEnd) + (isLast ? campaignOffset : 0)
    );
    const ps = Math.min(
      params.activePartnerships,
      countUpTo(params.partnershipDates, dayEnd) +
        (isLast ? partnershipOffset : 0)
    );

    const dateObj = new Date(dayMs);
    return {
      key: `day-${dayMs}`,
      label: isLast ? "Today" : format(dateObj, "MMM d"),
      fullLabel: format(dateObj, "MMM d, yyyy"),
      totalUsers: u,
      activePartners: p,
      activeCampaigns: c,
      activePartnerships: ps,
    };
  });

  const byUserCount = new Map<number, OverviewPoint>();
  byUserCount.set(0, {
    key: "users-0",
    label: "0",
    fullLabel: "0 Users (Baseline)",
    totalUsers: 0,
    activePartners: 0,
    activeCampaigns: 0,
    activePartnerships: 0,
  });

  for (const pt of timelineSeries) {
    byUserCount.set(pt.totalUsers, {
      ...pt,
      key: `users-${pt.totalUsers}`,
      label: `${pt.totalUsers}`,
      fullLabel: `${pt.totalUsers} Users · ${pt.fullLabel}`,
    });
  }

  const vsUsersSeries = Array.from(byUserCount.values()).sort(
    (a, b) => a.totalUsers - b.totalUsers
  );

  return { timelineSeries, vsUsersSeries };
}

/** Composes read-only feature APIs to compute Executive Overview KPIs, charts & queues */
export async function fetchOverviewMetrics(): Promise<OverviewMetricsData> {
  const [
    usersData,
    partnersList,
    partnerKycRes,
    orgKycRes,
    orgsRes,
    pendingChangesRes,
    queueRes,
    overview360Res,
    byopRelRes,
    byopAnalytics,
  ] = await Promise.all([
    fetchAllUsers(),
    fetchAllPartners(),
    listPartnerKyc(1, PAGE_LIMIT).catch(() => null),
    listOrgKyc(1, PAGE_LIMIT).catch(() => null),
    listOrganizations(1, PAGE_LIMIT).catch(() => null),
    listPendingChanges({ page: 1, limit: 20, status: "pending" }).catch(
      () => null
    ),
    listCampaignQueue({ page: 1, limit: PAGE_LIMIT }).catch(() => null),
    getCampaign360Overview().catch(() => null),
    listByopRelationships({ page: 1, limit: PAGE_LIMIT }).catch(() => null),
    getByopAnalytics().catch(() => null),
  ]);

  const kycMap = new Map<string, PartnerKycRecord>();
  const partnerKycRecords = partnerKycRes?.records ?? [];
  for (const rec of partnerKycRecords) {
    if (rec.partnerUser?.id) kycMap.set(rec.partnerUser.id, rec);
    if (rec.partnerProfile?.id) kycMap.set(rec.partnerProfile.id, rec);
  }

  const totalUsers = usersData.totalRecords;
  const fallbackNow = Date.now();
  const userDates = usersData.users.map(
    (u) => toTimestamp(u.createdAt) ?? fallbackNow
  );

  let partnerRoleCount = 0;
  let clientRoleCount = 0;
  let staffRoleCount = 0;
  let activeUsersSample = 0;
  let verifiedUsersSample = 0;

  for (const u of usersData.users) {
    if (u.isActive) activeUsersSample += 1;
    if (u.emailVerifiedAt) verifiedUsersSample += 1;
    const role = (u.role ?? "").toLowerCase();
    if (role === "partner") partnerRoleCount += 1;
    else if (role === "client") clientRoleCount += 1;
    else staffRoleCount += 1;
  }

  const userRoleSlices: OverviewDistributionSlice[] = [
    {
      key: "partners",
      label: "Partners",
      value: partnerRoleCount,
      color: "#8B5CF6",
      href: "/partners",
    },
    {
      key: "clients",
      label: "Clients",
      value: clientRoleCount,
      color: "#0364FF",
      href: "/clients",
    },
    {
      key: "staff",
      label: "Staff & Admins",
      value: staffRoleCount,
      color: "#F59E0B",
      href: "/staff",
    },
  ];

  let brdgrVetted = 0;
  let brdgrPending = 0;
  let byopPartnersCount = 0;

  for (const p of partnersList) {
    if (p.partnerProfile?.ecosystemId) {
      byopPartnersCount += 1;
    } else if (p.partnerProfile?.isVetted) {
      brdgrVetted += 1;
    } else {
      brdgrPending += 1;
    }
  }

  const partnerNetworkSlices: OverviewDistributionSlice[] = [
    {
      key: "brdgr_vetted",
      label: "BRDGR Vetted",
      value: brdgrVetted,
      color: "#10B981",
      href: "/partners?scope=normal",
    },
    {
      key: "brdgr_pending",
      label: "Pending Vetting",
      value: brdgrPending,
      color: "#F59E0B",
      href: "/partners?scope=normal",
    },
    {
      key: "byop",
      label: "BYOP Network",
      value: byopPartnersCount,
      color: "#8B5CF6",
      href: "/partners?scope=byop",
    },
  ];

  const eligiblePartners = partnersList.filter(({ user, partnerProfile }) => {
    if (user?.isActive === false) return false;
    if (!partnerProfile?.isVetted) return false;
    const kyc =
      kycMap.get(user?.id ?? "") ?? kycMap.get(partnerProfile.id ?? "");
    if (kyc) {
      return kyc.status === "verified" || kyc.status === "approved";
    }
    return true;
  });

  const partnerDates = eligiblePartners.map(({ user, partnerProfile }) => {
    const kyc =
      kycMap.get(user?.id ?? "") ?? kycMap.get(partnerProfile.id ?? "");
    return (
      toTimestamp(kyc?.decidedAt) ??
      toTimestamp(partnerProfile.updatedAt) ??
      toTimestamp(partnerProfile.createdAt) ??
      toTimestamp(user?.createdAt) ??
      fallbackNow
    );
  });

  const rawQueue: AdminCampaignQueueItem[] = queueRes?.campaigns ?? [];
  const overviewSummary = overview360Res?.summary;
  const overviewCampaigns = overview360Res?.campaigns ?? [];

  const stageCounts = {
    pending: 0,
    matching: 0,
    assigned: 0,
    active: 0,
    closed: 0,
  };

  for (const c of rawQueue) {
    stageCounts[classifyCampaignStage(c.status)] += 1;
  }

  const campaignStageSlices: OverviewDistributionSlice[] = [
    {
      key: "pending",
      label: "Pending Review",
      value: stageCounts.pending,
      color: "#F59E0B",
      href: "/campaigns",
    },
    {
      key: "matching",
      label: "Matching",
      value: stageCounts.matching,
      color: "#06B6D4",
      href: "/campaigns",
    },
    {
      key: "assigned",
      label: "Assigned",
      value: stageCounts.assigned,
      color: "#6366F1",
      href: "/campaigns",
    },
    {
      key: "active",
      label: "Active / Live",
      value: stageCounts.active,
      color: "#10B981",
      href: "/campaigns",
    },
    {
      key: "closed",
      label: "Closed / Rejected",
      value: stageCounts.closed,
      color: "#64748B",
      href: "/campaigns",
    },
  ];

  const runningQueueCampaigns = rawQueue.filter((c) =>
    isRunningCampaignStatus(c.status)
  );
  const runningOverviewCampaigns = overviewCampaigns.filter((c) =>
    isRunningCampaignStatus(c.status)
  );

  const runningList =
    runningQueueCampaigns.length > 0
      ? runningQueueCampaigns
      : runningOverviewCampaigns;

  const activeCampaignsCount =
    typeof overviewSummary?.activeCampaigns === "number"
      ? overviewSummary.activeCampaigns
      : runningList.length;

  const campaignDates = runningList.map(
    (c) =>
      toTimestamp(c.startDate) ??
      toTimestamp((c as AdminCampaignQueueItem).submittedAt) ??
      toTimestamp((c as AdminCampaignQueueItem).createdAt) ??
      fallbackNow
  );

  const candidateCampaigns = (
    rawQueue.length > 0 ? rawQueue : overviewCampaigns
  ).filter((c) => {
    const s = (c.status ?? "").toLowerCase();
    return s === "active" || s === "live" || s === "assigned" || s === "matching";
  });

  const assignmentResponses = await Promise.all(
    candidateCampaigns.slice(0, 15).map((c) =>
      listCampaignAssignments(c.id, { limit: PAGE_LIMIT }).catch(() => null)
    )
  );

  const acceptedAssignments: CampaignAssignment[] = [];
  const seenAssignmentIds = new Set<string>();
  for (const res of assignmentResponses) {
    for (const asgn of res?.assignments ?? []) {
      if (asgn.status === "accepted" && !seenAssignmentIds.has(asgn.id)) {
        seenAssignmentIds.add(asgn.id);
        acceptedAssignments.push(asgn);
      }
    }
  }

  const byopRelationships = byopRelRes?.records ?? [];
  const activeByopList = byopRelationships.filter(
    (r) => r.partner?.isActive !== false
  );

  const overviewActivePartnerships = overviewCampaigns.reduce(
    (sum, c) => sum + (c.activePartners ?? 0),
    0
  );
  const campaignPartnershipCount =
    acceptedAssignments.length > 0
      ? acceptedAssignments.length
      : overviewActivePartnerships;

  const byopPartnershipCount =
    byopRelationships.length > 0
      ? activeByopList.length
      : byopAnalytics?.activePartners ?? 0;

  const activePartnershipsCount =
    campaignPartnershipCount + byopPartnershipCount;

  const partnershipDates = [
    ...acceptedAssignments.map(
      (a) =>
        toTimestamp(a.respondedAt) ?? toTimestamp(a.assignedAt) ?? fallbackNow
    ),
    ...activeByopList.map((b) => toTimestamp(b.createdAt) ?? fallbackNow),
  ];

  const { timelineSeries, vsUsersSeries } = buildOverviewSeries({
    userDates,
    totalUsers,
    partnerDates,
    activePartners: eligiblePartners.length,
    campaignDates,
    activeCampaigns: activeCampaignsCount,
    partnershipDates,
    activePartnerships: activePartnershipsCount,
  });

  const orgRecords = orgsRes?.organizations ?? [];
  const totalOrganizations =
    orgsRes?.pagination?.totalRecords ?? orgRecords.length;
  const verifiedOrganizations = orgRecords.filter(
    (r) => r.organization?.isVerified
  ).length;

  const orgKycRecords = orgKycRes?.records ?? [];
  const partnerKycSummary = summarizeKycStatuses(
    partnerKycRecords.map((r) => r.status)
  );
  const orgKycSummary = summarizeKycStatuses(
    orgKycRecords.map((r) => r.kycRecord?.status)
  );

  const recentPartners: OverviewRecentPartnerItem[] = [...partnersList]
    .sort((a, b) => {
      const ta = toTimestamp(a.user?.createdAt || a.partnerProfile?.createdAt) ?? 0;
      const tb = toTimestamp(b.user?.createdAt || b.partnerProfile?.createdAt) ?? 0;
      return tb - ta;
    })
    .slice(0, 5)
    .map(({ user, partnerProfile }) => {
      const fullName = `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim();
      return {
        userId: user?.id || partnerProfile?.userId || partnerProfile?.id || "",
        name: fullName || user?.email || "Partner",
        email: user?.email || partnerProfile?.contactEmail || "—",
        avatarUrl:
          partnerProfile?.avatarUrl ??
          partnerProfile?.imageUrl ??
          user?.avatarUrl ??
          user?.imageUrl ??
          null,
        location: partnerProfile?.location ?? "",
        industries: partnerProfile?.industries ?? [],
        isVetted: Boolean(partnerProfile?.isVetted),
        isByop: Boolean(partnerProfile?.ecosystemId),
        createdAt: user?.createdAt || partnerProfile?.createdAt || "",
      };
    });

  const recentCampaigns: OverviewRecentCampaignItem[] = [...rawQueue]
    .sort((a, b) => {
      const ta = toTimestamp(a.submittedAt || a.createdAt) ?? 0;
      const tb = toTimestamp(b.submittedAt || b.createdAt) ?? 0;
      return tb - ta;
    })
    .slice(0, 5)
    .map((c) => {
      const budgetRaw =
        c.normalizedBudget ?? c.budget ?? c.budgetAmount ?? 0;
      const budget =
        typeof budgetRaw === "number" ? budgetRaw : Number(budgetRaw) || 0;
      return {
        id: c.id,
        name: c.name || "Untitled Campaign",
        organizationName:
          c.organization?.name ?? c.organizationName ?? "Organization",
        status: c.status,
        budget,
        currency:
          c.normalizedCurrency ?? c.currency ?? c.budgetCurrency ?? "USD",
        submittedAt: c.submittedAt || c.createdAt || "",
      };
    });

  const pendingPartnerKycItems: OverviewPendingKycItem[] = partnerKycRecords
    .filter((r) => {
      const s = (r.status ?? "pending").toLowerCase();
      return s !== "verified" && s !== "approved";
    })
    .map((r) => {
      const fullName =
        `${r.partnerUser?.firstName ?? ""} ${r.partnerUser?.lastName ?? ""}`.trim();
      const recordId = r.kycRecordId || r.partnerUser?.id || "";
      return {
        id: recordId,
        kind: "partner" as const,
        name: fullName || r.partnerUser?.email || "Partner KYC",
        subtitle: r.provider || "Partner Verification",
        status: r.status || "pending",
        submittedAt: r.submittedAt || r.createdAt || "",
        href: recordId
          ? `/kyc/partners?inspect=${encodeURIComponent(recordId)}`
          : "/kyc/partners",
      };
    });

  const pendingOrgKycItems: OverviewPendingKycItem[] = orgKycRecords
    .filter((r) => {
      const s = (r.kycRecord?.status ?? "pending").toLowerCase();
      return s !== "verified" && s !== "approved";
    })
    .map((r) => ({
      id: r.kycRecord?.id || r.organization?.id || "",
      kind: "organization" as const,
      name: r.organization?.name || "Organization KYC",
      subtitle: r.kycRecord?.provider || "Corporate KYC",
      status: r.kycRecord?.status || "pending",
      submittedAt: r.kycRecord?.submittedAt || r.kycRecord?.createdAt || "",
      href: r.kycRecord?.id
        ? `/kyc/organizations?inspect=${encodeURIComponent(r.kycRecord.id)}`
        : "/kyc/organizations",
    }));

  const pendingKycQueue = [...pendingOrgKycItems, ...pendingPartnerKycItems]
    .sort((a, b) => (toTimestamp(b.submittedAt) ?? 0) - (toTimestamp(a.submittedAt) ?? 0))
    .slice(0, 6);

  return {
    totals: {
      totalUsers,
      activePartners: eligiblePartners.length,
      activeCampaigns: activeCampaignsCount,
      activePartnerships: activePartnershipsCount,
      totalOrganizations,
      verifiedOrganizations,
      activeUsersSample,
      verifiedUsersSample,
    },
    timelineSeries,
    vsUsersSeries,
    userRoleSlices,
    partnerNetworkSlices,
    campaignStageSlices,
    compliance: {
      partnerKyc: partnerKycSummary,
      orgKyc: orgKycSummary,
      pendingChangesCount:
        pendingChangesRes?.pagination?.totalRecords ??
        pendingChangesRes?.pendingChanges?.length ??
        0,
      pendingCampaignsCount: stageCounts.pending,
    },
    recentPartners,
    recentCampaigns,
    pendingKycQueue,
    generatedAt: new Date().toISOString(),
  };
}
