"use client";

import { useState } from "react";
import { ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "@ui/Button";
import { useVetPartner } from "../hooks/use-partner-vetting";
import { getPartnerFullName, getPartnerUserId } from "../components/partner-display";
import type { PartnerRecord } from "../types/partners.types";

export interface VetPartnerFormProps {
  partner: PartnerRecord;
  onSuccess: () => void;
  onCancel: () => void;
}

export function VetPartnerForm({
  partner,
  onSuccess,
  onCancel,
}: VetPartnerFormProps) {
  const currentlyVetted = Boolean(partner.partnerProfile?.isVetted);
  const [targetVetted, setTargetVetted] = useState<boolean>(!currentlyVetted);
  const [vettingNotes, setVettingNotes] = useState("");

  const vetMutation = useVetPartner();
  const partnerUserId = getPartnerUserId(partner);
  const partnerProfileId = partner.partnerProfile?.id;
  const fullName = getPartnerFullName(partner);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerUserId) return;

    try {
      await vetMutation.mutateAsync({
        partnerUserId,
        partnerProfileId,
        isVetted: targetVetted,
        vettingNotes: vettingNotes.trim() || undefined,
      });
      onSuccess();
    } catch {
      // Error toast is already surfaced by useVetPartner
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-border bg-secondary/30 p-3 text-xs">
        <p className="font-semibold text-foreground">{fullName}</p>
        <p className="text-muted-foreground mt-0.5">
          {partner.user?.email || partner.partnerProfile?.contactEmail || "—"} ·
          Current standing:{" "}
          <span className="font-semibold text-foreground">
            {currentlyVetted ? "Vetted" : "Pending Vetting"}
          </span>
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setTargetVetted(true)}
          className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
            targetVetted
              ? "border-emerald-500/60 bg-emerald-500/10 text-foreground"
              : "border-border bg-card text-muted-foreground hover:bg-secondary/40"
          }`}
        >
          <ShieldCheck
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              targetVetted
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-muted-foreground"
            }`}
          />
          <div>
            <p className="text-xs font-bold text-foreground">Approve Vetting</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Mark partner cleared for campaign matching
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTargetVetted(false)}
          className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
            !targetVetted
              ? "border-rose-500/60 bg-rose-500/10 text-foreground"
              : "border-border bg-card text-muted-foreground hover:bg-secondary/40"
          }`}
        >
          <ShieldX
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              !targetVetted
                ? "text-rose-600 dark:text-rose-400"
                : "text-muted-foreground"
            }`}
          />
          <div>
            <p className="text-xs font-bold text-foreground">Revoke Vetting</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Hold partner from campaign matching
            </p>
          </div>
        </button>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="partner-vetting-notes"
          className="block text-xs font-semibold text-foreground"
        >
          Vetting Notes{" "}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="partner-vetting-notes"
          rows={3}
          value={vettingNotes}
          onChange={(e) => setVettingNotes(e.target.value)}
          placeholder="Document quality, reach verification, or compliance reasoning…"
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={vetMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={targetVetted ? "primary" : "danger"}
          size="sm"
          isLoading={vetMutation.isPending}
          disabled={!partnerUserId}
        >
          {targetVetted ? "Confirm Approval" : "Confirm Revocation"}
        </Button>
      </div>
    </form>
  );
}
