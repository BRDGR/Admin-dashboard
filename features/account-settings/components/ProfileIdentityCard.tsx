"use client";

import { CheckCircle2 } from "lucide-react";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { Tooltip } from "@ui/Tooltip";
import { AvatarUploadForm } from "../forms/AvatarUploadForm";
import { useAdminProfile } from "../hooks/use-admin-profile";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { safeFormatDate } from "@/lib/utils";

function formatRoleLabel(role?: string): string {
  if (!role) return "Administrator";
  const normalized = role.toLowerCase();
  if (normalized === "super_admin") return "Super Administrator";
  if (normalized === "ops_admin") return "Operations Administrator";
  if (normalized === "admin") return "Administrator";
  return role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function deriveInitials(
  firstName?: string,
  lastName?: string,
  email?: string
): string {
  const f = (firstName ?? "").trim().charAt(0);
  const l = (lastName ?? "").trim().charAt(0);
  if (f || l) return `${f}${l}`.toUpperCase();
  return (email ?? "A").trim().charAt(0).toUpperCase();
}

export function ProfileIdentityCard() {
  const { admin: sessionAdmin } = useAdminAuth();
  const { data: liveProfile, isLoading } = useAdminProfile();

  const profile = liveProfile ?? sessionAdmin;

  if (isLoading && !profile) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 space-y-6 animate-pulse">
        <div className="flex items-center gap-4 pb-6 border-b border-border/80">
          <div className="w-16 h-16 rounded-2xl bg-secondary" />
          <div className="space-y-2">
            <div className="h-4 w-28 rounded bg-secondary" />
            <div className="h-3 w-48 rounded bg-secondary" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="h-3 w-20 rounded bg-secondary" />
              <div className="h-4 w-36 rounded bg-secondary" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const fullName = profile
    ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim() ||
      profile.email
    : "Administrator";
  const initials = deriveInitials(
    profile?.firstName,
    profile?.lastName,
    profile?.email
  );
  const avatarUrl = profile?.avatarUrl ?? profile?.imageUrl ?? null;
  const roleLabel = formatRoleLabel(profile?.staffRole ?? profile?.role);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
      <AvatarUploadForm
        avatarUrl={avatarUrl}
        fullName={fullName}
        initials={initials}
      />

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
        <div className="space-y-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Full Name
          </dt>
          <dd className="text-sm font-semibold text-foreground">{fullName}</dd>
        </div>

        <div className="space-y-1 min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Email Address
          </dt>
          <dd className="flex items-center gap-2 min-w-0">
            <CopyableCode
              value={profile?.email ?? ""}
              mono={false}
              label="Email address"
            />
            {profile?.emailVerifiedAt && (
              <Tooltip
                content={`Verified on ${safeFormatDate(
                  profile.emailVerifiedAt,
                  "MMM d, yyyy · HH:mm"
                )}`}
                side="top"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              </Tooltip>
            )}
          </dd>
        </div>

        <div className="space-y-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Governance Role
          </dt>
          <dd className="text-sm font-medium text-foreground">{roleLabel}</dd>
        </div>

        <div className="space-y-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Staff Identifier
          </dt>
          <dd>
            <CopyableCode
              value={profile?.id ?? ""}
              truncate
              maxChars={18}
              label="Staff ID"
            />
          </dd>
        </div>

        <div className="space-y-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Account Provisioned
          </dt>
          <dd className="text-sm">
            <DateTimeCell value={profile?.createdAt} />
          </dd>
        </div>

        <div className="space-y-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Last Sign-In
          </dt>
          <dd className="text-sm">
            <DateTimeCell
              value={profile?.lastLoginAt}
              includeTime
              fallback="Current session"
            />
          </dd>
        </div>
      </dl>

      <p className="text-[11px] text-muted-foreground pt-3 border-t border-border/70">
        Staff name, email, and governance role are managed centrally by Super
        Administrators.
      </p>
    </div>
  );
}
