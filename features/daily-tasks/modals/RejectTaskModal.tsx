"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { RejectTaskForm } from "../forms/RejectTaskForm";

export interface RejectTaskModalProps {
  open: boolean;
  taskTitle: string;
  isSubmitting: boolean;
  onConfirm: (rejectionReason: string) => void;
  onClose: () => void;
}

export function RejectTaskModal({
  open,
  taskTitle,
  isSubmitting,
  onConfirm,
  onClose,
}: RejectTaskModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Reject Daily Task"
      description={`Provide a rejection reason for "${taskTitle}" so the client can revise and resubmit.`}
      size="sm"
      preventClose={isSubmitting}
    >
      <RejectTaskForm
        isSubmitting={isSubmitting}
        onConfirm={onConfirm}
        onCancel={onClose}
      />
    </ModalDialog>
  );
}
