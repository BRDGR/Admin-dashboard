"use client";

import { ShieldCheck } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useStaffMember } from "../hooks/use-staff";
import { formatStaffRole, getStaffFullName } from "../tables/StaffTable";
import type { StaffMember } from "../types/staff.types";

const ROLE_SCOPE_DESCRIPTIONS: Record<string, string> = {
  super_admin:
    "Full governance keyholder access: staff provisioning, maker-checker change approvals, database seed history, and all platform operations.",
  ops_admin:
    "Operational command access: campaign reviews, matchmaking, partner vetting, daily task verification, BYOP management, and KYC reviews.",
  admin:
    "Standard administrative review access across platform directories, compliance queues, and operational workspaces.",
};

export interface StaffDetailDrawerProps {
  summaryMember: StaffMember | null;
  inspectStaffId?: string | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function StaffDetailDrawer({
  summaryMember,
  inspectStaffId,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: StaffDetailDrawerProps) {
  const lookupId =
    summaryMember?.staffRecordId ?? summaryMember?.id ?? inspectStaffId ?? "";
  const open = Boolean(lookupId);

  const { data: fetchedMember, isFetching } = useStaffMember(lookupId);
  const member = fetchedMember ?? summaryMember;

  const fullName = member ? getStaffFullName(member) : "Staff Details";
  const roleInfo = member
    ? formatStaffRole(member)
    : { label: "Staff", tone: "neutral" as const };
  const rawRoleKey = (
    member?.staffRole ??
    member?.role ??
    "admin"
  ).toLowerCase();

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={fullName}
      subtitle={member?.email}
      badge={
        member ? (
          <StatusBadge tone={member.isActive ? "success" : "danger"} dot>
            {member.isActive ? "Active" : "Inactive"}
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
      {!member && isFetching ? (
        <div className="space-y-5 animate-pulse">
          <div className="h-16 rounded-2xl bg-secondary" />
          <div className="h-24 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !member ? (
        <p className="text-xs text-muted-foreground">
          Unable to locate details for this staff record.
        </p>
      ) : (
        <>
          {/* ─── Identity Card ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4">
            <EntityIdentityCell
              name={fullName}
              subtitle={member.email}
              avatarUrl={member.avatarUrl ?? member.imageUrl}
            />
          </div>

          {/* ─── Governance Scope Card ─── */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <ShieldCheck className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
                Governance Privilege Scope
              </span>
              <StatusBadge tone={roleInfo.tone}>{roleInfo.label}</StatusBadge>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {ROLE_SCOPE_DESCRIPTIONS[rawRoleKey] ??
                ROLE_SCOPE_DESCRIPTIONS.admin}
            </p>
          </div>

          {/* ─── Identifiers & Lifecycle Timestamps ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">User ID</span>
              <CopyableCode
                value={member.id}
                truncate
                maxChars={20}
                label="User ID"
              />
            </div>

            {member.staffRecordId && member.staffRecordId !== member.id && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Staff Record ID
                </span>
                <CopyableCode
                  value={member.staffRecordId}
                  truncate
                  maxChars={20}
                  label="Staff Record ID"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Email</span>
              <CopyableCode
                value={member.email}
                mono={false}
                label="Staff email"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Email Verified
              </span>
              <DateTimeCell
                value={member.emailVerifiedAt}
                includeTime
                fallback="Not verified yet"
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Last Sign-In
              </span>
              <DateTimeCell
                value={member.lastLoginAt}
                includeTime
                fallback="Never signed in"
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Account Provisioned
              </span>
              <DateTimeCell
                value={member.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            {member.updatedAt && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Last Updated
                </span>
                <DateTimeCell
                  value={member.updatedAt}
                  includeTime
                  className="text-xs font-medium"
                />
              </div>
            )}
          </div>
        </>
      )}
    </SlideOverDrawer>
  );
}
