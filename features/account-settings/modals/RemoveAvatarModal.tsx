"use client";

import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useRemoveAdminImage } from "../hooks/use-admin-profile";
import { useAdminAuth } from "@/context/AdminAuthContext";

export interface RemoveAvatarModalProps {
  open: boolean;
  onClose: () => void;
}

export function RemoveAvatarModal({ open, onClose }: RemoveAvatarModalProps) {
  const removeMutation = useRemoveAdminImage();
  const { refreshProfile } = useAdminAuth();

  const handleConfirm = async () => {
    try {
      await removeMutation.mutateAsync();
      await refreshProfile();
      onClose();
    } catch {
      // Error toast is already surfaced by useRemoveAdminImage
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Remove profile photo"
      description="Your custom photo will be deleted and your account will revert to displaying your initials across the console."
      preventClose={removeMutation.isPending}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={removeMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={removeMutation.isPending}
            onClick={handleConfirm}
          >
            Remove Photo
          </Button>
        </>
      }
    >
      <p className="text-xs text-muted-foreground leading-relaxed">
        You can upload a new PNG, JPG, or WEBP photo at any time from your
        account settings.
      </p>
    </ModalDialog>
  );
}
