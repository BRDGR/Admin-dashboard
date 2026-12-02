"use client";

import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  Globe2,
  MapPin,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { usePartnerEligibility } from "../hooks/use-partner-vetting";
import {
  formatPartnerCapacity,
  getPartnerAvatar,
  getPartnerChannel,
  getPartnerFullName,
  getPartnerUserId,
} from "../components/partner-display";
import type { PartnerRecord } from "../types/partners.types";

export interface PartnerQuickDrawerProps {
  partner: PartnerRecord | null;
  onClose: () => void;
  onVetRequest: (partner: PartnerRecord) => void;
  onDeleteRequest: (partner: PartnerRecord) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function PartnerQuickDrawer({
  partner,
  onClose,
  onVetRequest,
  onDeleteRequest,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: PartnerQuickDrawerProps) {
  const { openPartnerProfile } = useEntityProfile();
  const userId = partner ? getPartnerUserId(partner) : "";
  const profile = partner?.partnerProfile;
  const user = partner?.user;

  const { data: eligibility, isLoading: isLoadingEligibility } =
    usePartnerEligibility(userId, profile?.id);

  const fullName = partner ? getPartnerFullName(partner) : "Partner Details";
  const channel = partner ? getPartnerChannel(partner) : null;
  const vetted = Boolean(profile?.isVetted);

  return (
    <SlideOverDrawer
      open={Boolean(partner)}
      onClose={onClose}
      title={fullName}
      subtitle={user?.email || profile?.contactEmail}
      badge={
        partner ? (
          <StatusBadge tone={vetted ? "success" : "warning"} dot>
            {vetted ? "Vetted" : "Pending Vetting"}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-2">
            {partner && (
              <>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={() => onDeleteRequest(partner)}
                >
                  Delete
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                  onClick={() => onVetRequest(partner)}
                >
                  {vetted ? "Review Vetting" : "Vet Partner"}
                </Button>
              </>
            )}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {partner && profile && (
        <>
          {/* ─── Identity & 360° Profile Shortcut ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <EntityIdentityCell
                name={fullName}
                subtitle={user?.email || profile.contactEmail || "—"}
                avatarUrl={getPartnerAvatar(partner)}
              />
              {channel && (
                <StatusBadge tone={channel.tone}>{channel.label}</StatusBadge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {userId && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={<UserCheck className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />}
                  onClick={() => openPartnerProfile(userId)}
                >
                  Open Full 360° Profile
                </Button>
              )}
              <Link
                href="/kyc/partners"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
              >
                Partner KYC Vault
                <ExternalLink className="w-3 h-3 text-muted-foreground" />
              </Link>
            </div>
          </div>

          {/* ─── Campaign Readiness Gate (Live Eligibility) ─── */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <ShieldCheck className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
                Campaign Readiness Gate
              </span>
              {isLoadingEligibility ? (
                <span className="text-[11px] text-muted-foreground">
                  Checking…
                </span>
              ) : eligibility ? (
                <StatusBadge
                  tone={eligibility.isEligible ? "success" : "warning"}
                >
                  {eligibility.statusLabel}
                </StatusBadge>
              ) : (
                <StatusBadge tone="neutral">Unavailable</StatusBadge>
              )}
            </div>

            {isLoadingEligibility ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 rounded bg-secondary w-3/4" />
                <div className="h-4 rounded bg-secondary w-2/3" />
              </div>
            ) : eligibility && eligibility.checks.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {eligibility.checks.map((check) => (
                  <div
                    key={check.key}
                    className="flex items-center gap-2 rounded-xl border border-border/70 bg-secondary/20 px-2.5 py-2 text-xs"
                  >
                    {check.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    )}
                    <span
                      className={
                        check.passed
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                      }
                    >
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Eligibility gate details could not be retrieved for this record.
              </p>
            )}

            {eligibility && eligibility.reasons.length > 0 && (
              <ul className="space-y-1 text-[11px] text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5">
                {eligibility.reasons.map((reason, idx) => (
                  <li key={`${idx}-${reason}`}>• {reason}</li>
                ))}
              </ul>
            )}
          </div>

          {/* ─── Bio, Bandwidth & Focus Tags ─── */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3.5">
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {profile.location || "Location not specified"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                {formatPartnerCapacity(profile.capacity)} ·{" "}
                {profile.yearsExperience} yr
                {profile.yearsExperience === 1 ? "" : "s"} exp
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5" />
                {profile.socialAccounts?.length ?? 0} social ·{" "}
                {profile.portfolio.length} portfolio item
                {profile.portfolio.length === 1 ? "" : "s"}
              </span>
            </div>

            {profile.bio && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {profile.bio}
              </p>
            )}

            {profile.industries.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-foreground">
                  Industries
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.industries.map((ind) => (
                    <span
                      key={ind}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-foreground border border-border"
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.marketsServed.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-foreground">
                  Markets Served
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.marketsServed.map((market) => (
                    <span
                      key={market}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary/60 text-muted-foreground border border-border"
                    >
                      {market}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.languages.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold text-foreground">
                  Languages
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.languages.map((lang) => (
                    <span
                      key={lang}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary/60 text-muted-foreground border border-border"
                    >
                      {lang}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ─── Identifiers & Contact Record ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            {userId && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Partner User ID
                </span>
                <CopyableCode
                  value={userId}
                  truncate
                  maxChars={22}
                  label="Partner User ID"
                />
              </div>
            )}

            {profile.id && profile.id !== userId && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Profile ID
                </span>
                <CopyableCode
                  value={profile.id}
                  truncate
                  maxChars={22}
                  label="Partner Profile ID"
                />
              </div>
            )}

            {profile.ecosystemId && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  BYOP Ecosystem ID
                </span>
                <CopyableCode
                  value={profile.ecosystemId}
                  truncate
                  maxChars={22}
                  label="Ecosystem ID"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Contact Email
              </span>
              <CopyableCode
                value={profile.contactEmail || user?.email || "—"}
                mono={false}
                label="Contact email"
              />
            </div>

            {profile.contactPhone && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Contact Phone
                </span>
                <CopyableCode
                  value={profile.contactPhone}
                  mono={false}
                  label="Contact phone"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Joined</span>
              <DateTimeCell
                value={user?.createdAt || profile.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            {profile.updatedAt && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Profile Updated
                </span>
                <DateTimeCell
                  value={profile.updatedAt}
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
