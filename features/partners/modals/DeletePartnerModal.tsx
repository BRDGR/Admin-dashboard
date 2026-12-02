"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useDeletePartner } from "../hooks/use-partners";
import {
  getPartnerFullName,
  getPartnerUserId,
} from "../components/partner-display";
import type { PartnerRecord } from "../types/partners.types";

export interface DeletePartnerModalProps {
  partner: PartnerRecord | null;
  onClose: () => void;
  onDeleted?: (deletedUserId: string) => void;
}

export function DeletePartnerModal({
  partner,
  onClose,
  onDeleted,
}: DeletePartnerModalProps) {
  const deleteMutation = useDeletePartner();
  const partnerUserId = partner ? getPartnerUserId(partner) : "";
  const fullName = partner ? getPartnerFullName(partner) : "Partner";

  const handleConfirm = async () => {
    if (!partnerUserId) return;
    try {
      await deleteMutation.mutateAsync(partnerUserId);
      onDeleted?.(partnerUserId);
      onClose();
    } catch {
      // Error toast is surfaced by useDeletePartner
    }
  };

  return (
    <ModalDialog
      open={Boolean(partner)}
      onClose={onClose}
      title={`Remove ${fullName}?`}
      description="This action permanently deletes the partner account and cannot be undone."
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
            disabled={!partnerUserId}
            onClick={handleConfirm}
          >
            Delete Partner
          </Button>
        </>
      }
    >
      {partner && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-xs text-foreground">
          <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Removing <span className="font-semibold">{fullName}</span> (
            {partner.user?.email || partner.partnerProfile?.contactEmail || "—"}
            ) permanently deletes their partner profile, vetting standing, and
            pending invitations from the platform.
          </p>
        </div>
      )}
    </ModalDialog>
  );
}
