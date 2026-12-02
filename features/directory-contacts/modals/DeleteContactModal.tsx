"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useDeleteDirectoryContact } from "../hooks/use-directory-contacts";
import type { DirectoryContact } from "../types/directory-contacts.types";

export interface DeleteContactModalProps {
  contact: DirectoryContact | null;
  onClose: () => void;
  onDeleted?: (deletedId: string) => void;
}

export function DeleteContactModal({
  contact,
  onClose,
  onDeleted,
}: DeleteContactModalProps) {
  const deleteMutation = useDeleteDirectoryContact();

  const handleConfirm = async () => {
    if (!contact) return;
    try {
      await deleteMutation.mutateAsync(contact.id);
      onDeleted?.(contact.id);
      onClose();
    } catch {
      // Error toast is already surfaced by useDeleteDirectoryContact
    }
  };

  return (
    <ModalDialog
      open={Boolean(contact)}
      onClose={onClose}
      size="sm"
      title={`Delete ${contact?.name ?? "Contact"}?`}
      description="This permanently removes the contact record from the CRM directory."
      preventClose={deleteMutation.isPending}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="sm"
            isLoading={deleteMutation.isPending}
            onClick={handleConfirm}
          >
            Delete Contact
          </Button>
        </>
      }
    >
      {contact && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-xs text-foreground">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Removing <span className="font-semibold">{contact.name}</span> (
            {contact.email}) cannot be undone.
          </p>
        </div>
      )}
    </ModalDialog>
  );
}
