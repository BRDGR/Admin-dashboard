"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import {
  formatUserRole,
  getUserFullName,
  isDeletableUser,
} from "../components/user-display";
import type { AdminUser } from "../types/users.types";

export interface UserQuickDrawerProps {
  user: AdminUser | null;
  onClose: () => void;
  onDeleteRequest: (user: AdminUser) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function UserQuickDrawer({
  user,
  onClose,
  onDeleteRequest,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: UserQuickDrawerProps) {
  const { openPartnerProfile } = useEntityProfile();
  const open = Boolean(user);

  const fullName = user ? getUserFullName(user) : "User Details";
  const roleInfo = user
    ? formatUserRole(user.role)
    : { label: "User", tone: "neutral" as const, bucket: "client" as const };
  const canDelete = user ? isDeletableUser(user) : false;

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={fullName}
      subtitle={user?.email}
      badge={
        user ? (
          <StatusBadge tone={user.isActive ? "success" : "danger"} dot>
            {user.isActive ? "Active" : "Inactive"}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          <div>
            {user && canDelete && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => onDeleteRequest(user)}
              >
                Delete Account
              </Button>
            )}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {user && (
        <>
          {/* ─── Identity Summary Card ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
            <EntityIdentityCell
              name={fullName}
              subtitle={user.email || "—"}
              avatarUrl={user.avatarUrl ?? user.imageUrl}
            />
            <StatusBadge tone={roleInfo.tone}>{roleInfo.label}</StatusBadge>
          </div>

          {/* ─── Role-Routed Console Actions ─── */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground">
                Role Console & Profile Actions
              </span>
              <StatusBadge tone={user.emailVerifiedAt ? "success" : "warning"}>
                {user.emailVerifiedAt ? "Email Verified" : "Unverified"}
              </StatusBadge>
            </div>

            {roleInfo.bucket === "partner" && (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Inspect this partner&apos;s KYC standing, social channels,
                  portfolio items, and active campaigns in the 360° profile.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    leftIcon={<UserCheck className="w-3.5 h-3.5" />}
                    onClick={() => openPartnerProfile(user.id)}
                  >
                    Open Partner 360° Profile
                  </Button>
                  <Link
                    href="/partners"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
                  >
                    Partners Directory
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {roleInfo.bucket === "client" && (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Manage client brand ownership, organization membership, and
                  campaign activity from the Clients or Organizations console.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/clients?inspect=${encodeURIComponent(user.id)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Open in Clients Console
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href="/organizations"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    Organizations
                  </Link>
                </div>
              </div>
            )}

            {roleInfo.bucket === "staff" && (
              <div className="space-y-2.5">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Internal staff and administrative credentials are protected
                  from direct deletion here and governed via the Admin Staff
                  Directory.
                </p>
                <Link
                  href={`/staff?inspect=${encodeURIComponent(user.id)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Inspect in Staff Console
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* ─── Identifiers & Lifecycle Timestamps ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">User ID</span>
              <CopyableCode
                value={user.id}
                truncate
                maxChars={22}
                label="User ID"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Email</span>
              <CopyableCode
                value={user.email || "—"}
                mono={false}
                label="User email"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Role Key</span>
              <code className="text-xs font-mono px-2 py-0.5 rounded-md bg-secondary text-foreground">
                {user.role}
              </code>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Email Verified
              </span>
              <DateTimeCell
                value={user.emailVerifiedAt}
                includeTime
                fallback="Not verified yet"
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Last Sign-In</span>
              <DateTimeCell
                value={user.lastLoginAt}
                includeTime
                fallback="Never signed in"
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Registered</span>
              <DateTimeCell
                value={user.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            {user.updatedAt && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Last Updated
                </span>
                <DateTimeCell
                  value={user.updatedAt}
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
