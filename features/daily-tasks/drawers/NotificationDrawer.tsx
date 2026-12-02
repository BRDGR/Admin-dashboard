"use client";

import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge, type BadgeTone } from "@ui/StatusBadge";
import { useRetryDailyTaskNotification } from "../hooks/use-daily-tasks";
import type {
  DailyTaskNotification,
  DailyTaskNotificationStatus,
} from "../types/daily-tasks.types";

function formatNotificationStatus(status: DailyTaskNotificationStatus | string): {
  label: string;
  tone: BadgeTone;
} {
  switch ((status ?? "").toLowerCase()) {
    case "sent":
      return { label: "Sent", tone: "success" };
    case "queued":
      return { label: "Queued", tone: "warning" };
    case "failed":
      return { label: "Failed", tone: "danger" };
    default:
      return { label: status || "Unknown", tone: "neutral" };
  }
}

export interface NotificationDrawerProps {
  notification: DailyTaskNotification | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function NotificationDrawer({
  notification,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: NotificationDrawerProps) {
  const retryMutation = useRetryDailyTaskNotification();

  const statusInfo = notification
    ? formatNotificationStatus(notification.status)
    : { label: "Unknown", tone: "neutral" as BadgeTone };

  const canRetry = notification?.status === "Failed";

  return (
    <SlideOverDrawer
      open={Boolean(notification)}
      onClose={onClose}
      width="md"
      title={notification?.partnerName ?? "Notification"}
      subtitle={notification ? `Task ID · ${notification.taskId}` : undefined}
      badge={
        notification ? (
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
          {canRetry && notification && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={retryMutation.isPending}
              onClick={() => retryMutation.mutate(notification.id)}
            >
              Retry Dispatch
            </Button>
          )}
        </>
      }
    >
      {!notification ? null : (
        <>
          {/* ─── Partner Identity ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4">
            <EntityIdentityCell
              name={notification.partnerName}
              subtitle={`Partner ID: ${notification.partnerId.slice(0, 12)}…`}
            />
          </div>

          {/* ─── Dispatch Metadata ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Notification ID</span>
              <CopyableCode value={notification.id} truncate maxChars={18} label="Notification ID" />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Task ID</span>
              <CopyableCode value={notification.taskId} truncate maxChars={18} label="Task ID" />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Partner ID</span>
              <CopyableCode value={notification.partnerId} truncate maxChars={18} label="Partner ID" />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Sent At</span>
              <DateTimeCell
                value={notification.sentAt}
                includeTime
                fallback="Not yet sent"
                className="text-xs font-medium"
              />
            </div>

            {notification.createdAt && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Created At</span>
                <DateTimeCell value={notification.createdAt} includeTime className="text-xs font-medium" />
              </div>
            )}
          </div>

          {/* ─── Error Message (Failed only) ─── */}
          {notification.errorMessage && (
            <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-500/[0.04] dark:bg-rose-500/[0.08] p-4 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                Delivery Error
              </p>
              <p className="text-xs text-foreground leading-relaxed font-mono">
                {notification.errorMessage}
              </p>
            </div>
          )}
        </>
      )}
    </SlideOverDrawer>
  );
}
