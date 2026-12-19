"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Power } from "lucide-react";
import { Button } from "@ui/Button";
import { useUpdateOrganizationStatus } from "../hooks/use-organizations";
import type { OrganizationRecord } from "../types/organizations.types";

export interface UpdateOrgStatusFormProps {
  record: OrganizationRecord;
  onSuccess: () => void;
  onCancel: () => void;
}

export function UpdateOrgStatusForm({
  record,
  onSuccess,
  onCancel,
}: UpdateOrgStatusFormProps) {
  const { organization: org } = record;
  const [isActive, setIsActive] = useState<boolean>(Boolean(org.isActive));
  const [isVerified, setIsVerified] = useState<boolean>(
    Boolean(org.isVerified)
  );

  const updateMutation = useUpdateOrganizationStatus();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateMutation.mutateAsync({
        orgId: org.id,
        payload: { isActive, isVerified },
      });
      onSuccess();
    } catch {
      // Error toast is already surfaced by useUpdateOrganizationStatus
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl border border-border bg-secondary/30 p-3 text-xs">
        <p className="font-semibold text-foreground">{org.name}</p>
        <p className="text-muted-foreground mt-0.5">
          {org.email || "—"} {org.country ? `· ${org.country}` : ""}
        </p>
      </div>

      {/* ─── Active Toggle ─── */}
      <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-3.5">
        <div className="flex items-start gap-2.5">
          <Power
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isActive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          />
          <div>
            <p className="text-xs font-bold text-foreground">
              Organization Active
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Allow signatories and workspaces under this organization to operate
              on the platform.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isActive}
          aria-label="Toggle organization active status"
          onClick={() => setIsActive((v) => !v)}
          className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors cursor-pointer ${
            isActive
              ? "bg-emerald-600 border-emerald-600"
              : "bg-secondary border-border"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform mt-0.5 ${
              isActive ? "translate-x-4" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      {!isActive && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-[11px] text-amber-800 dark:text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Suspending this organization pauses client portal operations and
            campaign launches until reactivated.
          </p>
        </div>
      )}

      {/* ─── KYC Verified Toggle ─── */}
      <div className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-3.5">
        <div className="flex items-start gap-2.5">
          <CheckCircle2
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isVerified
                ? "text-[#0364FF] dark:text-[#6FA6FF]"
                : "text-muted-foreground"
            }`}
          />
          <div>
            <p className="text-xs font-bold text-foreground">
              KYC Verification Standing
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Mark corporate compliance verification as approved for campaign
              publishing.
            </p>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isVerified}
          aria-label="Toggle organization KYC verification"
          onClick={() => setIsVerified((v) => !v)}
          className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors cursor-pointer ${
            isVerified
              ? "bg-[#0364FF] border-[#0364FF]"
              : "bg-secondary border-border"
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform mt-0.5 ${
              isVerified ? "translate-x-4" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={updateMutation.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={updateMutation.isPending}
        >
          Save Changes
        </Button>
      </div>
    </form>
  );
}
