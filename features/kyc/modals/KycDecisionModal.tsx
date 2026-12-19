"use client";

import { ModalDialog } from "@ui/ModalDialog";
import {
  KycDecisionForm,
  type KycDecisionMode,
} from "../forms/KycDecisionForm";
import type { KycReviewPayload } from "../types/org-kyc.types";

export interface KycDecisionModalProps {
  open: boolean;
  title: string;
  targetName: string;
  initialMode?: KycDecisionMode;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmitDecision: (payload: KycReviewPayload) => Promise<void>;
}

export function KycDecisionModal({
  open,
  title,
  targetName,
  initialMode = "approve",
  isSubmitting = false,
  onClose,
  onSubmitDecision,
}: KycDecisionModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title={title}
      description={`Applicant: ${targetName}`}
      preventClose={isSubmitting}
    >
      <KycDecisionForm
        key={`${targetName}-${initialMode}`}
        initialMode={initialMode}
        isSubmitting={isSubmitting}
        onSubmitDecision={async (payload) => {
          await onSubmitDecision(payload);
          onClose();
        }}
        onCancel={onClose}
      />
    </ModalDialog>
  );
}
