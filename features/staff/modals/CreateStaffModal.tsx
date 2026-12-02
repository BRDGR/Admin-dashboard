"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { CreateStaffForm } from "../forms/CreateStaffForm";

export interface CreateStaffModalProps {
  open: boolean;
  onClose: () => void;
}

export function CreateStaffModal({ open, onClose }: CreateStaffModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title="Provision Staff Member"
      description="Create an internal BRDGR administrator account and assign its governance privilege scope."
    >
      <CreateStaffForm onSuccess={onClose} onCancel={onClose} />
    </ModalDialog>
  );
}
