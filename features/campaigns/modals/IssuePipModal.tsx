"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { IssuePipForm } from "../forms/IssuePipForm";
import type { CampaignAssignment } from "../types/campaigns.types";

export interface IssuePipModalProps {
  open: boolean;
  campaignId: string;
  assignments: CampaignAssignment[];
  onClose: () => void;
}

export function IssuePipModal({
  open,
  campaignId,
  assignments,
  onClose,
}: IssuePipModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title="Issue Performance Improvement Plan (PIP)"
      description="Place an underperforming campaign or partner participation on a formal SLA remediation window."
    >
      <IssuePipForm
        campaignId={campaignId}
        assignments={assignments}
        onSuccess={onClose}
        onCancel={onClose}
      />
    </ModalDialog>
  );
}
