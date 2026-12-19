"use client";

import { ArrowUpRight, Users } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { useAdminInviteCode } from "../hooks/use-invite-codes";
import { resolveInviteCodeState } from "../tables/InviteCodesTable";
import type { AdminInviteCodeRecord } from "../types/invite-codes.types";

export interface InviteCodeDrawerProps {
  summaryCode: AdminInviteCodeRecord | null;
  referenceNowMs: number;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function InviteCodeDrawer({
  summaryCode,
  referenceNowMs,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: InviteCodeDrawerProps) {
  const { openOrganizationProfile, openPartnerProfile } = useEntityProfile();
  const lookupId = summaryCode?.id ?? "";
  const { data: fullCode, isFetching } = useAdminInviteCode(lookupId);

  const codeRecord: AdminInviteCodeRecord | null = fullCode
    ? {
        ...summaryCode,
        ...fullCode,
        organization: fullCode.organization ?? summaryCode?.organization,
      }
    : summaryCode;

  const stateInfo = codeRecord
    ? resolveInviteCodeState(codeRecord, referenceNowMs)
    : { label: "Active", tone: "success" as const, state: "active" as const };

  const usages = codeRecord?.usages ?? [];
  const hasCap =
    codeRecord !== null &&
    codeRecord.maxUses !== null &&
    codeRecord.maxUses > 0;
  const pct =
    hasCap && codeRecord
      ? Math.min(
          100,
          Math.round((codeRecord.usedCount / (codeRecord.maxUses ?? 1)) * 100)
        )
      : 0;

  return (
    <SlideOverDrawer
      open={Boolean(summaryCode)}
      onClose={onClose}
      width="lg"
      title={codeRecord ? `Code · ${codeRecord.code}` : "Invite Code Details"}
      subtitle={codeRecord?.organization?.name}
      badge={
        codeRecord ? (
          <StatusBadge tone={stateInfo.tone} dot>
            {stateInfo.label}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      }
    >
      {!codeRecord && isFetching ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-24 rounded-2xl bg-secondary" />
          <div className="h-40 rounded-2xl bg-secondary" />
          <div className="h-32 rounded-2xl bg-secondary" />
        </div>
      ) : !codeRecord ? null : (
        <>
          {/* ─── Code & Utilization Summary Card ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Shareable Invite Code
                </p>
                <CopyableCode
                  value={codeRecord.code}
                  label="Invite code"
                  className="text-sm px-3 py-1"
                />
              </div>

              <div className="text-right space-y-0.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Redemptions
                </p>
                <p className="text-lg font-bold text-foreground tabular-nums">
                  {codeRecord.usedCount}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    / {hasCap ? codeRecord.maxUses : "Unlimited"}
                  </span>
                </p>
              </div>
            </div>

            {hasCap && (
              <div className="space-y-1">
                <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className="h-full rounded-full bg-[#0364FF]"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground text-right tabular-nums">
                  {pct}% capacity utilized
                </p>
              </div>
            )}
          </div>

          {/* ─── Organization & Lifecycle Metadata ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Client Organization
              </span>
              <button
                type="button"
                onClick={() => openOrganizationProfile(codeRecord.orgId)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline cursor-pointer"
              >
                {codeRecord.organization?.name || "View Entity Profile"}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Invite Code ID
              </span>
              <CopyableCode
                value={codeRecord.id}
                truncate
                maxChars={18}
                label="Invite Code ID"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Organization ID
              </span>
              <CopyableCode
                value={codeRecord.orgId}
                truncate
                maxChars={18}
                label="Organization ID"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Created At</span>
              <DateTimeCell
                value={codeRecord.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">Expires At</span>
              <DateTimeCell
                value={codeRecord.expiresAt}
                includeTime
                fallback="No expiration"
                className="text-xs font-medium"
              />
            </div>
          </div>

          {/* ─── Redemption History (`usages[]`) ─── */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Users className="w-3.5 h-3.5" />
              Redemption History ({usages.length})
            </h3>

            {isFetching && usages.length === 0 ? (
              <div className="h-24 rounded-2xl bg-secondary animate-pulse" />
            ) : usages.length === 0 ? (
              <div className="rounded-xl border border-border bg-secondary/20 px-4 py-6 text-center text-xs text-muted-foreground">
                {codeRecord.usedCount > 0
                  ? `${codeRecord.usedCount} redemption(s) recorded on this code.`
                  : "No partners have redeemed this invite code yet."}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
                {usages.map((usage, idx) => {
                  const displayName =
                    usage.partnerName || usage.partnerEmail || `Partner #${idx + 1}`;
                  return (
                    <div
                      key={usage.id ?? `${usage.userId ?? idx}`}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <EntityIdentityCell
                        size="sm"
                        name={displayName}
                        subtitle={usage.partnerEmail}
                      />

                      <div className="flex items-center gap-3 shrink-0">
                        <DateTimeCell
                          value={usage.joinedAt || usage.createdAt}
                          includeTime
                          className="text-[11px] text-muted-foreground"
                        />
                        {usage.userId && (
                          <button
                            type="button"
                            onClick={() => openPartnerProfile(usage.userId!)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline cursor-pointer"
                          >
                            Partner Profile
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </SlideOverDrawer>
  );
}
