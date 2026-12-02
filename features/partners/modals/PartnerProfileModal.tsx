"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  MapPin,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { CurrencyCell } from "@ui/CurrencyCell";
import { DateTimeCell } from "@ui/DateTimeCell";
import { FileAssetCard } from "@ui/FileAssetCard";
import { ProfileModalShell, type ProfileModalTab } from "@ui/ProfileModalShell";
import { StatusBadge } from "@ui/StatusBadge";
import { usePartnerCampaignPerformance } from "@features/campaigns/hooks/use-campaign-performance";
import { usePartner } from "../hooks/use-partners";
import {
  usePartnerEligibility,
  useVetPartner,
} from "../hooks/use-partner-vetting";

type PartnerModalTab = "profile" | "eligibility" | "performance";

export interface PartnerProfileModalProps {
  partnerUserId: string | null;
  hasBack?: boolean;
  onBack?: () => void;
  onClose: () => void;
}

export function PartnerProfileModal({
  partnerUserId,
  hasBack = false,
  onBack,
  onClose,
}: PartnerProfileModalProps) {
  const [activeTab, setActiveTab] = useState<PartnerModalTab>("profile");
  const safeUserId = partnerUserId ?? "";

  const { data: record, isLoading } = usePartner(safeUserId);
  const profile = record?.partnerProfile ?? null;
  const user = record?.user ?? null;

  const { data: eligibility, isLoading: isLoadingEligibility } =
    usePartnerEligibility(safeUserId, profile?.id);
  const { data: partnerPerfData, isLoading: isLoadingPerformance } =
    usePartnerCampaignPerformance(safeUserId);
  const vetMutation = useVetPartner();

  const perfSummary = partnerPerfData?.performance;
  const perfCampaigns = partnerPerfData?.campaigns ?? [];

  const fullName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email
    : "Partner Profile";
  const avatarSrc =
    profile?.avatarUrl ??
    profile?.imageUrl ??
    user?.avatarUrl ??
    user?.imageUrl ??
    null;
  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");

  const checks = eligibility?.checks ?? [];
  const passedChecks = checks.filter((c) => c.passed).length;

  const tabs: ProfileModalTab<PartnerModalTab>[] = [
    { id: "profile", label: "Profile, Reach & Portfolio" },
    {
      id: "eligibility",
      label: "Campaign Readiness Gate",
      count: checks.length > 0 ? passedChecks : undefined,
    },
    {
      id: "performance",
      label: "Campaign Telemetry",
      count: perfCampaigns.length > 0 ? perfCampaigns.length : undefined,
    },
  ];

  const handleToggleVet = () => {
    if (!user) return;
    vetMutation.mutate({
      partnerUserId: user.id,
      partnerProfileId: profile?.id,
      isVetted: !profile?.isVetted,
    });
  };

  return (
    <ProfileModalShell
      open={Boolean(partnerUserId)}
      onClose={onClose}
      onBack={hasBack ? onBack : undefined}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      header={
        isLoading && !user ? (
          <div className="flex items-center gap-4 animate-pulse">
            <div className="w-12 h-12 rounded-2xl bg-secondary" />
            <div className="space-y-2">
              <div className="h-5 w-44 rounded bg-secondary" />
              <div className="h-3.5 w-32 rounded bg-secondary" />
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl border border-border bg-[#0364FF]/10 text-[#0364FF] dark:text-[#6FA6FF] text-sm font-bold flex items-center justify-center overflow-hidden shrink-0">
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarSrc}
                  alt={fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials || "P"}</span>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold text-foreground tracking-tight truncate">
                  {fullName}
                </h2>
                {profile && (
                  <StatusBadge
                    tone={profile.isVetted ? "success" : "warning"}
                    dot
                  >
                    {profile.isVetted ? "Vetted" : "Pending Vetting"}
                  </StatusBadge>
                )}
                {user && (
                  <StatusBadge
                    tone={user.isActive ? "brand" : "danger"}
                    dot
                  >
                    {user.isActive ? "Active" : "Inactive"}
                  </StatusBadge>
                )}
                {profile?.ecosystemId ? (
                  <StatusBadge tone="purple">BYOP Partner</StatusBadge>
                ) : (
                  <StatusBadge tone="brand">BRDGR Network</StatusBadge>
                )}
              </div>

              <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
                {user?.email && <span>{user.email}</span>}
                {profile?.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {profile.location}
                  </span>
                )}
                {profile?.yearsExperience !== undefined && (
                  <span>· {profile.yearsExperience} yrs experience</span>
                )}
                {profile?.capacity && (
                  <span className="capitalize">
                    · {profile.capacity.replace("_", "-")}
                  </span>
                )}
              </div>
            </div>
          </div>
        )
      }
      footer={
        user ? (
          <>
            <Button
              type="button"
              variant={profile?.isVetted ? "outline" : "primary"}
              size="sm"
              isLoading={vetMutation.isPending}
              leftIcon={
                profile?.isVetted ? (
                  <XCircle className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )
              }
              onClick={handleToggleVet}
            >
              {profile?.isVetted ? "Revoke Vetting" : "Approve Vetting"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Close
            </Button>
          </>
        ) : (
          <div className="ml-auto">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Close
            </Button>
          </div>
        )
      }
    >
      {isLoading && !user ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-28 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !user ? (
        <p className="text-xs text-muted-foreground">
          Partner profile record could not be loaded.
        </p>
      ) : activeTab === "profile" ? (
        <div className="space-y-5">
          {/* ─── Bio & Partnership Experience ─── */}
          {(profile?.bio || profile?.partnershipExperience) && (
            <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-3">
              {profile.bio && (
                <div className="space-y-1">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Partner Bio
                  </h3>
                  <p className="text-xs text-foreground leading-relaxed">
                    {profile.bio}
                  </p>
                </div>
              )}
              {profile.partnershipExperience && (
                <div className="space-y-1 pt-2 border-t border-border/70">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Partnership Experience
                  </h3>
                  <p className="text-xs text-foreground leading-relaxed">
                    {profile.partnershipExperience}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ─── Specializations & Identifiers Grid ─── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Industries, Markets & Languages
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(profile?.industries ?? []).map((ind) => (
                  <StatusBadge key={`ind-${ind}`} tone="brand">
                    {ind}
                  </StatusBadge>
                ))}
                {(profile?.niches ?? []).map((niche) => (
                  <StatusBadge key={`niche-${niche}`} tone="purple">
                    {niche}
                  </StatusBadge>
                ))}
                {(profile?.marketsServed ?? []).map((mkt) => (
                  <StatusBadge key={`mkt-${mkt}`} tone="neutral">
                    {mkt}
                  </StatusBadge>
                ))}
                {(profile?.languages ?? []).map((lang) => (
                  <StatusBadge key={`lang-${lang}`} tone="success">
                    {lang}
                  </StatusBadge>
                ))}
                {(profile?.industries?.length ?? 0) === 0 &&
                  (profile?.marketsServed?.length ?? 0) === 0 &&
                  (profile?.languages?.length ?? 0) === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No specialization tags specified yet.
                    </p>
                  )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card divide-y divide-border/70 text-xs">
              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Partner User ID</span>
                <CopyableCode
                  value={user.id}
                  truncate
                  maxChars={18}
                  label="Partner User ID"
                />
              </div>

              {profile?.ecosystemId && (
                <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Ecosystem ID</span>
                  <CopyableCode
                    value={profile.ecosystemId}
                    label="Ecosystem ID"
                  />
                </div>
              )}

              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Contact Email</span>
                <CopyableCode
                  value={profile?.contactEmail || user.email}
                  mono={false}
                  label="Partner email"
                />
              </div>

              {profile?.contactPhone && (
                <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Phone</span>
                  <CopyableCode
                    value={profile.contactPhone}
                    mono={false}
                    label="Phone number"
                  />
                </div>
              )}

              <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Onboarded</span>
                <DateTimeCell
                  value={user.createdAt}
                  includeTime
                  className="font-medium"
                />
              </div>
            </div>
          </div>

          {/* ─── Connected Social Channels ─── */}
          {profile?.socialAccounts && profile.socialAccounts.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Connected Social Channels ({profile.socialAccounts.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {profile.socialAccounts.map((acc, idx) => (
                  <div
                    key={`${acc.platform}-${idx}`}
                    className="rounded-xl border border-border bg-card px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground truncate">
                        {acc.platform} · {acc.handle}
                      </p>
                      {acc.followers !== undefined && (
                        <p className="text-[11px] text-muted-foreground tabular-nums">
                          {acc.followers.toLocaleString()} followers
                        </p>
                      )}
                    </div>
                    {acc.url && (
                      <a
                        href={acc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0364FF] dark:text-[#6FA6FF] hover:underline font-semibold shrink-0"
                      >
                        Open
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ─── Portfolio Assets ─── */}
          {profile?.portfolio && profile.portfolio.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Portfolio & Past Work ({profile.portfolio.length})
              </h3>
              <div className="space-y-2">
                {profile.portfolio.map((item, idx) => (
                  <FileAssetCard
                    key={`${item.url}-${idx}`}
                    title={item.title || "Portfolio Link"}
                    fileName={item.description}
                    url={item.url}
                    kind="link"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : activeTab === "eligibility" ? (
        <div className="space-y-4">
          {isLoadingEligibility ? (
            <div className="h-36 rounded-2xl bg-secondary animate-pulse" />
          ) : !eligibility ? (
            <div className="rounded-xl border border-border bg-secondary/20 px-4 py-8 text-center text-xs text-muted-foreground">
              Eligibility telemetry is currently unavailable for this partner.
            </div>
          ) : (
            <>
              <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-foreground">
                    Campaign Assignment Readiness
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {eligibility.statusLabel}
                  </p>
                </div>
                <StatusBadge
                  tone={eligibility.isEligible ? "success" : "warning"}
                  dot
                >
                  {eligibility.isEligible ? "Eligible" : "Gate Incomplete"}
                </StatusBadge>
              </div>

              <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
                {checks.map((chk) => (
                  <div
                    key={chk.key}
                    className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="font-medium text-foreground">
                      {chk.label}
                    </span>
                    {chk.passed ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        Passed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                        <XCircle className="w-4 h-4" />
                        Pending
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {isLoadingPerformance ? (
            <div className="space-y-3 animate-pulse">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="h-16 rounded-xl bg-secondary" />
                <div className="h-16 rounded-xl bg-secondary" />
                <div className="h-16 rounded-xl bg-secondary" />
                <div className="h-16 rounded-xl bg-secondary" />
              </div>
              <div className="h-28 rounded-2xl bg-secondary" />
            </div>
          ) : !perfSummary && perfCampaigns.length === 0 ? (
            <div className="rounded-xl border border-border bg-secondary/20 px-4 py-8 text-center text-xs text-muted-foreground flex flex-col items-center gap-2">
              <BarChart3 className="w-5 h-5 opacity-50" />
              <span>
                No partner campaign performance telemetry has been recorded yet.
              </span>
            </div>
          ) : (
            <>
              {perfSummary && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-border bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">Clicks</p>
                    <p className="text-base font-bold text-foreground tabular-nums mt-0.5">
                      {(perfSummary.clicks ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">
                      Conversions
                    </p>
                    <p className="text-base font-bold text-foreground tabular-nums mt-0.5">
                      {(perfSummary.conversions ?? 0).toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">
                      Conversion Rate
                    </p>
                    <p className="text-base font-bold text-foreground tabular-nums mt-0.5">
                      {(perfSummary.conversionRate ?? 0).toFixed(2)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-card p-3">
                    <p className="text-[11px] text-muted-foreground">Revenue</p>
                    <div className="mt-0.5">
                      <CurrencyCell
                        amount={perfSummary.revenue ?? 0}
                        currency="USD"
                        className="text-base font-bold"
                      />
                    </div>
                  </div>
                </div>
              )}

              {perfCampaigns.length > 0 && (
                <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
                  {perfCampaigns.map((camp) => (
                    <Link
                      key={camp.id}
                      href={`/campaigns/${encodeURIComponent(camp.id)}`}
                      onClick={onClose}
                      className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-secondary/35 transition-colors text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">
                          {camp.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {camp.category || "Campaign"}
                        </p>
                      </div>
                      <StatusBadge tone="neutral">{camp.status}</StatusBadge>
                    </Link>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </ProfileModalShell>
  );
}
