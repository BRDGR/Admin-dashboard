"use client";

import { ModalDialog } from "@ui/ModalDialog";
import { UpdateOrgStatusForm } from "../forms/UpdateOrgStatusForm";
import type { OrganizationRecord } from "../types/organizations.types";

export interface UpdateOrgStatusModalProps {
  record: OrganizationRecord | null;
  onClose: () => void;
}

export function UpdateOrgStatusModal({
  record,
  onClose,
}: UpdateOrgStatusModalProps) {
  return (
    <ModalDialog
      open={Boolean(record)}
      onClose={onClose}
      title="Update Organization Standing"
      description="Control active operational access and corporate KYC verification."
    >
      {record && (
        <UpdateOrgStatusForm
          key={record.organization.id}
          record={record}
          onSuccess={onClose}
          onCancel={onClose}
        />
      )}
    </ModalDialog>
  );
}
