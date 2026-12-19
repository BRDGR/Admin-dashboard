"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { VetPartnerForm } from "../forms/VetPartnerForm";
import type { PartnerRecord } from "../types/partners.types";

export interface VetPartnerModalProps {
  partner: PartnerRecord | null;
  onClose: () => void;
}

export function VetPartnerModal({ partner, onClose }: VetPartnerModalProps) {
  return (
    <ModalDialog
      open={Boolean(partner)}
      onClose={onClose}
      title="Partner Vetting Decision"
      description="Approve or revoke campaign vetting standing for this partner."
    >
      {partner && (
        <VetPartnerForm
          partner={partner}
          onSuccess={onClose}
          onCancel={onClose}
        />
      )}
    </ModalDialog>
  );
}
