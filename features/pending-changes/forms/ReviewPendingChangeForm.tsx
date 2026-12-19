"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, Check, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@ui/Button";
import { StatusBadge } from "@ui/StatusBadge";
import { useReviewPendingChange } from "../hooks/use-pending-changes";
import { getMethodBadgeTone } from "../tables/PendingChangesTable";
import type { PendingChangeItem } from "../types/pending-changes.types";
import { cn } from "@/lib/utils";

export interface ReviewPendingChangeFormProps {
  change: PendingChangeItem;
  initialDecision?: "approved" | "rejected";
  onSuccess: () => void;
  onCancel: () => void;
}

export function ReviewPendingChangeForm({
  change,
  initialDecision = "approved",
  onSuccess,
  onCancel,
}: ReviewPendingChangeFormProps) {
  const reviewMutation = useReviewPendingChange();

  const [decision, setDecision] = useState<"approved" | "rejected">(
    initialDecision
  );
  const [reviewNote, setReviewNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const method = (change.method ?? "MUTATION").toUpperCase();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (decision === "rejected" && !reviewNote.trim()) {
      setFormError(
        "Please provide a review note explaining why this request is rejected."
      );
      return;
    }

    try {
      await reviewMutation.mutateAsync({
        id: change.id,
        payload: {
          decision,
          reviewNote: reviewNote.trim() || undefined,
        },
      });
      onSuccess();
    } catch {
      // Error toast surfaced by useReviewPendingChange
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* ─── Target Operation Summary Banner ─── */}
      <div className="rounded-xl border border-border bg-secondary/35 p-3.5 space-y-2">
        <div className="flex items-center gap-2 flex-wrap">
          <StatusBadge tone={getMethodBadgeTone(method)}>{method}</StatusBadge>
          <span className="font-mono text-xs font-semibold text-foreground break-all">
            {change.routeKey || "—"}
          </span>
        </div>

        {decision === "approved" && (
          <p className="flex items-start gap-1.5 text-[11px] text-amber-700 dark:text-amber-400 leading-relaxed">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              Approving this request executes the underlying administrative
              mutation immediately on the backend.
            </span>
          </p>
        )}
      </div>

      {/* ─── Decision Selector Cards ─── */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Review Decision
        </label>

        <div
          role="radiogroup"
          aria-label="Review decision"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <button
            type="button"
            role="radio"
            aria-checked={decision === "approved"}
            onClick={() => {
              setDecision("approved");
              setFormError(null);
            }}
            className={cn(
              "flex items-start justify-between gap-2.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              decision === "approved"
                ? "border-emerald-500 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.12] ring-2 ring-emerald-500/15"
                : "border-border hover:border-slate-300 dark:hover:border-slate-700 bg-card"
            )}
          >
            <div className="space-y-0.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                Approve & Execute
              </span>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Authorize and run this operation now.
              </p>
            </div>
            <span
              className={cn(
                "w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                decision === "approved"
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-slate-300 dark:border-slate-700"
              )}
            >
              {decision === "approved" && (
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              )}
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={decision === "rejected"}
            onClick={() => setDecision("rejected")}
            className={cn(
              "flex items-start justify-between gap-2.5 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
              decision === "rejected"
                ? "border-rose-500 bg-rose-500/[0.06] dark:bg-rose-500/[0.12] ring-2 ring-rose-500/15"
                : "border-border hover:border-slate-300 dark:hover:border-slate-700 bg-card"
            )}
          >
            <div className="space-y-0.5">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <XCircle className="w-3.5 h-3.5 text-rose-500" />
                Reject Request
              </span>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Decline without executing any mutation.
              </p>
            </div>
            <span
              className={cn(
                "w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5",
                decision === "rejected"
                  ? "border-rose-500 bg-rose-500 text-white"
                  : "border-slate-300 dark:border-slate-700"
              )}
            >
              {decision === "rejected" && (
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              )}
            </span>
          </button>
        </div>
      </div>

      {/* ─── Audit Review Note ─── */}
      <div className="space-y-1.5">
        <label
          htmlFor="review-note"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Review Note{" "}
          {decision === "rejected" ? (
            <span className="text-rose-500">(Required)</span>
          ) : (
            <span className="text-muted-foreground font-normal">(Optional)</span>
          )}
        </label>
        <textarea
          id="review-note"
          rows={3}
          value={reviewNote}
          onChange={(e) => setReviewNote(e.target.value)}
          placeholder={
            decision === "rejected"
              ? "State why this request is being declined…"
              : "Optional audit context for this approval…"
          }
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15 transition-all resize-none"
        />
      </div>

      {formError && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {formError}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/70">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={reviewMutation.isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={decision === "rejected" ? "danger" : "primary"}
          size="sm"
          isLoading={reviewMutation.isPending}
        >
          {decision === "approved"
            ? "Confirm & Execute"
            : "Confirm Rejection"}
        </Button>
      </div>
    </form>
  );
}
