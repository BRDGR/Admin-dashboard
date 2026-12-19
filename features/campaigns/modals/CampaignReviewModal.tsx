"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { CampaignReviewForm } from "../forms/CampaignReviewForm";
import type {
  AdminCampaignQueueItem,
  CampaignReviewAction,
} from "../types/campaigns.types";

export interface CampaignReviewModalProps {
  campaign: AdminCampaignQueueItem | null;
  initialAction?: CampaignReviewAction;
  onClose: () => void;
}

export function CampaignReviewModal({
  campaign,
  initialAction = "approve",
  onClose,
}: CampaignReviewModalProps) {
  return (
    <ModalDialog
      open={Boolean(campaign)}
      onClose={onClose}
      size="lg"
      title="Review Campaign Submission"
      description={
        campaign
          ? `${campaign.name} · ${campaign.organization?.name ?? campaign.organizationName ?? "Client Org"}`
          : undefined
      }
    >
      {campaign && (
        <CampaignReviewForm
          key={`${campaign.id}-${initialAction}`}
          campaign={campaign}
          initialAction={initialAction}
          onSuccess={onClose}
          onCancel={onClose}
        />
      )}
    </ModalDialog>
  );
}
