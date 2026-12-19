"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { StatusBadge } from "@ui/StatusBadge";
import { useAssignCampaignPartners } from "../hooks/use-campaign-matching";
import type { CampaignMatchPartner } from "../types/campaigns.types";

export interface AssignPartnersFormProps {
  campaignId: string;
  selectedPartners: CampaignMatchPartner[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function AssignPartnersForm({
  campaignId,
  selectedPartners,
  onSuccess,
  onCancel,
}: AssignPartnersFormProps) {
  const assignMutation = useAssignCampaignPartners();

  const [destinationUrl, setDestinationUrl] = useState("");
  const [invitationType, setInvitationType] = useState<
    "standard" | "exclusive" | "direct"
  >("standard");
  const [customMessage, setCustomMessage] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (selectedPartners.length === 0) {
      setFormError("Select at least one matched partner.");
      return;
    }

    const url = destinationUrl.trim();
    if (!url || !/^https?:\/\/.+/i.test(url)) {
      setFormError(
        "Enter a valid landing destination URL starting with https:// or http://"
      );
      return;
    }

    try {
      await assignMutation.mutateAsync({
        campaignId,
        payload: {
          partnerUserIds: selectedPartners.map((p) => p.userId),
          destinationUrl: url,
          invitationType,
          customMessage: customMessage.trim() || undefined,
        },
      });
      onSuccess();
    } catch {
      // Error toast surfaced by useAssignCampaignPartners
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          Selected Candidates ({selectedPartners.length})
        </p>
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-secondary/25 p-3 max-h-28 overflow-y-auto">
          {selectedPartners.map((p) => (
            <StatusBadge key={p.userId} tone="brand">
              {p.partnerName} · {Math.round(p.matchScore)}%
            </StatusBadge>
          ))}
        </div>
      </div>

      <InputField
        type="url"
        label="Landing Destination URL"
        placeholder="https://client-landing.com/offer?utm_source=brdgr"
        hint="Required base URL used when generating partner attribution links."
        value={destinationUrl}
        onChange={(e) => setDestinationUrl(e.target.value)}
      />

      <div className="space-y-1.5">
        <label
          htmlFor="assign-invitation-type"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Invitation Tier
        </label>
        <select
          id="assign-invitation-type"
          value={invitationType}
          onChange={(e) =>
            setInvitationType(
              e.target.value as "standard" | "exclusive" | "direct"
            )
          }
          className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 text-sm text-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15"
        >
          <option value="standard">Standard Campaign Invitation</option>
          <option value="exclusive">Exclusive Placement Offer</option>
          <option value="direct">Direct Assignment</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="assign-custom-message"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Invitation Brief / Message{" "}
          <span className="text-muted-foreground font-normal">(Optional)</span>
        </label>
        <textarea
          id="assign-custom-message"
          rows={3}
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
          placeholder="Personal note or onboarding instructions included with the assignment offer…"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15 resize-none"
        />
      </div>

      {formError && (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {formError}
        </p>
      )}

      <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border/70">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={assignMutation.isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={assignMutation.isPending}
        >
          Assign {selectedPartners.length} Partner
          {selectedPartners.length === 1 ? "" : "s"}
        </Button>
      </div>
    </form>
  );
}
