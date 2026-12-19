"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useDeleteClient } from "../hooks/use-clients";
import {
  getClientFullName,
  getClientUserId,
} from "../components/client-display";
import type { AdminClientRecord } from "../types/clients.types";

export interface DeleteClientModalProps {
  client: AdminClientRecord | null;
  onClose: () => void;
  onDeleted?: (deletedUserId: string) => void;
}

export function DeleteClientModal({
  client,
  onClose,
  onDeleted,
}: DeleteClientModalProps) {
  const deleteMutation = useDeleteClient();
  const clientUserId = client ? getClientUserId(client) : "";
  const fullName = client ? getClientFullName(client) : "Client Account";

  const handleConfirm = async () => {
    if (!clientUserId) return;
    try {
      await deleteMutation.mutateAsync(clientUserId);
      onDeleted?.(clientUserId);
      onClose();
    } catch {
      // Error toast is already surfaced by useDeleteClient
    }
  };

  return (
    <ModalDialog
      open={Boolean(client)}
      onClose={onClose}
      title={`Remove ${fullName}?`}
      description="This permanently removes the client user account and revokes platform access."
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
            disabled={!clientUserId}
            onClick={handleConfirm}
          >
            Delete Client
          </Button>
        </>
      }
    >
      {client && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-xs text-foreground">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Deleting <span className="font-semibold">{fullName}</span> (
            {client.user?.email || "—"}) revokes their workspace access across{" "}
            {client.organization
              ? `linked corporate entity "${client.organization.name}"`
              : "all client portals"}
            . This action cannot be undone.
          </p>
        </div>
      )}
    </ModalDialog>
  );
}
