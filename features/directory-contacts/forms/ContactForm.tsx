"use client";

import { useState } from "react";
import { Button } from "@ui/Button";
import {
  useCreateDirectoryContact,
  useUpdateDirectoryContact,
} from "../hooks/use-directory-contacts";
import { CONTACT_STATUS_OPTIONS } from "../components/contact-display";
import type {
  ContactStatus,
  DirectoryContact,
} from "../types/directory-contacts.types";

export interface ContactFormProps {
  contact?: DirectoryContact | null;
  onSuccess: () => void;
  onCancel: () => void;
}

const KNOWN_SOURCES = [
  "inbound",
  "referral",
  "linkedin",
  "conference",
  "outbound",
  "partner_intro",
  "website",
];

export function ContactForm({
  contact,
  onSuccess,
  onCancel,
}: ContactFormProps) {
  const isEditing = Boolean(contact);

  const [name, setName] = useState(contact?.name ?? "");
  const [email, setEmail] = useState(contact?.email ?? "");
  const [source, setSource] = useState(contact?.source ?? "inbound");
  const [status, setStatus] = useState<ContactStatus>(contact?.status ?? "new");
  const [priority, setPriority] = useState<"high" | "medium" | "low">(
    contact?.notes?.priority ?? "medium"
  );
  const [initialContactDate, setInitialContactDate] = useState(
    contact?.notes?.initialContactDate ?? ""
  );
  const [interestsRaw, setInterestsRaw] = useState(
    Array.isArray(contact?.notes?.interests)
      ? contact.notes.interests.join(", ")
      : ""
  );
  const [memo, setMemo] = useState(contact?.notes?.memo ?? "");

  const createMutation = useCreateDirectoryContact();
  const updateMutation = useUpdateDirectoryContact();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !source.trim()) return;

    const interests = interestsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      source: source.trim(),
      status,
      notes: {
        ...(contact?.notes ?? {}),
        priority,
        memo: memo.trim() || undefined,
        initialContactDate: initialContactDate.trim() || undefined,
        interests: interests.length > 0 ? interests : undefined,
      },
    };

    try {
      if (contact) {
        await updateMutation.mutateAsync({
          contactId: contact.id,
          payload,
        });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onSuccess();
    } catch {
      // Toast error handled in mutation hooks
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold text-foreground"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Morgan"
            className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-foreground"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@brokerage.com"
            className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-source"
            className="block text-xs font-semibold text-foreground"
          >
            Lead Source *
          </label>
          <input
            id="contact-source"
            list="directory-contact-sources"
            required
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="inbound"
            className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          />
          <datalist id="directory-contact-sources">
            {KNOWN_SOURCES.map((src) => (
              <option key={src} value={src} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-status"
            className="block text-xs font-semibold text-foreground"
          >
            Pipeline Status
          </label>
          <select
            id="contact-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ContactStatus)}
            className="w-full h-9 rounded-xl border border-border bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          >
            {CONTACT_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-priority"
            className="block text-xs font-semibold text-foreground"
          >
            Priority
          </label>
          <select
            id="contact-priority"
            value={priority}
            onChange={(e) =>
              setPriority(e.target.value as "high" | "medium" | "low")
            }
            className="w-full h-9 rounded-xl border border-border bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="contact-initial-date"
            className="block text-xs font-semibold text-foreground"
          >
            Initial Contact Date{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input
            id="contact-initial-date"
            type="date"
            value={initialContactDate}
            onChange={(e) => setInitialContactDate(e.target.value)}
            className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-interests"
            className="block text-xs font-semibold text-foreground"
          >
            Interests{" "}
            <span className="font-normal text-muted-foreground">
              (comma-separated)
            </span>
          </label>
          <input
            id="contact-interests"
            type="text"
            value={interestsRaw}
            onChange={(e) => setInterestsRaw(e.target.value)}
            placeholder="BYOP, CFD Campaigns, MENA"
            className="w-full h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="contact-memo"
          className="block text-xs font-semibold text-foreground"
        >
          Notes / Memo
        </label>
        <textarea
          id="contact-memo"
          rows={3}
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          placeholder="Outreach summary, partnership requirements, or follow-up plan…"
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25 focus:border-[#0364FF]"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={isSubmitting}
        >
          {isEditing ? "Save Contact" : "Create Contact"}
        </Button>
      </div>
    </form>
  );
}
