"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { InviteByopPartnerForm } from "../forms/InviteByopPartnerForm";

export interface InviteByopPartnerModalProps {
  open: boolean;
  defaultOrgId?: string;
  onClose: () => void;
}

export function InviteByopPartnerModal({
  open,
  defaultOrgId,
  onClose,
}: InviteByopPartnerModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title="Invite BYOP Partner"
      description="Dispatch a direct Bring-Your-Own-Partner onboarding invitation linked to a client organization."
    >
      <InviteByopPartnerForm
        key={defaultOrgId || "default"}
        defaultOrgId={defaultOrgId}
        onSuccess={onClose}
        onCancel={onClose}
      />
    </ModalDialog>
  );
}
