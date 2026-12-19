"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { ContactForm } from "../forms/ContactForm";
import type { DirectoryContact } from "../types/directory-contacts.types";

export interface ContactModalProps {
  open: boolean;
  contact?: DirectoryContact | null;
  onClose: () => void;
}

export function ContactModal({ open, contact, onClose }: ContactModalProps) {
  const isEditing = Boolean(contact);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      size="md"
      title={isEditing ? "Edit Directory Contact" : "Add Directory Contact"}
      description={
        isEditing
          ? "Update pipeline stage, priority, and outreach notes."
          : "Record a new external CRM contact in the BRDGR directory."
      }
    >
      {open && (
        <ContactForm
          key={contact?.id ?? "new-contact"}
          contact={contact}
          onSuccess={onClose}
          onCancel={onClose}
        />
      )}
    </ModalDialog>
  );
}
