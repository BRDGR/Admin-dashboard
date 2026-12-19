"use client";

import { useState } from "react";
import {
  AlarmClock,
  ArrowUpRight,
  Hash,
  Link2,
  Monitor,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import {
  useAdminDailyTask,
  useApproveDailyTask,
  usePublishDailyTask,
  useRejectDailyTask,
} from "../hooks/use-daily-tasks";
import { formatTaskStatus } from "../tables/DailyTasksTable";
import { RejectTaskModal } from "../modals/RejectTaskModal";
import type { DailyTask } from "../types/daily-tasks.types";

export interface DailyTaskDrawerProps {
  summaryTask: DailyTask | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function DailyTaskDrawer({
  summaryTask,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: DailyTaskDrawerProps) {
  const [rejectOpen, setRejectOpen] = useState(false);
  const { openOrganizationProfile } = useEntityProfile();

  const lookupId = summaryTask?.id ?? "";
  const { data: detail, isFetching } = useAdminDailyTask(lookupId);

  const task: DailyTask | null = detail?.task ?? summaryTask;

  const approveMutation = useApproveDailyTask();
  const rejectMutation = useRejectDailyTask();
  const publishMutation = usePublishDailyTask();

  const isMutating =
    approveMutation.isPending ||
    rejectMutation.isPending ||
    publishMutation.isPending;

  const statusInfo = task ? formatTaskStatus(task.status) : { label: "Draft", tone: "neutral" as const };

  const canApprove = task?.status === "Pending Approval";
  const canReject = task?.status === "Pending Approval";
  const canPublish = task?.status === "Approved";

  const handleApprove = () => {
    if (!task) return;
    approveMutation.mutate({ taskId: task.id, version: task.version });
  };

  const handleReject = (reason: string) => {
    if (!task) return;
    rejectMutation.mutate(
      { taskId: task.id, payload: { rejectionReason: reason } },
      { onSuccess: () => setRejectOpen(false) }
    );
  };

  const handlePublish = () => {
    if (!task) return;
    publishMutation.mutate(task.id);
  };

  const footer = task ? (
    <>
      <Button type="button" variant="outline" size="sm" disabled={isMutating} onClick={onClose}>
        Close
      </Button>
      {canReject && (
        <Button
          type="button"
          variant="danger"
          size="sm"
          disabled={isMutating}
          onClick={() => setRejectOpen(true)}
        >
          Reject
        </Button>
      )}
      {canApprove && (
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={approveMutation.isPending}
          disabled={isMutating}
          onClick={handleApprove}
        >
          Approve
        </Button>
      )}
      {canPublish && (
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={publishMutation.isPending}
          disabled={isMutating}
          onClick={handlePublish}
        >
          Publish
        </Button>
      )}
    </>
  ) : (
    <Button type="button" variant="outline" size="sm" onClick={onClose}>
      Close
    </Button>
  );

  return (
    <>
      <SlideOverDrawer
        open={Boolean(summaryTask)}
        onClose={onClose}
        width="lg"
        title={task?.title ?? "Daily Task"}
        subtitle={task ? `${task.clientName} · ${task.id}` : undefined}
        badge={
          task ? (
            <StatusBadge tone={statusInfo.tone} dot>
              {statusInfo.label}
            </StatusBadge>
          ) : undefined
        }
        onPrev={onPrev}
        onNext={onNext}
        hasPrev={hasPrev}
        hasNext={hasNext}
        footer={footer}
      >
        {!task && isFetching ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-20 rounded-2xl bg-secondary" />
            <div className="h-40 rounded-2xl bg-secondary" />
            <div className="h-32 rounded-2xl bg-secondary" />
          </div>
        ) : !task ? null : (
          <>
            {/* ─── Task Identity Card ─── */}
            <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
              <EntityIdentityCell
                name={task.title}
                subtitle={`Client: ${task.clientName}`}
              />
              <button
                type="button"
                onClick={() => openOrganizationProfile(task.clientId)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors shrink-0 cursor-pointer"
              >
                Org Profile
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* ─── Core Metadata ─── */}
            <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Task ID</span>
                <CopyableCode value={task.id} truncate maxChars={18} label="Task ID" />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Monitor className="w-3.5 h-3.5" /> Platform
                </span>
                <span className="text-xs font-semibold text-foreground">{task.platform}</span>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Version</span>
                <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
                  v{task.version}
                  {task.publishedVersion != null && task.publishedVersion !== task.version && (
                    <span className="text-muted-foreground"> / pub v{task.publishedVersion}</span>
                  )}
                </span>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <AlarmClock className="w-3.5 h-3.5" /> Deadline
                </span>
                <div className="text-right space-y-0.5">
                  <DateTimeCell
                    value={task.deadlineAt ?? task.deadline}
                    includeTime
                    className="text-xs font-medium"
                  />
                  <p className="text-[11px] text-muted-foreground">{task.timezone}</p>
                </div>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Users className="w-3.5 h-3.5" /> Assigned Partners
                </span>
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  {task.assignedPartnerIds.length}
                </span>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Resubmissions Allowed</span>
                <span className="text-xs font-semibold text-foreground tabular-nums">
                  {task.allowedResubmissions}
                </span>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Evidence Type</span>
                <span className="text-xs font-semibold text-foreground">{task.evidenceType}</span>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Created</span>
                <DateTimeCell value={task.createdAt} includeTime className="text-xs font-medium" />
              </div>
            </div>

            {/* ─── Instructions ─── */}
            <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Instructions
              </p>
              <p className="text-xs text-foreground leading-relaxed whitespace-pre-wrap">
                {task.instructions}
              </p>
            </div>

            {/* ─── Requirements ─── */}
            {(task.requirements.wording ||
              task.requirements.requiredWording ||
              task.requirements.hashtags ||
              task.requirements.requiredLink) && (
              <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
                <div className="px-4 py-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Requirements
                  </p>
                </div>
                {task.requirements.wording && (
                  <div className="px-4 py-3 space-y-1">
                    <p className="text-[11px] text-muted-foreground font-semibold">Wording</p>
                    <p className="text-xs text-foreground">{task.requirements.wording}</p>
                  </div>
                )}
                {task.requirements.requiredWording && (
                  <div className="px-4 py-3 space-y-1">
                    <p className="text-[11px] text-muted-foreground font-semibold">Required Wording</p>
                    <p className="text-xs text-foreground">{task.requirements.requiredWording}</p>
                  </div>
                )}
                {task.requirements.hashtags && (
                  <div className="px-4 py-3 flex items-start gap-2">
                    <Hash className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
                    <p className="text-xs text-foreground">{task.requirements.hashtags}</p>
                  </div>
                )}
                {task.requirements.requiredLink && (
                  <div className="px-4 py-3 flex items-center justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Link2 className="w-3.5 h-3.5" /> Required Link
                    </span>
                    <CopyableCode
                      value={task.requirements.requiredLink}
                      mono={false}
                      label="Required link"
                    />
                  </div>
                )}
              </div>
            )}

            {/* ─── Rejection Reason (when present) ─── */}
            {task.rejectionReason && (
              <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-500/[0.04] dark:bg-rose-500/[0.08] p-4 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  Rejection Reason
                </p>
                <p className="text-xs text-foreground leading-relaxed">
                  {task.rejectionReason}
                </p>
              </div>
            )}
          </>
        )}
      </SlideOverDrawer>

      <RejectTaskModal
        open={rejectOpen}
        taskTitle={task?.title ?? ""}
        isSubmitting={rejectMutation.isPending}
        onConfirm={handleReject}
        onClose={() => setRejectOpen(false)}
      />
    </>
  );
}
