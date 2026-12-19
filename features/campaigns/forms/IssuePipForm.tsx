"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { usePlaceCampaignOnPip } from "../hooks/use-campaign-performance";
import type { CampaignAssignment } from "../types/campaigns.types";

export interface IssuePipFormProps {
  campaignId: string;
  assignments: CampaignAssignment[];
  onSuccess: () => void;
  onCancel: () => void;
}

export function IssuePipForm({
  campaignId,
  assignments,
  onSuccess,
  onCancel,
}: IssuePipFormProps) {
  const pipMutation = usePlaceCampaignOnPip();

  const [partnerUserId, setPartnerUserId] = useState("");
  const [reason, setReason] = useState("");
  const [durationDays, setDurationDays] = useState("14");
  const [minConversionRate, setMinConversionRate] = useState("2.5");
  const [minConversions, setMinConversions] = useState("");
  const [autoPauseOnFailure, setAutoPauseOnFailure] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!reason.trim()) {
      setFormError("Specify the SLA breach or performance remediation reason.");
      return;
    }

    const cr = Number(minConversionRate);
    const conv = Number(minConversions);

    try {
      await pipMutation.mutateAsync({
        campaignId,
        payload: {
          partnerUserId: partnerUserId || undefined,
          reason: reason.trim(),
          durationDays: Number(durationDays) || 14,
          targetMetrics: {
            minConversionRate:
              minConversionRate.trim() && !Number.isNaN(cr) ? cr : undefined,
            minConversions:
              minConversions.trim() && !Number.isNaN(conv) ? conv : undefined,
          },
          autoPauseOnFailure,
        },
      });
      onSuccess();
    } catch {
      // Error toast surfaced by usePlaceCampaignOnPip
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor="pip-partner-select"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Target Partner Scope{" "}
          <span className="text-muted-foreground font-normal">(Optional)</span>
        </label>
        <select
          id="pip-partner-select"
          value={partnerUserId}
          onChange={(e) => setPartnerUserId(e.target.value)}
          className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 text-sm text-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15"
        >
          <option value="">Entire Campaign Scope</option>
          {assignments.map((a) => {
            const pId = a.partnerUserId ?? a.partnerId;
            return (
              <option key={a.id} value={pId}>
                {a.partnerName || a.partnerEmail || pId} ({a.status})
              </option>
            );
          })}
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="pip-reason"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          SLA Remediation Reason{" "}
          <span className="text-rose-500">(Required)</span>
        </label>
        <textarea
          id="pip-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Document the conversion drop, CPA breach, or quality warning triggering this PIP…"
          className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-3 focus:ring-[#0364FF]/15 resize-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="pip-duration"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Window
          </label>
          <select
            id="pip-duration"
            value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)}
            className="w-full h-11 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 text-sm text-foreground focus:outline-none focus:border-[#0364FF]"
          >
            <option value="7">7 Days</option>
            <option value="14">14 Days</option>
            <option value="30">30 Days</option>
          </select>
        </div>

        <InputField
          type="number"
          step="0.1"
          min="0"
          label="Min CR (%)"
          placeholder="2.5"
          value={minConversionRate}
          onChange={(e) => setMinConversionRate(e.target.value)}
        />

        <InputField
          type="number"
          min="0"
          label="Min Conversions"
          placeholder="Optional"
          value={minConversions}
          onChange={(e) => setMinConversions(e.target.value)}
        />
      </div>

      <label className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/25 p-3.5 text-xs cursor-pointer">
        <input
          type="checkbox"
          checked={autoPauseOnFailure}
          onChange={(e) => setAutoPauseOnFailure(e.target.checked)}
          className="mt-0.5 rounded border-border accent-[#0364FF]"
        />
        <div>
          <p className="font-semibold text-foreground">
            Auto-pause allocation on PIP failure
          </p>
          <p className="text-[11px] text-muted-foreground">
            Automatically pause participation if target SLA thresholds are not
            recovered within the remediation window.
          </p>
        </div>
      </label>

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
          disabled={pipMutation.isPending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="danger"
          size="sm"
          isLoading={pipMutation.isPending}
        >
          Issue Formal PIP
        </Button>
      </div>
    </form>
  );
}
