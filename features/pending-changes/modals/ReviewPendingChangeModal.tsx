"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { ReviewPendingChangeForm } from "../forms/ReviewPendingChangeForm";
import type { PendingChangeItem } from "../types/pending-changes.types";

export interface ReviewPendingChangeModalProps {
  change: PendingChangeItem | null;
  initialDecision?: "approved" | "rejected";
  onClose: () => void;
}

export function ReviewPendingChangeModal({
  change,
  initialDecision = "approved",
  onClose,
}: ReviewPendingChangeModalProps) {
  return (
    <ModalDialog
      open={Boolean(change)}
      onClose={onClose}
      size="md"
      title="Review Pending Change"
      description="Dual-control authorization for sensitive administrative mutations."
    >
      {change && (
        <ReviewPendingChangeForm
          key={`${change.id}-${initialDecision}`}
          change={change}
          initialDecision={initialDecision}
          onSuccess={onClose}
          onCancel={onClose}
        />
      )}
    </ModalDialog>
  );
}
