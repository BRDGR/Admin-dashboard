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
import { usePartnerKycRecord } from "../hooks/use-partner-kyc";
import { formatKycStatus } from "../tables/OrgKycTable";
import { getPartnerKycFullName } from "../tables/PartnerKycTable";
import type { PartnerKycRecord } from "../types/partner-kyc.types";

export interface PartnerKycDrawerProps {
  summaryRecord: PartnerKycRecord | null;
  isReminding?: boolean;
  onClose: () => void;
  onSendReminder: (record: PartnerKycRecord) => void;
  onOpenDecision: (record: PartnerKycRecord) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function PartnerKycDrawer({
  summaryRecord,
  isReminding = false,
  onClose,
  onSendReminder,
  onOpenDecision,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: PartnerKycDrawerProps) {
  const [previewAsset, setPreviewAsset] = useState<MediaLightboxAsset | null>(
    null
  );
  const { openPartnerProfile } = useEntityProfile();

  const lookupId = summaryRecord?.kycRecordId ?? "";
  const { data: fullRecord, isFetching } = usePartnerKycRecord(lookupId);

  const record: PartnerKycRecord | null = fullRecord
    ? {
        ...summaryRecord,
        ...fullRecord,
        partnerUser: fullRecord.partnerUser ?? summaryRecord?.partnerUser,
        partnerProfile:
          fullRecord.partnerProfile ?? summaryRecord?.partnerProfile,
      }
    : summaryRecord;

  const statusInfo = record
    ? formatKycStatus(record.status, record.decisionNotes)
    : { label: "Pending", tone: "warning" as const, bucket: "pending" as const };

  const docs = record?.normalizedDocuments ?? [];
  const fullName = record ? getPartnerKycFullName(record) : "Partner KYC";

  return (
    <>
      <SlideOverDrawer
        open={Boolean(summaryRecord)}
        onClose={onClose}
        width="lg"
        title={fullName}
        subtitle={record?.partnerUser?.email}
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
          record ? (
            <>
              {statusInfo.bucket !== "verified" && record.partnerUser?.id && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  isLoading={isReminding}
                  leftIcon={<BellRing className="w-3.5 h-3.5" />}
                  onClick={() => onSendReminder(record)}
                >
                  Send Reminder
                </Button>
              )}
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => onOpenDecision(record)}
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
            <div className="h-44 rounded-2xl bg-secondary" />
            <div className="h-32 rounded-2xl bg-secondary" />
          </div>
        ) : !record ? null : (
          <>
            {/* ─── Partner Identity Card ─── */}
            <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
              <EntityIdentityCell
                name={fullName}
                subtitle={
                  <span className="inline-flex items-center gap-2">
                    <span>{record.partnerUser?.email}</span>
                    <StatusBadge
                      tone={record.partnerUser?.isActive ? "success" : "danger"}
                    >
                      {record.partnerUser?.isActive ? "Active" : "Inactive"}
                    </StatusBadge>
                  </span>
                }
              />

              {record.partnerUser?.id && (
                <button
                  type="button"
                  onClick={() => openPartnerProfile(record.partnerUser.id)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors shrink-0 cursor-pointer"
                >
                  Partner Profile
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* ─── Identifiers, Provider & Lifecycle ─── */}
            <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
              {record.partnerUser?.id && (
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Partner User ID
                  </span>
                  <CopyableCode
                    value={record.partnerUser.id}
                    truncate
                    maxChars={18}
                    label="Partner User ID"
                  />
                </div>
              )}

              {record.partnerProfile?.id && (
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">
                    Partner Profile ID
                  </span>
                  <CopyableCode
                    value={record.partnerProfile.id}
                    truncate
                    maxChars={18}
                    label="Partner Profile ID"
                  />
                </div>
              )}

              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  KYC Record ID
                </span>
                <CopyableCode
                  value={record.kycRecordId}
                  truncate
                  maxChars={18}
                  label="KYC Record ID"
                />
              </div>

              {record.partnerUser?.email && (
                <div className="px-4 py-3 flex items-center justify-between gap-4">
                  <span className="text-xs text-muted-foreground">Email</span>
                  <CopyableCode
                    value={record.partnerUser.email}
                    mono={false}
                    label="Partner email"
                  />
                </div>
              )}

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

            {/* ─── Submitted Identity Documents ─── */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Submitted Identity Documents ({docs.length})
              </h3>

              {docs.length === 0 ? (
                <div className="rounded-xl border border-border bg-secondary/20 px-4 py-5 text-center text-xs text-muted-foreground">
                  No government identification files were attached to this KYC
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
