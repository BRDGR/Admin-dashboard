"use client";

import { useState } from "react";
import { ArrowUpRight, BellRing, MessageSquareText } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { FileAssetCard } from "@ui/FileAssetCard";
import {
  MediaLightboxModal,
  type MediaLightboxAsset,
} from "@ui/MediaLightboxModal";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { useOrgKycRecord } from "../hooks/use-org-kyc";
import { formatKycStatus } from "../tables/OrgKycTable";
import type { KycRecordWithOrg } from "../types/org-kyc.types";

export interface OrgKycDrawerProps {
  summaryItem: KycRecordWithOrg | null;
  isReminding?: boolean;
  onClose: () => void;
  onSendReminder: (orgId: string) => void;
  onOpenDecision: (item: KycRecordWithOrg) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function OrgKycDrawer({
  summaryItem,
  isReminding = false,
  onClose,
  onSendReminder,
  onOpenDecision,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: OrgKycDrawerProps) {
  const [previewAsset, setPreviewAsset] = useState<MediaLightboxAsset | null>(
    null
  );
  const { openOrganizationProfile } = useEntityProfile();

  const lookupId = summaryItem?.kycRecord.id ?? "";
  const { data: fullRecord, isFetching } = useOrgKycRecord(lookupId);

  const record = fullRecord ?? summaryItem?.kycRecord ?? null;
  const organization = summaryItem?.organization ?? null;

  const statusInfo = record
    ? formatKycStatus(record.status, record.decisionNotes)
    : { label: "Pending", tone: "warning" as const, bucket: "pending" as const };

  const docs = record?.normalizedDocuments ?? [];

  return (
    <>
      <SlideOverDrawer
        open={Boolean(summaryItem)}
        onClose={onClose}
        width="lg"
        title={organization?.name || "Organization KYC Dossier"}
        subtitle={
          record ? `Provider · ${record.provider || "SumSub"}` : undefined
        }
        badge={
          record ? (
            <StatusBadge tone={statusInfo.tone} dot>
              {statusInfo.label}
            </StatusBadge>
          ) : undefined
        }
        onPrev={onPrev}
        onNext={onNext}
        hasPrev={hasPrev}
        hasNext={hasNext}
        footer={
          summaryItem ? (
            <>
              {statusInfo.bucket !== "verified" && organization && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={isReminding}
                  leftIcon={<BellRing className="w-3.5 h-3.5" />}
                  onClick={() => onSendReminder(organization.id)}
                >
                  Send Reminder
                </Button>
              )}
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() =>
                  onOpenDecision({
                    organization: summaryItem.organization,
                    kycRecord: record ?? summaryItem.kycRecord,
                  })
                }
              >
                Record Decision
              </Button>
            </>
          ) : undefined
        }
      >
        {!record && isFetching ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-20 rounded-2xl bg-secondary" />
            <div className="h-40 rounded-2xl bg-secondary" />
            <div className="h-32 rounded-2xl bg-secondary" />
          </div>
        ) : !record || !organization ? null : (
          <>
            {/* ─── Organization Entity Card ─── */}
            <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
              <EntityIdentityCell
                name={organization.name || "Unnamed Organization"}
                subtitle="Corporate Entity Applicant"
              />

              <button
                type="button"
                onClick={() => openOrganizationProfile(organization.id)}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors shrink-0 cursor-pointer"
              >
                Entity Profile
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* ─── Verification & Reference Metadata ─── */}
            <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Organization ID
                </span>
                <CopyableCode
                  value={organization.id}
                  truncate
                  maxChars={18}
                  label="Organization ID"
                />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  KYC Record ID
                </span>
                <CopyableCode
                  value={record.id}
                  truncate
                  maxChars={18}
                  label="KYC Record ID"
                />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Verification Provider
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {record.provider || "SumSub"}
                </span>
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Provider Reference ID
                </span>
                {record.providerReferenceId ? (
                  <CopyableCode
                    value={record.providerReferenceId}
                    truncate
                    maxChars={20}
                    label="Provider Reference ID"
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">—</span>
                )}
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Submitted At
                </span>
                <DateTimeCell
                  value={record.submittedAt || record.createdAt}
                  includeTime
                  className="text-xs font-medium"
                />
              </div>

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Decided At
                </span>
                <DateTimeCell
                  value={record.decidedAt}
                  includeTime
                  fallback="Awaiting decision"
                  className="text-xs font-medium"
                />
              </div>
            </div>

            {/* ─── Decision Notes (When Present) ─── */}
            {record.decisionNotes && (
              <div className="rounded-2xl border border-border bg-secondary/30 p-4 space-y-1.5">
                <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <MessageSquareText className="w-3.5 h-3.5" />
                  Compliance Decision Notes
                </span>
                <p className="text-xs text-foreground leading-relaxed">
                  {record.decisionNotes}
                </p>
              </div>
            )}

            {/* ─── Submitted Corporate Documents ─── */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Submitted Corporate Documents ({docs.length})
                </h3>
              </div>

              {docs.length === 0 ? (
                <div className="rounded-xl border border-border bg-secondary/20 px-4 py-5 text-center text-xs text-muted-foreground">
                  No corporate registration files were attached to this KYC
                  submission.
                </div>
              ) : (
                <div className="space-y-2">
                  {docs.map((doc) => (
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
            </div>
          </>
        )}
      </SlideOverDrawer>

      <MediaLightboxModal
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </>
  );
}
