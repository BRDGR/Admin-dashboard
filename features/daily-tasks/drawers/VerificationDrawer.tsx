"use client";

import { ExternalLink } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import { useDailyTaskSubmissionDetail } from "../hooks/use-daily-tasks";
import type {
  DailyTaskSubmissionStatus,
  DailyTaskVerificationItem,
} from "../types/daily-tasks.types";

function formatSubmissionStatus(status: DailyTaskSubmissionStatus | string): {
  label: string;
  tone: BadgeTone;
} {
  switch ((status ?? "").toLowerCase()) {
    case "verified":
      return { label: "Verified", tone: "success" };
    case "submitted":
      return { label: "Submitted", tone: "brand" };
    case "under verification":
      return { label: "Under Verification", tone: "warning" };
    case "changes required":
      return { label: "Changes Required", tone: "warning" };
    case "failed verification":
      return { label: "Failed Verification", tone: "danger" };
    case "evidence requested":
      return { label: "Evidence Requested", tone: "purple" };
    case "pending":
      return { label: "Pending", tone: "neutral" };
    default:
      return { label: status || "Unknown", tone: "neutral" };
  }
}

export interface VerificationDrawerProps {
  summaryItem: DailyTaskVerificationItem | null;
  onClose: () => void;
  onOpenDecision: (item: DailyTaskVerificationItem) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function VerificationDrawer({
  summaryItem,
  onClose,
  onOpenDecision,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: VerificationDrawerProps) {
  const submissionId = summaryItem?.submission.id ?? "";
  const { data: fullItem, isFetching } = useDailyTaskSubmissionDetail(submissionId);

  const item: DailyTaskVerificationItem | null = fullItem ?? summaryItem;
  const submission = item?.submission ?? null;
  const task = item?.task ?? null;

  const statusInfo = submission
    ? formatSubmissionStatus(submission.status)
    : { label: "Pending", tone: "neutral" as BadgeTone };

  const isActionable =
    submission?.status === "Submitted" ||
    submission?.status === "Under Verification" ||
    submission?.status === "Evidence Requested";

  return (
    <SlideOverDrawer
      open={Boolean(summaryItem)}
      onClose={onClose}
      width="lg"
      title={submission?.partnerName ?? "Submission"}
      subtitle={task ? `${task.title} · Attempt #${submission?.attemptNumber ?? 1}` : undefined}
      badge={
        submission ? (
          <StatusBadge tone={statusInfo.tone} dot>
            {statusInfo.label}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        <>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          {isActionable && item && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => onOpenDecision(item)}
            >
              Record Decision
            </Button>
          )}
        </>
      }
    >
      {!item && isFetching ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-20 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !item || !submission ? null : (
        <>
          {/* ─── Partner Identity Card ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4">
            <EntityIdentityCell
              name={submission.partnerName}
              subtitle={`Partner ID: ${submission.partnerId.slice(0, 12)}…`}
            />
          </div>

          {/* ─── Task Context ─── */}
          {task && (
            <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
              <div className="px-4 py-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Task Context
                </p>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Task</span>
                <span className="text-xs font-semibold text-foreground truncate max-w-[200px]">
                  {task.title}
                </span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Task ID</span>
                <CopyableCode value={task.id} truncate maxChars={18} label="Task ID" />
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Platform</span>
                <span className="text-xs font-semibold text-foreground">{task.platform}</span>
              </div>
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Client</span>
                <span className="text-xs font-semibold text-foreground">{task.clientName}</span>
              </div>
            </div>
          )}

          {/* ─── Submission Detail ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Submission Detail
              </p>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Submission ID</span>
              <CopyableCode value={submission.id} truncate maxChars={18} label="Submission ID" />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Attempt #</span>
              <span className="text-xs font-semibold text-foreground tabular-nums">
                {submission.attemptNumber}
              </span>
            </div>

            {submission.taskVersion != null && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Task Version</span>
                <span className="text-xs font-mono font-semibold text-foreground">
                  v{submission.taskVersion}
                </span>
              </div>
            )}

            {submission.postUrl && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Post URL</span>
                <div className="flex items-center gap-2">
                  <CopyableCode
                    value={submission.postUrl}
                    mono={false}
                    truncate
                    maxChars={28}
                    label="Post URL"
                  />
                  <a
                    href={submission.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {submission.evidenceName && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Evidence File</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-foreground truncate max-w-[160px]">
                    {submission.evidenceName}
                  </span>
                  {submission.evidenceUrl && (
                    <a
                      href={submission.evidenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}

            {submission.confirmedOwnWork !== undefined && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Confirmed Own Work</span>
                <span className="text-xs font-semibold text-foreground">
                  {submission.confirmedOwnWork ? "Yes" : "No"}
                </span>
              </div>
            )}

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Submitted At</span>
              <DateTimeCell
                value={submission.submittedAt}
                includeTime
                fallback="Not yet submitted"
                className="text-xs font-medium"
              />
            </div>

            {submission.verifiedAt && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Verified At</span>
                <DateTimeCell value={submission.verifiedAt} includeTime className="text-xs font-medium" />
              </div>
            )}
          </div>

          {/* ─── Reviewer Notes (when present) ─── */}
          {submission.reviewerNotes && (
            <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Reviewer Notes
              </p>
              <p className="text-xs text-foreground leading-relaxed">
                {submission.reviewerNotes}
              </p>
            </div>
          )}
        </>
      )}
    </SlideOverDrawer>
  );
}
