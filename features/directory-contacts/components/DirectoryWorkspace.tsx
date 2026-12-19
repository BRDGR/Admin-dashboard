"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  Plus,
  RefreshCw,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@ui/Button";
import { FilterToolbar, type FilterTabOption } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { exportToCsv } from "@/lib/export";
import { safeFormatDate } from "@/lib/utils";
import { useDirectoryContacts } from "../hooks/use-directory-contacts";
import { DirectoryContactsTable } from "../tables/DirectoryContactsTable";
import { DirectoryContactDrawer } from "../drawers/DirectoryContactDrawer";
import { ContactModal } from "../modals/ContactModal";
import { DeleteContactModal } from "../modals/DeleteContactModal";
import {
  formatContactPriority,
  formatContactStatus,
  getAddedByName,
  type ContactStatusFilter,
} from "./contact-display";
import type { DirectoryContact } from "../types/directory-contacts.types";

export function DirectoryWorkspace() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<ContactStatusFilter>("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [selectedContactId, setSelectedContactId] = useState<string | null>(
    null
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] =
    useState<DirectoryContact | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DirectoryContact | null>(
    null
  );

  const { data, isLoading, isFetching, refetch } = useDirectoryContacts(
    page,
    20
  );
  const contacts = useMemo(() => data?.contacts ?? [], [data?.contacts]);

  const counts = useMemo(() => {
    const map = {
      new: 0,
      contacted: 0,
      qualified: 0,
      converted: 0,
      unqualified: 0,
    };
    const sourcesSet = new Set<string>();

    for (const c of contacts) {
      if (c.source) sourcesSet.add(c.source);
      const s = (c.status ?? "new").toLowerCase();
      if (s in map) {
        map[s as keyof typeof map] += 1;
      }
    }

    return {
      ...map,
      sources: Array.from(sourcesSet).sort(),
    };
  }, [contacts]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      if (statusTab !== "all" && c.status !== statusTab) return false;
      if (sourceFilter !== "all" && c.source !== sourceFilter) return false;

      if (!q) return true;
      const interests = (c.notes?.interests ?? []).join(" ").toLowerCase();
      return (
        (c.name ?? "").toLowerCase().includes(q) ||
        (c.email ?? "").toLowerCase().includes(q) ||
        (c.source ?? "").toLowerCase().includes(q) ||
        (c.notes?.memo ?? "").toLowerCase().includes(q) ||
        interests.includes(q)
      );
    });
  }, [contacts, statusTab, sourceFilter, search]);

  const statusTabs: FilterTabOption<ContactStatusFilter>[] = [
    { id: "all", label: "All", count: contacts.length },
    { id: "new", label: "New", count: counts.new },
    { id: "contacted", label: "Contacted", count: counts.contacted },
    { id: "qualified", label: "Qualified", count: counts.qualified },
    { id: "converted", label: "Converted", count: counts.converted },
    { id: "unqualified", label: "Unqualified", count: counts.unqualified },
  ];

  const selectedIndex = useMemo(
    () =>
      selectedContactId
        ? filteredRows.findIndex((c) => c.id === selectedContactId)
        : -1,
    [filteredRows, selectedContactId]
  );

  const selectedContact: DirectoryContact | null =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  const handleExportCsv = () => {
    if (filteredRows.length === 0) return;
    exportToCsv(
      "brdgr-crm-directory",
      [
        "Contact ID",
        "Name",
        "Email",
        "Source",
        "Status",
        "Priority",
        "Added By",
        "Interests",
        "Memo",
        "Created",
      ],
      filteredRows.map((c) => [
        c.id,
        c.name,
        c.email,
        c.source,
        formatContactStatus(c.status).label,
        formatContactPriority(c.notes?.priority).label,
        getAddedByName(c),
        (c.notes?.interests ?? []).join(" | "),
        c.notes?.memo ?? "",
        safeFormatDate(c.createdAt, "yyyy-MM-dd", ""),
      ])
    );
  };

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            CRM Directory
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            External prospect & partner CRM contacts — create, track outreach,
            edit, and export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching && !isLoading}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={() => refetch()}
          >
            Refresh
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={filteredRows.length === 0}
            leftIcon={<Download className="w-3.5 h-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => {
              setEditingContact(null);
              setModalOpen(true);
            }}
          >
            Add Contact
          </Button>
        </div>
      </div>

      {/* ─── 3-Card Stat Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricStatCard
          label="Total Contacts"
          value={data?.pagination?.totalRecords ?? contacts.length}
          sublabel="All recorded CRM entries"
          icon={<Users className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="New / Uncontacted"
          value={counts.new}
          sublabel="Awaiting initial outreach"
          icon={<Sparkles className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Converted"
          value={counts.converted}
          sublabel="Successfully onboarded leads"
          icon={<CheckCircle2 className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {/* ─── Filter Toolbar & Source Filter ─── */}
      <FilterToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search contacts by name, email, source, interests, or memo…"
        tabs={statusTabs}
        activeTab={statusTab}
        onTabChange={setStatusTab}
        rightSlot={
          counts.sources.length > 0 ? (
            <select
              aria-label="Filter by lead source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-[#0364FF]/25"
            >
              <option value="all">Source: All</option>
              {counts.sources.map((src) => (
                <option key={src} value={src}>
                  {src.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          ) : undefined
        }
      />

      {/* ─── Contacts Table ─── */}
      <DirectoryContactsTable
        rows={filteredRows}
        isLoading={isLoading}
        pagination={data?.pagination}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          setSelectedContactId(null);
        }}
        selectedId={selectedContact?.id ?? selectedContactId}
        onSelectContact={(contact) => setSelectedContactId(contact.id)}
        onEditContact={(contact) => {
          setEditingContact(contact);
          setModalOpen(true);
        }}
        onDeleteContact={(contact) => setDeleteTarget(contact)}
      />

      {/* ─── Slide-Over Contact Inspector ─── */}
      <DirectoryContactDrawer
        summaryContact={selectedContact}
        onClose={() => setSelectedContactId(null)}
        onEdit={(contact) => {
          setEditingContact(contact);
          setModalOpen(true);
        }}
        onDelete={(contact) => setDeleteTarget(contact)}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedContactId(filteredRows[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedContactId(filteredRows[selectedIndex + 1].id);
          }
        }}
      />

      {/* ─── Create / Edit Contact Modal ─── */}
      <ContactModal
        open={modalOpen}
        contact={editingContact}
        onClose={() => {
          setModalOpen(false);
          setEditingContact(null);
        }}
      />

      {/* ─── Delete Contact Modal ─── */}
      <DeleteContactModal
        contact={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={(deletedId) => {
          if (selectedContactId === deletedId) {
            setSelectedContactId(null);
          }
        }}
      />
    </div>
  );
}
