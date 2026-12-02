"use client";

import { useState } from "react";
import { Button } from "@ui/Button";

export interface RejectTaskFormProps {
  isSubmitting: boolean;
  onConfirm: (rejectionReason: string) => void;
  onCancel: () => void;
}

export function RejectTaskForm({
  isSubmitting,
  onConfirm,
  onCancel,
}: RejectTaskFormProps) {
  const [reason, setReason] = useState("");
  const trimmed = reason.trim();

  return (
    <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-500/[0.04] dark:bg-rose-500/[0.08] p-4 space-y-3">
      <p className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider">
        Rejection Reason
      </p>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Describe why this task is being rejected so the client can revise and resubmit…"
        rows={3}
        className="w-full rounded-xl border border-border bg-card px-3 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-2 focus:ring-[#0364FF]/15 resize-none transition-all"
      />
      <div className="flex items-center justify-end gap-2">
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
          type="button"
          variant="danger"
          size="sm"
          disabled={!trimmed}
          isLoading={isSubmitting}
          onClick={() => onConfirm(trimmed)}
        >
          Confirm Reject
        </Button>
      </div>
    </div>
  );
}
