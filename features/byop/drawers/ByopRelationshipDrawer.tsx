"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { useByopRelationship } from "../hooks/use-byop-relationships";
import {
  getByopPartnerName,
  isByopRelationshipActive,
} from "../tables/ByopRelationshipsTable";
import type { ByopRelationship } from "../types/byop.types";

const CORE_REL_KEYS = new Set([
  "relationshipId",
  "id",
  "clientOrgId",
  "partnerId",
  "createdAt",
  "updatedAt",
  "partner",
  "partnerUser",
  "user",
  "clientOrganization",
  "organization",
  "relationship",
  "status",
]);

function extractExtraRelationshipFields(
  rel: ByopRelationship
): Record<string, unknown> {
  const extra: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rel)) {
    if (!CORE_REL_KEYS.has(k) && v !== undefined) {
      extra[k] = v;
    }
  }
  return extra;
}

export interface ByopRelationshipDrawerProps {
  summaryRelationship: ByopRelationship | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function ByopRelationshipDrawer({
  summaryRelationship,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: ByopRelationshipDrawerProps) {
  const { openOrganizationProfile, openPartnerProfile } = useEntityProfile();
  const lookupId = summaryRelationship?.relationshipId ?? "";
  const { data: fullRel, isFetching } = useByopRelationship(lookupId);

  // Merge detail payload onto summary record so nested `partner` and `clientOrganization`
  // from the list row are never lost if the single-record endpoint omits joins.
  const rel: ByopRelationship | null = fullRel
    ? {
      ...summaryRelationship,
      ...fullRel,
      relationshipId:
        fullRel.relationshipId || summaryRelationship?.relationshipId || "",
      partner: fullRel.partner ?? summaryRelationship?.partner,
      clientOrganization:
        summaryRelationship?.clientOrganization?.name &&
          (!fullRel.clientOrganization?.name ||
            fullRel.clientOrganization.name.startsWith("Org "))
          ? summaryRelationship.clientOrganization
          : (fullRel.clientOrganization ??
            summaryRelationship?.clientOrganization),
      createdAt: fullRel.createdAt || summaryRelationship?.createdAt || "",
      updatedAt: fullRel.updatedAt || summaryRelationship?.updatedAt || "",
    }
    : summaryRelationship;

  const active = rel ? isByopRelationshipActive(rel) : false;
  const partnerName = rel ? getByopPartnerName(rel) : "BYOP Relationship";
  const orgId = rel?.clientOrganization?.id ?? rel?.clientOrgId ?? "";
  const orgName =
    rel?.clientOrganization?.name ||
    (orgId ? `Org ${orgId.slice(0, 8)}…` : "Client Organization");
  const partnerId = rel?.partner?.id ?? rel?.partnerId ?? "";
  const extraMetadata = rel ? extractExtraRelationshipFields(rel) : {};

  return (
    <SlideOverDrawer
      open={Boolean(summaryRelationship)}
      onClose={onClose}
      width="lg"
      title={partnerName}
      subtitle={rel ? `Linked to ${orgName}` : undefined}
      badge={
        rel ? (
          <StatusBadge tone={active ? "success" : "neutral"} dot>
            {active ? "Active" : "Inactive"}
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
      {!rel && isFetching ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-24 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !rel ? null : (
        <>
          {/* ─── Partner ↔ Organization Binding Card ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <EntityIdentityCell
                name={partnerName}
                subtitle={rel.partner?.email}
                avatarUrl={rel.partner?.avatarUrl ?? rel.partner?.imageUrl}
              />

              {partnerId && (
                <button
                  type="button"
                  onClick={() => openPartnerProfile(partnerId)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors shrink-0 cursor-pointer"
                >
                  Partner Profile
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-border/70">
              <div className="flex items-center gap-2 text-xs min-w-0">
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <span className="text-muted-foreground shrink-0">
                  Sponsored by:
                </span>
                <span className="font-semibold text-foreground truncate">
                  {orgName}
                </span>
              </div>

              {orgId && (
                <button
                  type="button"
                  onClick={() => openOrganizationProfile(orgId)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors shrink-0 cursor-pointer"
                >
                  Entity Profile
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* ─── Identifiers & Lifecycle ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Relationship ID
              </span>
              <CopyableCode
                value={rel.relationshipId}
                truncate
                maxChars={18}
                label="Relationship ID"
              />
            </div>

            {partnerId && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Partner User ID
                </span>
                <CopyableCode
                  value={partnerId}
                  truncate
                  maxChars={18}
                  label="Partner User ID"
                />
              </div>
            )}

            {rel.partner?.email && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Partner Email
                </span>
                <CopyableCode
                  value={rel.partner.email}
                  mono={false}
                  label="Partner email"
                />
              </div>
            )}

            {orgId && (
              <div className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-muted-foreground">
                  Organization ID
                </span>
                <CopyableCode
                  value={orgId}
                  truncate
                  maxChars={18}
                  label="Organization ID"
                />
              </div>
            )}

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Email Verified
              </span>
              <DateTimeCell
                value={rel.partner?.emailVerifiedAt}
                includeTime
                fallback="Pending verification"
                className="text-xs font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Relationship Created
              </span>
              <DateTimeCell
                value={rel.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-4">
              <span className="text-xs text-muted-foreground">
                Last Updated
              </span>
              <DateTimeCell
                value={rel.updatedAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>
          </div>

          {Object.keys(extraMetadata).length > 0 && (
            <StructuredPayloadViewer
              title="Additional Binding Context"
              data={extraMetadata}
            />
          )}
        </>
      )}
    </SlideOverDrawer>
  );
}
