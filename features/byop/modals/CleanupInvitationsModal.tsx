"use client";

import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useCleanupByopInvitations } from "../hooks/use-byop-relationships";

export interface CleanupInvitationsModalProps {
  open: boolean;
  onClose: () => void;
}

export function CleanupInvitationsModal({
  open,
  onClose,
}: CleanupInvitationsModalProps) {
  const cleanupMutation = useCleanupByopInvitations();

  const handleConfirm = async () => {
    try {
      await cleanupMutation.mutateAsync();
      onClose();
    } catch {
      // Error toast surfaced by useCleanupByopInvitations
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="sm"
      title="Purge Expired Invitations"
      description="Remove stale, unredeemed BYOP invitations that have passed their expiration window."
      preventClose={cleanupMutation.isPending}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={cleanupMutation.isPending}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={cleanupMutation.isPending}
            onClick={handleConfirm}
          >
            Purge Expired Invites
          </Button>
        </>
      }
    >
      <p className="text-xs text-muted-foreground leading-relaxed">
        Active BYOP partner relationships and valid non-expired invite codes are
        not affected by this cleanup operation.
      </p>
    </ModalDialog>
  );
}
