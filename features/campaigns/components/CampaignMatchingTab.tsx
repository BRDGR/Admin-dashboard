"use client";

import { useMemo, useState } from "react";
import { Info, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import {
  useCampaignAssignments,
  useCampaignMatches,
} from "../hooks/use-campaign-matching";
import { CampaignMatchesTable } from "../tables/CampaignMatchesTable";
import { CampaignAssignmentsTable } from "../tables/CampaignAssignmentsTable";
import { AssignPartnersModal } from "../modals/AssignPartnersModal";
import {
  isCampaignMatchable,
  isCampaignReviewable,
} from "./campaign-status";
import type { CampaignAssignmentStatus } from "../types/campaigns.types";

type AssignmentFilter = "all" | CampaignAssignmentStatus;

export interface CampaignMatchingTabProps {
  campaignId: string;
  campaignStatus?: string;
  onOpenReview?: () => void;
}

export function CampaignMatchingTab({
  campaignId,
  campaignStatus,
  onOpenReview,
}: CampaignMatchingTabProps) {
  const [minScore, setMinScore] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const [assignmentStatus, setAssignmentStatus] =
    useState<AssignmentFilter>("all");
  const [assignPage, setAssignPage] = useState(1);

  const matchable = campaignStatus ? isCampaignMatchable(campaignStatus) : true;
  const reviewable = campaignStatus
    ? isCampaignReviewable(campaignStatus)
    : false;

  const { data: matchData, isLoading: isLoadingMatches } = useCampaignMatches(
    campaignId,
    { minMatchScore: minScore, limit: 50, enabled: matchable }
  );

  const { data: assignData, isLoading: isLoadingAssignments } =
    useCampaignAssignments(campaignId, {
      status: assignmentStatus,
      page: assignPage,
      limit: 25,
    });

  const matches = useMemo(() => matchData?.matches ?? [], [matchData?.matches]);
  const assignments = useMemo(
    () => assignData?.assignments ?? [],
    [assignData?.assignments]
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedPartners = useMemo(
    () => matches.filter((m) => selectedSet.has(m.userId)),
    [matches, selectedSet]
  );

  const togglePartner = (userId: string) => {
    setSelectedIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const assignmentTabs: FilterTabOption<AssignmentFilter>[] = [
    { id: "all", label: "All" },
    { id: "assigned", label: "Assigned" },
    { id: "accepted", label: "Accepted" },
    { id: "declined", label: "Declined" },
    { id: "expired", label: "Expired" },
  ];

  return (
    <div className="space-y-8">
      {/* ─── Section 1: Automated Matchmaker Candidates ─── */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-foreground tracking-tight">
              Ranked Partner Matches ({matchData?.totalMatches ?? matches.length})
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select candidates aligned on audience reach, geo fit, and
              vertical expertise to dispatch assignment offers.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground bg-card border border-border rounded-xl px-3 h-9">
              <span>Min Score:</span>
              <select
                aria-label="Minimum match score"
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="bg-transparent font-semibold text-foreground focus:outline-none cursor-pointer"
              >
                <option value={0}>Any (0%+)</option>
                <option value={50}>50%+</option>
                <option value={70}>70%+</option>
                <option value={85}>85%+</option>
              </select>
            </label>

            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={selectedPartners.length === 0}
              leftIcon={<UserPlus className="w-3.5 h-3.5" />}
              onClick={() => setAssignModalOpen(true)}
            >
              Assign Selected ({selectedPartners.length})
            </Button>
          </div>
        </div>

        {!matchable || matchData?.blockedReason ? (
          <div className="rounded-2xl border border-border bg-secondary/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Info className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-foreground">
                  Matchmaking Locked in Current Stage
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {matchData?.blockedReason ??
                    "Approve this campaign into the Matching stage before running partner matchmaking and dispatching invitations."}
                </p>
              </div>
            </div>

            {reviewable && onOpenReview && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                onClick={onOpenReview}
                className="shrink-0"
              >
                Review Submission
              </Button>
            )}
          </div>
        ) : (
          <CampaignMatchesTable
            rows={matches}
            selectedUserIds={selectedSet}
            onTogglePartner={togglePartner}
            isLoading={isLoadingMatches}
          />
        )}
      </section>

      {/* ─── Section 2: Current Enrolled & Invited Assignments ─── */}
      <section className="space-y-4 pt-6 border-t border-border">
        <div>
          <h3 className="text-sm font-bold text-foreground tracking-tight">
            Enrolled Assignments ({assignData?.pagination.totalRecords ?? assignments.length})
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Track partner offer responses and copy generated attribution
            tracking links.
          </p>
        </div>

        <FilterToolbar
          tabs={assignmentTabs}
          activeTab={assignmentStatus}
          onTabChange={(next) => {
            setAssignmentStatus(next);
            setAssignPage(1);
          }}
        />

        <CampaignAssignmentsTable
          rows={assignments}
          isLoading={isLoadingAssignments}
          pagination={assignData?.pagination}
          onPageChange={setAssignPage}
        />
      </section>

      <AssignPartnersModal
        open={assignModalOpen}
        campaignId={campaignId}
        selectedPartners={selectedPartners}
        onClose={() => setAssignModalOpen(false)}
        onSuccess={() => setSelectedIds([])}
      />
    </div>
  );
}
