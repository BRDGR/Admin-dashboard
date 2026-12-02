"use client";

import { useState, type FormEvent } from "react";
import { AlertTriangle, Check, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@ui/Button";
import type { KycReviewPayload } from "../types/org-kyc.types";
import { cn } from "@/lib/utils";

export type KycDecisionMode = "approve" | "request_fix" | "reject";

export const COMMON_KYC_FIX_REASONS = [
  "Document expired or unreadable",
  "Full legal name mismatch with identity or corporate registry",
  "Proof of address older than 90 days",
  "Incorporation certificate incomplete or missing jurisdiction seal",
  "Selfie verification / liveness check failed",
  "Regulatory license verification required",
] as const;

export interface KycDecisionFormProps {
  initialMode?: KycDecisionMode;
  isSubmitting?: boolean;
  onSubmitDecision: (payload: KycReviewPayload) => Promise<void>;
  onCancel: () => void;
}

export function KycDecisionForm({
  initialMode = "approve",
  isSubmitting = false,
  onSubmitDecision,
  onCancel,
}: KycDecisionFormProps) {
  const [mode, setMode] = useState<KycDecisionMode>(initialMode);
  const [fixReason, setFixReason] = useState<string>(COMMON_KYC_FIX_REASONS[0]);
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmed = notes.trim();

    if (mode === "reject" && !trimmed) {
      setFormError("Please specify the compliance reason for rejecting this record.");
      return;
    }

    if (mode === "approve") {
      await onSubmitDecision({
        status: "verified",
        decisionNotes:
          trimmed || "Verified and approved under standard compliance criteria.",
      });
      return;
    }

    if (mode === "request_fix") {
      const detail = trimmed ? ` — ${trimmed}` : "";
      await onSubmitDecision({
        status: "failed",
        decisionNotes: `Action Required: ${fixReason}${detail}`,
      });
      return;
    }

    await onSubmitDecision({
      status: "failed",
      decisionNotes: `Rejected: ${trimmed}`,
    });
  };

  const OPTIONS: {
    id: KycDecisionMode;
    label: string;
    caption: string;
    Icon: typeof CheckCircle2;
    activeCls: string;
    dotCls: string;
  }[] = [
    {
      id: "approve",
      label: "Approve",
      caption: "Mark identity verified",
      Icon: CheckCircle2,
      activeCls:
        "border-emerald-500 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.12] ring-2 ring-emerald-500/15",
      dotCls: "border-emerald-500 bg-emerald-500 text-white",
    },
    {
      id: "request_fix",
      label: "Request Fix",
      caption: "Ask for resubmission",
      Icon: AlertTriangle,
      activeCls:
        "border-amber-500 bg-amber-500/[0.06] dark:bg-amber-500/[0.12] ring-2 ring-amber-500/15",
      dotCls: "border-amber-500 bg-amber-500 text-white",
    },
    {
      id: "reject",
      label: "Reject",
      caption: "Decline compliance check",
      Icon: XCircle,
      activeCls:
        "border-rose-500 bg-rose-500/[0.06] dark:bg-rose-500/[0.12] ring-2 ring-rose-500/15",
      dotCls: "border-rose-500 bg-rose-500 text-white",
    },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* ─── Decision Mode Cards ─── */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Compliance Decision
        </label>

        <div
          role="radiogroup"
          aria-label="Compliance decision"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
        >
          {OPTIONS.map((opt) => {
            const active = mode === opt.id;
            const Icon = opt.Icon;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setMode(opt.id);
                  setFormError(null);
                }}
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

      {/* ─── Preset Issue Picker When Requesting Fix ─── */}
      {mode === "request_fix" && (
        <div className="space-y-1.5">
          <label
            htmlFor="kyc-fix-reason"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Identified Compliance Issue
          </label>
          <select
            id="kyc-fix-reason"
            value={fixReason}
            onChange={(e) => setFixReason(e.target.value)}
            className="w-full h-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 text-xs font-medium text-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15"
          >
            {COMMON_KYC_FIX_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ─── Compliance Notes / Applicant Rationale ─── */}
      <div className="space-y-1.5">
        <label
          htmlFor="kyc-decision-notes"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          {mode === "approve" ? (
            <>
              Internal Compliance Note{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </>
          ) : mode === "request_fix" ? (
            <>
              Additional Resubmission Instructions{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </>
          ) : (
            <>
              Rejection Rationale{" "}
              <span className="text-rose-500">(Required)</span>
            </>
          )}
        </label>
        <textarea
          id="kyc-decision-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            mode === "approve"
              ? "Verified against official registry / identity scan…"
              : mode === "request_fix"
              ? "Provide specific guidance on what the applicant should re-upload…"
              : "State the compliance or legal reason for rejecting this submission…"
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
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={mode === "reject" ? "danger" : "primary"}
          size="sm"
          isLoading={isSubmitting}
        >
          {mode === "approve"
            ? "Confirm Approval"
            : mode === "request_fix"
            ? "Send Resubmission Request"
            : "Confirm Rejection"}
        </Button>
      </div>
    </form>
  );
}
