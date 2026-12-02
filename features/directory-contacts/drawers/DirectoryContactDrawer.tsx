"use client";

import { Calendar, Pencil, Tag, Trash2 } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useDirectoryContact } from "../hooks/use-directory-contacts";
import {
  formatContactPriority,
  formatContactStatus,
  getAddedByName,
} from "../components/contact-display";
import type { DirectoryContact } from "../types/directory-contacts.types";

export interface DirectoryContactDrawerProps {
  summaryContact: DirectoryContact | null;
  onClose: () => void;
  onEdit: (contact: DirectoryContact) => void;
  onDelete: (contact: DirectoryContact) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export function DirectoryContactDrawer({
  summaryContact,
  onClose,
  onEdit,
  onDelete,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: DirectoryContactDrawerProps) {
  const lookupId = summaryContact?.id ?? "";
  const { data: fetchedContact } = useDirectoryContact(lookupId);
  const contact = fetchedContact ?? summaryContact;

  const statusBadge = formatContactStatus(contact?.status);
  const priority = formatContactPriority(contact?.notes?.priority);
  const interests = Array.isArray(contact?.notes?.interests)
    ? contact.notes.interests
    : [];

  return (
    <SlideOverDrawer
      open={Boolean(summaryContact)}
      onClose={onClose}
      title={contact?.name || "Directory Contact"}
      subtitle={contact?.email}
      badge={
        contact ? (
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
          <div className="flex items-center gap-2">
            {contact && (
              <>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={() => onDelete(contact)}
                >
                  Delete
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  leftIcon={<Pencil className="w-3.5 h-3.5" />}
                  onClick={() => onEdit(contact)}
                >
                  Edit Contact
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
      {contact && (
        <>
          {/* ─── Identity Summary ─── */}
          <div className="rounded-2xl border border-border bg-secondary/25 p-4 flex items-center justify-between gap-3">
            <EntityIdentityCell
              name={contact.name || contact.email || "Contact"}
              subtitle={contact.email || "—"}
            />
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border border-border bg-card ${priority.textClass}`}
            >
              <span className={`w-2 h-2 rounded-full ${priority.dotClass}`} />
              {priority.label} Priority
            </span>
          </div>

          {/* ─── Outreach Notes & Interests ─── */}
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
            <p className="text-xs font-bold text-foreground">
              Outreach Notes & Context
            </p>

            {contact.notes?.initialContactDate && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Initial contact:</span>
                <DateTimeCell
                  value={contact.notes.initialContactDate}
                  className="text-xs font-semibold text-foreground"
                />
              </div>
            )}

            {interests.length > 0 && (
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                  <Tag className="w-3 h-3" />
                  Interests
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {interests.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-secondary text-foreground border border-border"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-border/70 bg-secondary/20 p-3 text-xs text-foreground leading-relaxed">
              {contact.notes?.memo?.trim() || "No outreach memo recorded yet."}
            </div>

            {contact.notes && Object.keys(contact.notes).length > 0 && (
              <StructuredPayloadViewer
                title="Raw Contact Metadata"
                data={contact.notes}
              />
            )}
          </div>

          {/* ─── Metadata & Audit Timestamps ─── */}
          <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Contact ID</span>
              <CopyableCode
                value={contact.id}
                truncate
                maxChars={22}
                label="Contact ID"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Email</span>
              <CopyableCode
                value={contact.email}
                mono={false}
                label="Contact email"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Source</span>
              <span className="text-xs font-semibold text-foreground capitalize">
                {(contact.source || "—").replace(/_/g, " ")}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Added By</span>
              <span className="text-xs font-medium text-foreground">
                {getAddedByName(contact)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">Created</span>
              <DateTimeCell
                value={contact.createdAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>

            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="text-xs text-muted-foreground">
                Last Updated
              </span>
              <DateTimeCell
                value={contact.updatedAt}
                includeTime
                className="text-xs font-medium"
              />
            </div>
          </div>
        </>
      )}
    </SlideOverDrawer>
  );
}
