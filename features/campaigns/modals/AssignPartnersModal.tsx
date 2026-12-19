"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { AssignPartnersForm } from "../forms/AssignPartnersForm";
import type { CampaignMatchPartner } from "../types/campaigns.types";

export interface AssignPartnersModalProps {
  open: boolean;
  campaignId: string;
  selectedPartners: CampaignMatchPartner[];
  onClose: () => void;
  onSuccess: () => void;
}

export function AssignPartnersModal({
  open,
  campaignId,
  selectedPartners,
  onClose,
  onSuccess,
}: AssignPartnersModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title="Assign Partners to Campaign"
      description="Dispatch campaign invitations and configure the destination URL for partner attribution."
    >
      <AssignPartnersForm
        key={selectedPartners.map((p) => p.userId).join(",")}
        campaignId={campaignId}
        selectedPartners={selectedPartners}
        onSuccess={() => {
          onSuccess();
          onClose();
        }}
        onCancel={onClose}
      />
    </ModalDialog>
  );
}
