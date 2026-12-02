"use client";

import { Building2, Mail } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { formatDemoRequestStatus } from "../tables/DemoRequestsTable";
import type { DemoRequest } from "../types/demo-requests.types";

export interface DemoRequestDrawerProps {
  request: DemoRequest | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function DemoRequestDrawer({
  request,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: DemoRequestDrawerProps) {
  const statusBadge = formatDemoRequestStatus(request?.status);

  return (
    <SlideOverDrawer
      open={Boolean(request)}
      onClose={onClose}
      title={request?.companyName || "Demo Request"}
      subtitle={request?.email}
      badge={
        request ? (
          <StatusBadge tone={statusBadge.tone} dot>
            {statusBadge.label}
          </StatusBadge>
        ) : undefined
      }
      onPrev={onPrev}
      onNext={onNext}
      hasPrev={hasPrev}
      hasNext={hasNext}
      footer={
        <div className="flex items-center justify-between gap-2 w-full">
          {request?.email ? (
            <a
              href={`mailto:${encodeURIComponent(request.email)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0364FF] hover:bg-[#0364FF]/90 text-white text-xs font-semibold transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              Follow Up via Email
            </a>
          ) : (
            <span />
          )}
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {request && (
        <>
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#0364FF]/10 text-[#0364FF] dark:text-[#6FA6FF] flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground truncate">
                  {request.companyName || "Company"}
                </p>
                <p className="text-[11px] text-muted-foreground capitalize">
                  {request.companyType?.replace(/_/g, " ") || "Enterprise"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
            <p className="text-xs font-bold text-foreground">
              Inquiry Message
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {request.message?.trim() || "No message body included."}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Request ID</span>
              <CopyableCode
                value={request.id}
                truncate
                maxChars={22}
                label="Request ID"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Email</span>
              <CopyableCode
                value={request.email}
                mono={false}
                label="Contact email"
              />
            </div>

            {request.phone && (
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">Phone</span>
                <CopyableCode
                  value={request.phone}
                  mono={false}
                  label="Contact phone"
                />
              </div>
            )}

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Submitted</span>
              <DateTimeCell
                value={request.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>
          </div>

          {(request.userAgent || request.referrer) && (
            <StructuredPayloadViewer
              title="Browser & Attribution Metadata"
              data={{
                referrer: request.referrer ?? null,
                userAgent: request.userAgent ?? null,
              }}
            />
          )}
        </>
      )}
    </SlideOverDrawer>
  );
}
