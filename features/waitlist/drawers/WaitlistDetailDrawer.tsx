"use client";

import { Building2, Mail } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import type { WaitlistEntry } from "../types/waitlist.types";

export interface WaitlistDetailDrawerProps {
  entry: WaitlistEntry | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function WaitlistDetailDrawer({
  entry,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: WaitlistDetailDrawerProps) {
  const status = (entry?.status ?? "pending").toLowerCase();
  const tone =
    status === "approved"
      ? "success"
      : status === "rejected"
        ? "danger"
        : "warning";

  return (
    <SlideOverDrawer
      open={Boolean(entry)}
      onClose={onClose}
      title={entry?.fullName || "Waitlist Signup"}
      subtitle={entry?.email}
      badge={
        entry ? (
          <StatusBadge tone={tone} dot>
            {entry.status}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          {entry?.email ? (
            <a
              href={`mailto:${encodeURIComponent(entry.email)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Email Applicant
            </a>
          ) : (
            <span />
          )}
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {entry && (
        <>
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
            <EntityIdentityCell
              name={entry.fullName || entry.email || "Signup"}
              subtitle={entry.company || "Independent"}
            />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground capitalize">
              <Building2 className="w-3.5 h-3.5" />
              {entry.role?.replace(/_/g, " ") || "Member"}
            </span>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
            <p className="text-xs font-bold text-foreground">Looking For</p>
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {entry.lookingFor?.trim() || "No details submitted."}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Entry ID</span>
              <CopyableCode
                value={entry.id}
                truncate
                maxChars={22}
                label="Waitlist ID"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Email</span>
              <CopyableCode
                value={entry.email}
                mono={false}
                label="Applicant email"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Company</span>
              <span className="text-xs font-medium text-foreground">
                {entry.company || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Role</span>
              <span className="text-xs font-medium text-foreground capitalize">
                {entry.role?.replace(/_/g, " ") || "—"}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Submitted</span>
              <DateTimeCell
                value={entry.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>
          </div>
        </>
      )}
    </SlideOverDrawer>
  );
}
