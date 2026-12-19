"use client";

import { ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@ui/DataTable";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { StatusBadge } from "@ui/StatusBadge";
import { Tooltip } from "@ui/Tooltip";
import type { Pagination } from "@/lib/types/common.types";
import {
  formatContactPriority,
  formatContactStatus,
  getAddedByName,
} from "../components/contact-display";
import type { DirectoryContact } from "../types/directory-contacts.types";

export interface DirectoryContactsTableProps {
  rows: DirectoryContact[];
  isLoading?: boolean;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  selectedId?: string | null;
  onSelectContact: (contact: DirectoryContact) => void;
  onEditContact: (contact: DirectoryContact) => void;
  onDeleteContact: (contact: DirectoryContact) => void;
}

export function DirectoryContactsTable({
  rows,
  isLoading = false,
  pagination,
  onPageChange,
  selectedId,
  onSelectContact,
  onEditContact,
  onDeleteContact,
}: DirectoryContactsTableProps) {
  const columns: DataTableColumn<DirectoryContact>[] = [
    {
      id: "contact",
      header: "Contact",
      render: (contact) => (
        <EntityIdentityCell
          name={contact.name || contact.email || "Contact"}
          subtitle={contact.email || "—"}
        />
      ),
    },
    {
      id: "source",
      header: "Source",
      render: (contact) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-secondary text-foreground border border-border capitalize">
          {(contact.source || "unknown").replace(/_/g, " ")}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      render: (contact) => {
        const badge = formatContactStatus(contact.status);
        return (
          <StatusBadge tone={badge.tone} dot>
            {badge.label}
          </StatusBadge>
        );
      },
    },
    {
      id: "priority",
      header: "Priority",
      render: (contact) => {
        const prio = formatContactPriority(contact.notes?.priority);
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${prio.textClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${prio.dotClass}`} />
            {prio.label}
          </span>
        );
      },
    },
    {
      id: "addedBy",
      header: "Added By",
      render: (contact) => (
        <span className="text-xs text-muted-foreground">
          {getAddedByName(contact)}
        </span>
      ),
    },
    {
      id: "createdAt",
      header: "Created",
      render: (contact) => (
        <DateTimeCell value={contact.createdAt} className="text-xs" />
      ),
    },
    {
      id: "actions",
      header: "",
      align: "right",
      cellClassName: "w-36",
      render: (contact) => (
        <div
          className="inline-flex items-center justify-end gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          <Tooltip content="Edit contact" side="top">
            <button
              type="button"
              aria-label={`Edit ${contact.name}`}
              onClick={() => onEditContact(contact)}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </Tooltip>

          <Tooltip content="Delete contact" side="top">
            <button
              type="button"
              aria-label={`Delete ${contact.name}`}
              onClick={() => onDeleteContact(contact)}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </Tooltip>

          <button
            type="button"
            onClick={() => onSelectContact(contact)}
            className="inline-flex items-center gap-0.5 px-1.5 py-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] opacity-80 group-hover/row:opacity-100 transition-opacity cursor-pointer"
          >
            Inspect
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(c) => c.id}
      isLoading={isLoading}
      activeRowKey={selectedId}
      onRowClick={onSelectContact}
      pagination={pagination}
      onPageChange={onPageChange}
      itemLabel="contacts"
      emptyTitle="No directory contacts found"
      emptyDescription="No CRM contacts matched your current search or filter selection."
    />
  );
}
