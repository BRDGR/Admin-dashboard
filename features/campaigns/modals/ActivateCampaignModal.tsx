"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@ui/Button";
import { ModalDialog } from "@ui/ModalDialog";
import { useActivateCampaign } from "../hooks/use-campaign-queue";
import type { AdminCampaignQueueItem } from "../types/campaigns.types";

export interface ActivateCampaignModalProps {
  campaign: AdminCampaignQueueItem | null;
  onClose: () => void;
}

export function ActivateCampaignModal({
  campaign,
  onClose,
}: ActivateCampaignModalProps) {
  const activateMutation = useActivateCampaign();
  const [generateTrackingLinks, setGenerateTrackingLinks] = useState(true);
  const [notifyPartners, setNotifyPartners] = useState(true);

  const handleConfirm = async () => {
    if (!campaign) return;
    try {
      await activateMutation.mutateAsync({
        campaignId: campaign.id,
        payload: { generateTrackingLinks, notifyPartners },
      });
      onClose();
    } catch {
      // Error toast surfaced by useActivateCampaign
    }
  };

  return (
    <ModalDialog
      open={Boolean(campaign)}
      onClose={onClose}
      size="sm"
      title="Activate Campaign"
      description={campaign ? `Launch ${campaign.name} live` : undefined}
      preventClose={activateMutation.isPending}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={activateMutation.isPending}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Play className="w-3.5 h-3.5" />}
            isLoading={activateMutation.isPending}
            onClick={handleConfirm}
          >
            Activate Live
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          Transitioning this campaign to{" "}
          <strong className="text-foreground">Active</strong> enables live
          traffic attribution and partner execution.
        </p>

        <div className="space-y-2.5 rounded-xl border border-border bg-secondary/25 p-3.5">
          <label className="flex items-start gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={generateTrackingLinks}
              onChange={(e) => setGenerateTrackingLinks(e.target.checked)}
              className="mt-0.5 rounded border-border accent-[#0364FF]"
            />
            <div>
              <p className="font-semibold text-foreground">
                Generate Partner Tracking Links
              </p>
              <p className="text-[11px] text-muted-foreground">
                Provision unique attribution links for all assigned partners.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-2.5 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={notifyPartners}
              onChange={(e) => setNotifyPartners(e.target.checked)}
              className="mt-0.5 rounded border-border accent-[#0364FF]"
            />
            <div>
              <p className="font-semibold text-foreground">
                Notify Assigned Partners
              </p>
              <p className="text-[11px] text-muted-foreground">
                Dispatch launch notifications and creative instructions.
              </p>
            </div>
          </label>
        </div>
      </div>
    </ModalDialog>
  );
}
