"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  ExternalLink,
  Globe2,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { useEntityProfile } from "@/context/EntityProfileContext";
import { useClient } from "../hooks/use-clients";
import {
  getClientAvatar,
  getClientFullName,
  getClientUserId,
} from "../components/client-display";
import type {
  AdminClientOrganization,
  AdminClientRecord,
} from "../types/clients.types";

export interface ClientDetailDrawerProps {
  summaryClient: AdminClientRecord | null;
  inspectClientId?: string | null;
  onClose: () => void;
  onDeleteRequest: (client: AdminClientRecord) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function ClientDetailDrawer({
  summaryClient,
  inspectClientId,
  onClose,
  onDeleteRequest,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: ClientDetailDrawerProps) {
  const { openOrganizationProfile } = useEntityProfile();
  const [dangerOpen, setDangerOpen] = useState(false);

  const lookupId = summaryClient
    ? getClientUserId(summaryClient)
    : (inspectClientId ?? "");
  const open = Boolean(lookupId);

  const { data: fetchedClient, isFetching } = useClient(lookupId);
  const client = fetchedClient ?? summaryClient;

  const fullName = client ? getClientFullName(client) : "Client Account";
  const user = client?.user;
  const active = Boolean(user?.isActive);

  const orgs: AdminClientOrganization[] = client
    ? client.organizations && client.organizations.length > 0
      ? client.organizations
      : client.organization
        ? [client.organization]
        : []
    : [];

  return (
    <SlideOverDrawer
      open={open}
      onClose={() => {
        setDangerOpen(false);
        onClose();
      }}
      title={fullName}
      subtitle={user?.email}
      badge={
        client ? (
          <StatusBadge tone={active ? "success" : "danger"} dot>
            {active ? "Active" : "Inactive"}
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
            {client && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => onDeleteRequest(client)}
              >
                Delete Client
              </Button>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setDangerOpen(false);
              onClose();
            }}
          >
            Close
          </Button>
        </div>
      }
    >
      {!client && isFetching ? (
        <div className="space-y-5 animate-pulse">
          <div className="h-16 rounded-2xl bg-secondary" />
          <div className="h-32 rounded-2xl bg-secondary" />
          <div className="h-44 rounded-2xl bg-secondary" />
        </div>
      ) : !client ? (
        <p className="text-xs text-muted-foreground">
          Unable to locate details for this client account.
        </p>
      ) : (
        <>
          {/* ─── Signatory Identity Summary ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
            <EntityIdentityCell
              name={fullName}
              subtitle={user?.email || "—"}
              avatarUrl={getClientAvatar(client)}
            />
            <StatusBadge tone={user?.emailVerifiedAt ? "success" : "warning"}>
              {user?.emailVerifiedAt ? "Verified" : "Unverified"}
            </StatusBadge>
          </div>

          {/* ─── Linked Corporate Entities ─── */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                <Building2 className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
                Linked Corporate Entities ({orgs.length})
              </span>
              <Link
                href="/organizations"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
              >
                All Organizations
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>

            {orgs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-secondary/20 p-3.5 text-xs text-muted-foreground">
                This client user has not completed corporate organization
                onboarding yet.
              </div>
            ) : (
              <div className="space-y-2.5">
                {orgs.map((org) => (
                  <div
                    key={org.id}
                    className="rounded-xl border border-border bg-secondary/20 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-foreground truncate">
                            {org.name}
                          </p>
                          {org.isVerified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 capitalize">
                          {[
                            org.companyType?.replace(/_/g, " "),
                            org.role,
                            org.status,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Organization Member"}
                        </p>
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openOrganizationProfile(org.id)}
                      >
                        360° Profile
                      </Button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                      {org.country && (
                        <span className="inline-flex items-center gap-1">
                          <Globe2 className="w-3 h-3" />
                          {org.country}
                        </span>
                      )}
                      {org.website && (
                        <a
                          href={
                            org.website.startsWith("http")
                              ? org.website
                              : `https://${org.website}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
                        >
                          Website
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <CopyableCode
                        value={org.id}
                        truncate
                        maxChars={14}
                        label="Organization ID"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ─── Signatory Identifiers & Lifecycle Timestamps ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">User ID</span>
              <CopyableCode
                value={getClientUserId(client)}
                truncate
                maxChars={22}
                label="Client User ID"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Email</span>
              <CopyableCode
                value={user?.email || "—"}
                mono={false}
                label="Client email"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Email Verified
              </span>
              <DateTimeCell
                value={user?.emailVerifiedAt}
                includeTime
                fallback="Not verified yet"
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Last Sign-In</span>
              <DateTimeCell
                value={user?.lastLoginAt}
                includeTime
                fallback="Never signed in"
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Registered</span>
              <DateTimeCell
                value={user?.createdAt || client.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            {user?.updatedAt && (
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

          {/* ─── Collapsed Danger Zone ─── */}
          <div className="rounded-2xl border border-rose-500/25 bg-card overflow-hidden">
            <button
              type="button"
              onClick={() => setDangerOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/5 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5" />
                Danger Zone
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  dangerOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dangerOpen && (
              <div className="px-4 pb-4 pt-2 border-t border-rose-500/15 space-y-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Permanently remove this client account and revoke access across
                  all linked organizations.
                </p>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={() => onDeleteRequest(client)}
                >
                  Remove Client Account
                </Button>
              </div>
            )}
          </div>
        </>
      )}
    </SlideOverDrawer>
  );
}
