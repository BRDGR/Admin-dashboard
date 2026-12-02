"use client";

import { MessageSquareText, ShieldAlert } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { usePendingChange } from "../hooks/use-pending-changes";
import {
  formatActorName,
  getMethodBadgeTone,
  getStatusBadgeInfo,
  isChangeExpired,
} from "../tables/PendingChangesTable";
import type { PendingChangeItem } from "../types/pending-changes.types";

export interface PendingChangeDrawerProps {
  summaryItem: PendingChangeItem | null;
  referenceNowMs: number;
  onClose: () => void;
  onOpenReview: (
    item: PendingChangeItem,
    decision: "approved" | "rejected"
  ) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function PendingChangeDrawer({
  summaryItem,
  referenceNowMs,
  onClose,
  onOpenReview,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: PendingChangeDrawerProps) {
  const { admin: sessionAdmin } = useAdminAuth();
  const lookupId = summaryItem?.id ?? "";
  const { data: fullItem, isFetching } = usePendingChange(lookupId);

  const item = fullItem ?? summaryItem;
  const expired = item ? isChangeExpired(item, referenceNowMs) : false;
  const badgeInfo = item
    ? getStatusBadgeInfo(item, expired)
    : { label: "Pending", tone: "warning" as const };
  const method = (item?.method ?? "MUTATION").toUpperCase();

  const isPendingActionable =
    Boolean(item) &&
    (item?.status ?? "").toLowerCase() === "pending" &&
    !expired;

  const makerId = item?.requester?.id ?? item?.requesterId;
  const isSameMaker =
    Boolean(sessionAdmin?.id) && Boolean(makerId) && sessionAdmin?.id === makerId;

  return (
    <SlideOverDrawer
      open={Boolean(summaryItem)}
      onClose={onClose}
      width="lg"
      title={item?.routeKey || "Pending Change Request"}
      subtitle={item ? `Request ID · ${item.id.slice(0, 12)}…` : undefined}
      badge={
        item ? (
          <StatusBadge tone={badgeInfo.tone} dot>
            {badgeInfo.label}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        isPendingActionable && item ? (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Close
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={isSameMaker}
              onClick={() => onOpenReview(item, "rejected")}
            >
              Reject
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isSameMaker}
              onClick={() => onOpenReview(item, "approved")}
            >
              Approve & Execute
            </Button>
          </>
        ) : (
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        )
      }
    >
      {!item && isFetching ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-16 rounded-2xl bg-secondary" />
          <div className="h-36 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !item ? null : (
        <>
          {/* ─── Same-Maker Dual-Control Notice ─── */}
          {isPendingActionable && isSameMaker && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.08] p-3.5 flex items-start gap-3">
              <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-foreground leading-relaxed">
                Dual-control governance requires a second Super Admin to review
                and approve requests that you initiated.
              </p>
            </div>
          )}

          {/* ─── Target Route Header Card ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <StatusBadge tone={getMethodBadgeTone(method)}>
                  {method}
                </StatusBadge>
                <span className="font-mono text-xs font-bold text-foreground break-all">
                  {item.routeKey || "—"}
                </span>
              </div>
              <CopyableCode
                value={item.id}
                truncate
                maxChars={16}
                label="Request ID"
              />
            </div>
          </div>

          {/* ─── Requester & Lifecycle Timestamps ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-3.5 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Requested By (Maker)
              </span>
              <EntityIdentityCell
                size="sm"
                name={formatActorName(item.requester)}
                subtitle={item.requester?.email}
              />
            </div>

            {item.requester?.email && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Maker Email
                </span>
                <CopyableCode
                  value={item.requester.email}
                  mono={false}
                  label="Maker email"
                />
              </div>
            )}

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Submitted At</span>
              <DateTimeCell
                value={item.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Expires At</span>
              <DateTimeCell
                value={item.expiresAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            {item.decidedAt && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">Decided At</span>
                <DateTimeCell
                  value={item.decidedAt}
                  includeTime
                  className="text-xs font-medium"
                />
              </div>
            )}

            {item.reviewer && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Reviewed By (Checker)
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {formatActorName(item.reviewer)}
                </span>
              </div>
            )}
          </div>

          {/* ─── Decision Review Note (When Present) ─── */}
          {item.reviewNote && (
            <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-1.5">
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <MessageSquareText className="w-3.5 h-3.5" />
                Checker Review Note
              </span>
              <p className="text-xs text-foreground leading-relaxed">
                {item.reviewNote}
              </p>
            </div>
          )}

          {/* ─── Route URL Params & Request Body Viewers ─── */}
          <StructuredPayloadViewer
            title="Route URL Parameters"
            data={item.urlParams ?? null}
            emptyText="No dynamic URL parameters attached to this route."
          />

          <StructuredPayloadViewer
            title="Mutation Request Body"
            data={item.body ?? null}
            emptyText="No JSON request body attached to this operation."
          />
        </>
      )}
    </SlideOverDrawer>
  );
}
