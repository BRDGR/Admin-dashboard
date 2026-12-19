"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, Check, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@ui/Button";
import { useReviewCampaign } from "../hooks/use-campaign-queue";
import type {
  AdminCampaignQueueItem,
  CampaignReviewAction,
  CampaignReviewPayload,
  CampaignStatus,
} from "../types/campaigns.types";
import { cn } from "@/lib/utils";

export interface CampaignReviewFormProps {
  campaign: AdminCampaignQueueItem;
  initialAction?: CampaignReviewAction;
  onSuccess: () => void;
  onCancel: () => void;
}

const DEFAULT_REASONS: Record<CampaignReviewAction, string> = {
  approve: "Campaign brief, budget, and creative assets verified for matching.",
  request_changes:
    "Please clarify campaign requirements or update promotional materials.",
  reject:
    "Campaign submission does not meet BRDGR compliance or commercial requirements.",
};

const ACTION_TO_STATUS: Record<CampaignReviewAction, CampaignStatus> = {
  approve: "matching",
  request_changes: "changes_requested",
  reject: "rejected",
};

export function CampaignReviewForm({
  campaign,
  initialAction = "approve",
  onSuccess,
  onCancel,
}: CampaignReviewFormProps) {
  const reviewMutation = useReviewCampaign();

  const [action, setAction] = useState<CampaignReviewAction>(initialAction);
  const [reason, setReason] = useState(DEFAULT_REASONS[initialAction]);
  const [notes, setNotes] = useState("");
  const [requestedChangesText, setRequestedChangesText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSelectAction = (next: CampaignReviewAction) => {
    setAction(next);
    setReason(DEFAULT_REASONS[next]);
    setFormError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedReason = reason.trim();
    const trimmedNotes = notes.trim();
    const changeLines = requestedChangesText
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    if (
      action === "request_changes" &&
      !trimmedReason &&
      changeLines.length === 0
    ) {
      setFormError("Provide at least one requested change or feedback note.");
      return;
    }

    if (action === "reject" && !trimmedReason) {
      setFormError("A rejection reason is required.");
      return;
    }

    const payload: CampaignReviewPayload = {
      status: ACTION_TO_STATUS[action],
      reason: trimmedReason || undefined,
      rejectionReason: action === "reject" ? trimmedReason : undefined,
      notes: trimmedNotes || undefined,
      requestedChanges:
        action === "request_changes" && changeLines.length > 0
          ? changeLines
          : undefined,
    };

    try {
      await reviewMutation.mutateAsync({
        campaignId: campaign.id,
        payload,
      });
      onSuccess();
    } catch {
      // Error toast surfaced by useReviewCampaign
    }
  };

  const OPTIONS: {
    id: CampaignReviewAction;
    label: string;
    caption: string;
    Icon: typeof CheckCircle2;
    activeCls: string;
    dotCls: string;
  }[] = [
    {
      id: "approve",
      label: "Approve → Matching",
      caption: "Advance to partner matchmaking",
      Icon: CheckCircle2,
      activeCls:
        "border-emerald-500 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.12] ring-2 ring-emerald-500/15",
      dotCls: "border-emerald-500 bg-emerald-500 text-white",
    },
    {
      id: "request_changes",
      label: "Request Changes",
      caption: "Return brief for edits",
      Icon: AlertTriangle,
      activeCls:
        "border-amber-500 bg-amber-500/[0.06] dark:bg-amber-500/[0.12] ring-2 ring-amber-500/15",
      dotCls: "border-amber-500 bg-amber-500 text-white",
    },
    {
      id: "reject",
      label: "Reject",
      caption: "Decline campaign submission",
      Icon: XCircle,
      activeCls:
        "border-rose-500 bg-rose-500/[0.06] dark:bg-rose-500/[0.12] ring-2 ring-rose-500/15",
      dotCls: "border-rose-500 bg-rose-500 text-white",
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Review Decision
        </label>

        <div
          role="radiogroup"
          aria-label="Campaign review decision"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
        >
          {OPTIONS.map((opt) => {
            const active = action === opt.id;
            const Icon = opt.Icon;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => handleSelectAction(opt.id)}
                className={cn(
                  "flex flex-col justify-between gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer",
                  active
                    ? opt.activeCls
                    : "border-border hover:border-slate-300 dark:hover:border-slate-700 bg-card"
                )}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    {opt.label}
                  </span>
                  <span
                    className={cn(
                      "w-4 h-4 rounded-full border flex items-center justify-center shrink-0",
                      active
                        ? opt.dotCls
                        : "border-slate-300 dark:border-slate-700"
                    )}
                  >
                    {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {opt.caption}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="campaign-review-reason"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Summary Rationale{" "}
          {action === "reject" ? (
            <span className="text-rose-500">(Required)</span>
          ) : (
            <span className="text-muted-foreground font-normal">
              (Visible to client)
            </span>
          )}
        </label>
        <textarea
          id="campaign-review-reason"
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15 resize-none"
        />
      </div>

      {action === "request_changes" && (
        <div className="space-y-1.5">
          <label
            htmlFor="campaign-requested-changes"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Requested Changes Checklist{" "}
            <span className="text-muted-foreground font-normal">
              (One action item per line)
            </span>
          </label>
          <textarea
            id="campaign-requested-changes"
            rows={3}
            value={requestedChangesText}
            onChange={(e) => setRequestedChangesText(e.target.value)}
            placeholder={
              "Upload high-resolution 1080x1080 creative assets\nSpecify minimum CPA or conversion cap in requirements"
            }
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15 resize-none"
          />
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="campaign-review-notes"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Internal Operations Notes{" "}
          <span className="text-muted-foreground font-normal">(Optional)</span>
        </label>
        <textarea
          id="campaign-review-notes"
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Compliance, budget, or partner matching context…"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15 resize-none"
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
          variant={action === "reject" ? "danger" : "primary"}
          size="sm"
          isLoading={reviewMutation.isPending}
        >
          {action === "approve"
            ? "Approve Campaign"
            : action === "request_changes"
            ? "Send Change Request"
            : "Confirm Rejection"}
        </Button>
      </div>
    </form>
  );
}
