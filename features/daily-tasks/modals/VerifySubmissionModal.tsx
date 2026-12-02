"use client";

import { useState } from "react";
import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { cn } from "@/lib/utils";
import type { DailyTaskVerificationDecision } from "../types/daily-tasks.types";

const DECISIONS: { value: DailyTaskVerificationDecision; label: string; description: string }[] = [
  { value: "Verified", label: "Verified", description: "Post meets all task requirements." },
  { value: "Changes Required", label: "Changes Required", description: "Partner must revise and resubmit." },
  { value: "Failed Verification", label: "Failed Verification", description: "Post does not meet requirements — no resubmission." },
  { value: "Evidence Requested", label: "Evidence Requested", description: "Additional proof or screenshot required." },
];

export interface VerifySubmissionModalProps {
  open: boolean;
  partnerName: string;
  isSubmitting: boolean;
  onConfirm: (decision: DailyTaskVerificationDecision, reviewerNotes?: string) => void;
  onClose: () => void;
}

export function VerifySubmissionModal({
  open,
  partnerName,
  isSubmitting,
  onConfirm,
  onClose,
}: VerifySubmissionModalProps) {
  const [decision, setDecision] = useState<DailyTaskVerificationDecision>("Verified");
  const [notes, setNotes] = useState("");

  const handleSubmit = () => {
    onConfirm(decision, notes.trim() || undefined);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setDecision("Verified");
    setNotes("");
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      title="Record Verification Decision"
      description={`Recording outcome for ${partnerName}'s submission.`}
      size="sm"
      preventClose={isSubmitting}
      footer={
        <>
          <Button type="button" variant="outline" size="sm" disabled={isSubmitting} onClick={handleClose}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="sm" isLoading={isSubmitting} onClick={handleSubmit}>
            Confirm Decision
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-2">
          {DECISIONS.map((opt) => {
            const active = decision === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDecision(opt.value)}
                className={cn(
                  "w-full text-left rounded-xl border px-4 py-3 transition-all cursor-pointer",
                  active
                    ? "border-[#0364FF] bg-[#0364FF]/[0.06] dark:bg-[#0364FF]/[0.12]"
                    : "border-border bg-secondary/30 hover:bg-secondary/60"
                )}
              >
                <p className={cn("text-xs font-bold", active ? "text-[#0364FF] dark:text-[#6FA6FF]" : "text-foreground")}>
                  {opt.label}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{opt.description}</p>
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Reviewer Notes <span className="font-normal">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add context for the partner or internal record…"
            rows={3}
            className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-2 focus:ring-[#0364FF]/15 resize-none transition-all"
          />
        </div>
      </div>
    </ModalDialog>
  );
}
