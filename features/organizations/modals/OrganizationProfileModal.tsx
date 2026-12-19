"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Globe,
  Handshake,
  Mail,
  MapPin,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { FileAssetCard } from "@ui/FileAssetCard";
import {
  MediaLightboxModal,
  type MediaLightboxAsset,
} from "@ui/MediaLightboxModal";
import { ProfileModalShell, type ProfileModalTab } from "@ui/ProfileModalShell";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { useOrgKyc } from "@features/kyc/hooks/use-org-kyc";
import { useByopRelationships } from "@features/byop/hooks/use-byop-relationships";
import { useAdminInviteCodes } from "@features/byop/hooks/use-invite-codes";
import {
  useOrganization,
  useOrganizations,
  useUpdateOrganizationStatus,
} from "../hooks/use-organizations";

type OrgTab = "overview" | "kyc" | "ecosystem";

export interface OrganizationProfileModalProps {
  orgId: string | null;
  hasBack?: boolean;
  onBack?: () => void;
  onClose: () => void;
}

export function OrganizationProfileModal({
  orgId,
  hasBack = false,
  onBack,
  onClose,
}: OrganizationProfileModalProps) {
  const [activeTab, setActiveTab] = useState<OrgTab>("overview");
  const [previewAsset, setPreviewAsset] = useState<MediaLightboxAsset | null>(
    null
  );

  const { openPartnerProfile } = useEntityProfile();
  const safeId = orgId ?? "";

  const { data: org, isLoading } = useOrganization(safeId);
  const { data: orgList } = useOrganizations(1, 50);
  const { data: kycRecord, isLoading: isLoadingKyc } = useOrgKyc(safeId);
  const { data: byopData } = useByopRelationships({
    page: 1,
    limit: 10,
    clientOrgId: safeId,
  });
  const { data: invitesData } = useAdminInviteCodes({
    orgId: safeId,
    page: 1,
    limit: 10,
  });

  const statusMutation = useUpdateOrganizationStatus();

  const matchedRecord = useMemo(
    () =>
      orgList?.organizations.find((item) => item.organization.id === safeId) ??
      null,
    [orgList?.organizations, safeId]
  );

  const resolvedOrg = org ?? matchedRecord?.organization ?? null;
  const owner = matchedRecord?.owner ?? null;
  const ownerName = owner
    ? `${owner.firstName ?? ""} ${owner.lastName ?? ""}`.trim() || owner.email
    : "";

  const byopRecords = byopData?.records ?? [];
  const inviteCodes = invitesData?.inviteCodes ?? [];
  const kycDocs = kycRecord?.normalizedDocuments ?? [];

  const tabs: ProfileModalTab<OrgTab>[] = [
    { id: "overview", label: "Entity & Signatory Profile" },
    { id: "kyc", label: "Compliance & KYC", count: kycDocs.length },
    {
      id: "ecosystem",
      label: "BYOP & Invites",
      count: byopRecords.length + inviteCodes.length,
    },
  ];

  const handleToggleVerified = () => {
    if (!resolvedOrg) return;
    statusMutation.mutate({
      orgId: resolvedOrg.id,
      payload: { isVerified: !resolvedOrg.isVerified },
    });
  };

  const handleToggleActive = () => {
    if (!resolvedOrg) return;
    statusMutation.mutate({
      orgId: resolvedOrg.id,
      payload: { isActive: !resolvedOrg.isActive },
    });
  };

  return (
    <>
      <ProfileModalShell
        open={Boolean(orgId)}
        onClose={onClose}
        onBack={hasBack ? onBack : undefined}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        header={
          isLoading && !resolvedOrg ? (
            <div className="flex items-center gap-4 animate-pulse">
              <div className="w-12 h-12 rounded-2xl bg-secondary" />
              <div className="space-y-2">
                <div className="h-5 w-48 rounded bg-secondary" />
                <div className="h-3.5 w-32 rounded bg-secondary" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl border border-border bg-[#0364FF]/10 text-[#0364FF] dark:text-[#6FA6FF] flex items-center justify-center overflow-hidden shrink-0">
                  {resolvedOrg?.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolvedOrg.logoUrl}
                      alt={resolvedOrg.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Building2 className="w-5 h-5" />
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold text-foreground tracking-tight truncate">
                      {resolvedOrg?.name || "Organization Profile"}
                    </h2>
                    {resolvedOrg && (
                      <>
                        <StatusBadge
                          tone={resolvedOrg.isVerified ? "success" : "warning"}
                          dot
                        >
                          {resolvedOrg.isVerified ? "Verified" : "Unverified"}
                        </StatusBadge>
                        <StatusBadge
                          tone={resolvedOrg.isActive ? "brand" : "danger"}
                          dot
                        >
                          {resolvedOrg.isActive ? "Active" : "Suspended"}
                        </StatusBadge>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
                    {resolvedOrg?.legalEntityName && (
                      <span>{resolvedOrg.legalEntityName}</span>
                    )}
                    {resolvedOrg?.companyType && (
                      <span>· {resolvedOrg.companyType}</span>
                    )}
                    {resolvedOrg?.country && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {resolvedOrg.country}
                      </span>
                    )}
                    {resolvedOrg?.website && (
                      <a
                        href={
                          resolvedOrg.website.startsWith("http")
                            ? resolvedOrg.website
                            : `https://${resolvedOrg.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#0364FF] dark:text-[#6FA6FF] hover:underline font-medium"
                      >
                        <Globe className="w-3 h-3" />
                        Website
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )
        }
        footer={
          resolvedOrg ? (
            <>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={statusMutation.isPending}
                  leftIcon={
                    resolvedOrg.isVerified ? (
                      <XCircle className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    )
                  }
                  onClick={handleToggleVerified}
                >
                  {resolvedOrg.isVerified ? "Mark Unverified" : "Mark Verified"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={statusMutation.isPending}
                  onClick={handleToggleActive}
                >
                  {resolvedOrg.isActive ? "Suspend Entity" : "Activate Entity"}
                </Button>
              </div>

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
        {isLoading && !resolvedOrg ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-28 rounded-2xl bg-secondary" />
            <div className="h-44 rounded-2xl bg-secondary" />
          </div>
        ) : !resolvedOrg ? (
          <p className="text-xs text-muted-foreground">
            Organization record could not be loaded.
          </p>
        ) : activeTab === "overview" ? (
          <div className="space-y-5">
            {/* ─── Commercial Description ─── */}
            {resolvedOrg.description && (
              <div className="rounded-2xl border border-border bg-secondary/20 p-4 space-y-1.5">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Commercial Overview
                </h3>
                <p className="text-xs text-foreground leading-relaxed">
                  {resolvedOrg.description}
                </p>
              </div>
            )}

            {/* ─── Signatory Owner & Corporate Metadata Grid ─── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Signatory Client Card */}
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Primary Signatory / Client Owner
                </h3>

                {owner && (ownerName || owner.email) ? (
                  <div className="space-y-3">
                    <EntityIdentityCell
                      name={ownerName || "Client Owner"}
                      subtitle={owner.email}
                    />
                    <div className="pt-2 border-t border-border/70 space-y-2 text-xs">
                      {owner.email && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">Email</span>
                          <CopyableCode
                            value={owner.email}
                            mono={false}
                            label="Owner email"
                          />
                        </div>
                      )}
                      {owner.id && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-muted-foreground">
                            Owner User ID
                          </span>
                          <CopyableCode
                            value={owner.id}
                            truncate
                            maxChars={16}
                            label="Owner User ID"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-xs">
                    <p className="text-muted-foreground">
                      Corporate contact email:
                    </p>
                    {resolvedOrg.email ? (
                      <CopyableCode
                        value={resolvedOrg.email}
                        mono={false}
                        label="Corporate email"
                      />
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </div>
                )}
              </div>

              {/* Entity Identifiers & Dates */}
              <div className="rounded-2xl border border-border bg-card divide-y divide-border/70 text-xs">
                <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Organization ID</span>
                  <CopyableCode
                    value={resolvedOrg.id}
                    truncate
                    maxChars={18}
                    label="Organization ID"
                  />
                </div>

                {resolvedOrg.email && (
                  <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                      <Mail className="w-3.5 h-3.5" />
                      Corporate Email
                    </span>
                    <CopyableCode
                      value={resolvedOrg.email}
                      mono={false}
                      label="Corporate email"
                    />
                  </div>
                )}

                <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Lifecycle State</span>
                  <span className="font-semibold capitalize text-foreground">
                    {resolvedOrg.status || "active"}
                  </span>
                </div>

                <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Registered On</span>
                  <DateTimeCell
                    value={resolvedOrg.createdAt}
                    includeTime
                    className="font-medium"
                  />
                </div>

                <div className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Last Updated</span>
                  <DateTimeCell
                    value={resolvedOrg.updatedAt}
                    includeTime
                    className="font-medium"
                  />
                </div>
              </div>
            </div>

            {/* ─── Regulatory Licensing, Regions & Products ─── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />
                  Regulatory & Licensing
                </h3>

                {resolvedOrg.regulatoryInfo?.regulator ||
                resolvedOrg.regulatoryInfo?.licenseNumber ? (
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Regulator</span>
                      <span className="font-semibold text-foreground">
                        {resolvedOrg.regulatoryInfo.regulator || "—"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">
                        License Number
                      </span>
                      <span className="font-mono font-semibold text-foreground">
                        {resolvedOrg.regulatoryInfo.licenseNumber || "—"}
                      </span>
                    </div>
                    {resolvedOrg.regulatoryInfo.jurisdictions &&
                      resolvedOrg.regulatoryInfo.jurisdictions.length > 0 && (
                        <div className="pt-1 flex flex-wrap gap-1.5">
                          {resolvedOrg.regulatoryInfo.jurisdictions.map((j) => (
                            <StatusBadge key={j} tone="neutral">
                              {j}
                            </StatusBadge>
                          ))}
                        </div>
                      )}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    No regulatory license metadata specified on profile.
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Operating Regions & Platforms
                </h3>

                <div className="flex flex-wrap gap-1.5">
                  {(resolvedOrg.operatingRegions ?? []).map((reg) => (
                    <StatusBadge key={`reg-${reg}`} tone="brand">
                      {reg}
                    </StatusBadge>
                  ))}
                  {(resolvedOrg.productsServices?.primary ?? []).map((prod) => (
                    <StatusBadge key={`prod-${prod}`} tone="neutral">
                      {prod}
                    </StatusBadge>
                  ))}
                  {(resolvedOrg.productsServices?.platforms ?? []).map(
                    (plat) => (
                      <StatusBadge key={`plat-${plat}`} tone="purple">
                        {plat}
                      </StatusBadge>
                    )
                  )}
                  {(resolvedOrg.operatingRegions?.length ?? 0) === 0 &&
                    (resolvedOrg.productsServices?.primary?.length ?? 0) ===
                      0 &&
                    (resolvedOrg.productsServices?.platforms?.length ?? 0) ===
                      0 && (
                      <p className="text-xs text-muted-foreground">
                        No operating regions or platforms listed yet.
                      </p>
                    )}
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === "kyc" ? (
          <div className="space-y-4">
            {isLoadingKyc ? (
              <div className="h-32 rounded-2xl bg-secondary animate-pulse" />
            ) : !kycRecord ? (
              <div className="rounded-2xl border border-border bg-secondary/20 px-6 py-10 text-center text-xs text-muted-foreground">
                This organization has not submitted a KYC compliance dossier
                yet.
              </div>
            ) : (
              <>
                <div className="rounded-2xl border border-border bg-card divide-y divide-border/70 text-xs">
                  <div className="px-4 py-3 flex items-center justify-between">
                    <span className="text-muted-foreground">KYC Status</span>
                    <StatusBadge
                      tone={
                        kycRecord.status === "verified" ||
                        kycRecord.status === "approved"
                          ? "success"
                          : kycRecord.status === "pending"
                          ? "warning"
                          : "danger"
                      }
                      dot
                    >
                      {kycRecord.status}
                    </StatusBadge>
                  </div>
                  <div className="px-4 py-3 flex items-center justify-between">
                    <span className="text-muted-foreground">Provider</span>
                    <span className="font-semibold text-foreground">
                      {kycRecord.provider || "SumSub"}
                    </span>
                  </div>
                  {kycRecord.providerReferenceId && (
                    <div className="px-4 py-3 flex items-center justify-between">
                      <span className="text-muted-foreground">
                        Provider Reference
                      </span>
                      <CopyableCode
                        value={kycRecord.providerReferenceId}
                        truncate
                        maxChars={20}
                        label="Provider Reference"
                      />
                    </div>
                  )}
                  <div className="px-4 py-3 flex items-center justify-between">
                    <span className="text-muted-foreground">Submitted At</span>
                    <DateTimeCell
                      value={kycRecord.submittedAt || kycRecord.createdAt}
                      includeTime
                    />
                  </div>
                  {kycRecord.decisionNotes && (
                    <div className="px-4 py-3 space-y-1">
                      <span className="text-muted-foreground block">
                        Decision Notes
                      </span>
                      <p className="text-foreground font-medium">
                        {kycRecord.decisionNotes}
                      </p>
                    </div>
                  )}
                </div>

                {kycDocs.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Corporate Documents ({kycDocs.length})
                    </h4>
                    {kycDocs.map((doc) => (
                      <FileAssetCard
                        key={doc.id}
                        title={doc.documentType}
                        fileName={doc.fileName}
                        url={doc.url || undefined}
                        uploadedAt={doc.uploadedAt}
                        onPreview={
                          doc.url
                            ? () =>
                                setPreviewAsset({
                                  title: doc.documentType,
                                  fileName: doc.fileName,
                                  url: doc.url,
                                })
                            : undefined
                        }
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Linked BYOP Partners */}
            <div className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                <Handshake className="w-3.5 h-3.5" />
                Linked BYOP Partners ({byopRecords.length})
              </h3>

              {byopRecords.length === 0 ? (
                <div className="rounded-xl border border-border bg-secondary/20 px-4 py-5 text-center text-xs text-muted-foreground">
                  No BYOP partners linked to this organization yet.
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
                  {byopRecords.map((rel) => {
                    const pName =
                      `${rel.partner?.firstName ?? ""} ${rel.partner?.lastName ?? ""}`.trim() ||
                      rel.partner?.email ||
                      "Partner";
                    const pId = rel.partner?.id ?? rel.partnerId ?? "";

                    return (
                      <div
                        key={rel.relationshipId}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <EntityIdentityCell
                          size="sm"
                          name={pName}
                          subtitle={rel.partner?.email}
                          avatarUrl={
                            rel.partner?.avatarUrl ?? rel.partner?.imageUrl
                          }
                        />

                        {pId && (
                          <button
                            type="button"
                            onClick={() => openPartnerProfile(pId)}
                            className="text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline cursor-pointer shrink-0"
                          >
                            View Partner →
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Organization Invite Codes */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Issued Invite Codes ({inviteCodes.length})
              </h3>

              {inviteCodes.length === 0 ? (
                <div className="rounded-xl border border-border bg-secondary/20 px-4 py-5 text-center text-xs text-muted-foreground">
                  No invite codes generated by this organization yet.
                </div>
              ) : (
                <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
                  {inviteCodes.map((c) => (
                    <div
                      key={c.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <CopyableCode value={c.code} label="Invite code" />
                      <div className="flex items-center gap-3">
                        <span className="tabular-nums text-muted-foreground">
                          <strong className="text-foreground">
                            {c.usedCount}
                          </strong>{" "}
                          / {c.maxUses ?? "∞"} used
                        </span>
                        <StatusBadge
                          tone={c.isActive ? "success" : "neutral"}
                          dot
                        >
                          {c.isActive ? "Active" : "Inactive"}
                        </StatusBadge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </ProfileModalShell>

      <MediaLightboxModal
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </>
  );
}
