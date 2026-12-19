"use client";

import Link from "next/link";
import {
  Building2,
  ExternalLink,
  Globe2,
  Handshake,
  Landmark,
  ShieldCheck,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { useOrganization } from "../hooks/use-organizations";
import {
  formatOrganizationCategory,
  getOrganizationOwnerName,
} from "../components/org-display";
import type { OrganizationRecord } from "../types/organizations.types";

export interface OrganizationQuickDrawerProps {
  summaryRecord: OrganizationRecord | null;
  inspectOrgId?: string | null;
  onClose: () => void;
  onEditStatus: (record: OrganizationRecord) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function OrganizationQuickDrawer({
  summaryRecord,
  inspectOrgId,
  onClose,
  onEditStatus,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: OrganizationQuickDrawerProps) {
  const { openOrganizationProfile } = useEntityProfile();
  const lookupId = summaryRecord?.organization.id ?? inspectOrgId ?? "";
  const open = Boolean(lookupId);

  const { data: fetchedOrg, isFetching } = useOrganization(lookupId);
  const org = fetchedOrg ?? summaryRecord?.organization ?? null;
  const owner = summaryRecord?.owner ?? null;

  const category = formatOrganizationCategory(org?.companyType);
  const active = Boolean(org?.isActive);
  const verified = Boolean(org?.isVerified);

  const resolvedRecord: OrganizationRecord | null = org
    ? {
        organization: org,
        owner: owner ?? {
          id: "",
          firstName: "",
          lastName: "",
          email: org.email ?? "",
        },
      }
    : null;

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={org?.name ?? "Organization Details"}
      subtitle={org?.legalEntityName || org?.email}
      badge={
        org ? (
          <StatusBadge tone={active ? "success" : "danger"} dot>
            {active ? "Active" : "Suspended"}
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
            {resolvedRecord && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
                onClick={() => onEditStatus(resolvedRecord)}
              >
                Update Status
              </Button>
            )}
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {!org && isFetching ? (
        <div className="space-y-5 animate-pulse">
          <div className="h-20 rounded-2xl bg-secondary" />
          <div className="h-32 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !org ? (
        <p className="text-xs text-muted-foreground">
          Unable to locate details for this organization.
        </p>
      ) : (
        <>
          {/* ─── Header Summary & 360° Modal Shortcut ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge tone={category.tone}>{category.label}</StatusBadge>
                <StatusBadge tone={verified ? "success" : "warning"}>
                  {verified ? "KYC Verified" : "Unverified KYC"}
                </StatusBadge>
              </div>
              {org.website && (
                <a
                  href={
                    org.website.startsWith("http")
                      ? org.website
                      : `https://${org.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
                >
                  Visit Website
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            {org.description && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {org.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={
                  <Building2 className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
                }
                onClick={() => openOrganizationProfile(org.id)}
              >
                Open Full 360° Profile
              </Button>
              <Link
                href="/kyc/organizations"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-muted-foreground" />
                Org KYC Vault
              </Link>
            </div>
          </div>

          {/* ─── Regulatory Licensing & Commercial Profile ─── */}
          {(org.regulatoryInfo ||
            org.productsServices ||
            (org.operatingRegions && org.operatingRegions.length > 0)) && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-3.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Landmark className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
                Regulatory & Commercial Profile
              </p>

              {org.regulatoryInfo &&
                (org.regulatoryInfo.regulator ||
                  org.regulatoryInfo.licenseNumber ||
                  (org.regulatoryInfo.jurisdictions &&
                    org.regulatoryInfo.jurisdictions.length > 0)) && (
                  <div className="rounded-xl border border-border bg-secondary/20 p-3 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-foreground">
                        {org.regulatoryInfo.regulator || "Regulator"}
                      </span>
                      {org.regulatoryInfo.licenseNumber && (
                        <CopyableCode
                          value={org.regulatoryInfo.licenseNumber}
                          label="License Number"
                        />
                      )}
                    </div>
                    {org.regulatoryInfo.jurisdictions &&
                      org.regulatoryInfo.jurisdictions.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {org.regulatoryInfo.jurisdictions.map((j) => (
                            <span
                              key={j}
                              className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-background border border-border text-muted-foreground"
                            >
                              {j}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>
                )}

              {org.operatingRegions && org.operatingRegions.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-foreground flex items-center gap-1">
                    <Globe2 className="w-3 h-3 text-muted-foreground" />
                    Operating Regions
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {org.operatingRegions.map((region) => (
                      <span
                        key={region}
                        className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-foreground border border-border"
                      >
                        {region}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {org.productsServices &&
                ((org.productsServices.primary &&
                  org.productsServices.primary.length > 0) ||
                  (org.productsServices.platforms &&
                    org.productsServices.platforms.length > 0)) && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-foreground">
                      Products & Platforms
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(org.productsServices.primary ?? []).map((item) => (
                        <span
                          key={`primary-${item}`}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary/70 text-foreground border border-border"
                        >
                          {item}
                        </span>
                      ))}
                      {(org.productsServices.platforms ?? []).map((plat) => (
                        <span
                          key={`plat-${plat}`}
                          className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-500/10 text-[#0364FF] dark:text-[#6FA6FF] border border-blue-500/20"
                        >
                          {plat}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          )}

          {/* ─── Partnership & BYOP Context ─── */}
          {(org.existingPartnershipsContext || org.byoPartnersContext) && (
            <div className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
              <p className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Handshake className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
                Partnership Onboarding Context
              </p>

              {org.existingPartnershipsContext && (
                <div className="text-xs text-muted-foreground space-y-1">
                  {typeof org.existingPartnershipsContext.currentPartners ===
                    "number" && (
                    <p>
                      Reported active partners:{" "}
                      <span className="font-semibold text-foreground">
                        {org.existingPartnershipsContext.currentPartners}
                      </span>
                    </p>
                  )}
                  {org.existingPartnershipsContext.notes && (
                    <p className="leading-relaxed">
                      {org.existingPartnershipsContext.notes}
                    </p>
                  )}
                </div>
              )}

              {org.byoPartnersContext && (
                <div className="text-xs text-muted-foreground space-y-1 pt-1 border-t border-border/60">
                  <p>
                    BYOP program intent:{" "}
                    <span className="font-semibold text-foreground">
                      {org.byoPartnersContext.hasBYOPartners ? "Yes" : "No"}
                    </span>
                  </p>
                  {org.byoPartnersContext.notes && (
                    <p className="leading-relaxed">
                      {org.byoPartnersContext.notes}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ─── Signatory Owner ─── */}
          {owner && (owner.email || owner.firstName || owner.lastName) && (
            <div className="rounded-2xl border border-border bg-card p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
                  <Users className="w-3 h-3" />
                  Primary Signatory Owner
                </p>
                <p className="text-xs font-bold text-foreground truncate mt-0.5">
                  {getOrganizationOwnerName(owner)}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {owner.email || "—"}
                </p>
              </div>
              {owner.id && (
                <Link
                  href={`/clients?inspect=${encodeURIComponent(owner.id)}`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-border bg-background hover:bg-secondary text-xs font-semibold text-foreground shrink-0 transition-colors"
                >
                  View Client
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>
          )}

          {/* ─── Identifiers & Lifecycle Timestamps ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Organization ID
              </span>
              <CopyableCode
                value={org.id}
                truncate
                maxChars={22}
                label="Organization ID"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Corporate Email
              </span>
              <CopyableCode
                value={org.email || "—"}
                mono={false}
                label="Organization email"
              />
            </div>

            {org.country && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">Country</span>
                <span className="text-xs font-medium text-foreground">
                  {org.country}
                </span>
              </div>
            )}

            {org.planId && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">Plan ID</span>
                <CopyableCode
                  value={org.planId}
                  truncate
                  maxChars={18}
                  label="Plan ID"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Created</span>
              <DateTimeCell
                value={org.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            {org.updatedAt && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Last Updated
                </span>
                <DateTimeCell
                  value={org.updatedAt}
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
