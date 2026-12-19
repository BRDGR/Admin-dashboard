"use client";

import { useMemo, useState } from "react";
import { Clock, Database, RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { FilterToolbar } from "@ui/FilterToolbar";
import { MetricStatCard } from "@ui/MetricStatCard";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { StatusBadge } from "@ui/StatusBadge";
import { StructuredPayloadViewer } from "@ui/StructuredPayloadViewer";
import { useSeedHistory } from "../hooks/use-seed-history";
import { SeedHistoryTable } from "../tables/SeedHistoryTable";
import type { SeedHistoryRecord } from "../types/seed-history.types";

const CORE_SEED_KEYS = new Set(["id", "name", "version", "executedAt"]);

function extractExtraMetadata(
  record: SeedHistoryRecord
): Record<string, unknown> {
  const extra: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(record)) {
    if (!CORE_SEED_KEYS.has(k) && v !== undefined) {
      extra[k] = v;
    }
  }
  return extra;
}

export function SeedHistoryWorkspace() {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | number | null>(null);

  const { data, isLoading, isFetching, error, refetch } = useSeedHistory();
  const history = useMemo(() => data?.history ?? [], [data?.history]);

  const sortedHistory = useMemo(() => {
    return [...history].sort((a, b) => {
      const tA = new Date(a.executedAt).getTime() || 0;
      const tB = new Date(b.executedAt).getTime() || 0;
      return tB - tA;
    });
  }, [history]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sortedHistory;
    return sortedHistory.filter((item) => {
      const versionStr =
        item.version !== undefined ? `v${item.version}` : "";
      return (
        item.name.toLowerCase().includes(q) ||
        String(item.id).toLowerCase().includes(q) ||
        versionStr.toLowerCase().includes(q)
      );
    });
  }, [sortedHistory, search]);

  const latestSeed = sortedHistory[0] ?? null;

  const selectedIndex = useMemo(
    () =>
      selectedId !== null
        ? filteredRows.findIndex((s) => s.id === selectedId)
        : -1,
    [filteredRows, selectedId]
  );

  const selectedSeed =
    selectedIndex >= 0 ? filteredRows[selectedIndex] : null;

  return (
    <div className="space-y-6">
      {/* ─── Workspace Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground tracking-tight">
            Database Seed History
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Immutable audit ledger of backend seed scripts executed on this
            environment.
          </p>
        </div>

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
      </div>

      {/* ─── Summary Strip ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <MetricStatCard
          label="Total Seeds Executed"
          value={history.length}
          sublabel="Recorded migration & bootstrap scripts"
          icon={<Database className="w-4 h-4" />}
          isLoading={isLoading}
        />
        <MetricStatCard
          label="Latest Execution"
          value={
            latestSeed ? (
              <DateTimeCell
                value={latestSeed.executedAt}
                includeTime
                className="text-xl font-bold"
              />
            ) : (
              "—"
            )
          }
          sublabel={
            latestSeed ? `Script: ${latestSeed.name}` : "No executions recorded"
          }
          icon={<Clock className="w-4 h-4" />}
          isLoading={isLoading}
        />
      </div>

      {error ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-5 flex items-start gap-3.5">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Unable to load seed history
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {error instanceof Error
                ? error.message
                : "Super Admin privileges are required to view database seed execution logs."}
            </p>
          </div>
        </div>
      ) : (
        <>
          <FilterToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Filter by script name, ID, or version…"
          />

          <SeedHistoryTable
            rows={filteredRows}
            isLoading={isLoading}
            pagination={data?.pagination}
            selectedId={selectedId}
            onSelectSeed={(seed) => setSelectedId(seed.id)}
          />
        </>
      )}

      {/* ─── Seed Execution Inspector Drawer ─── */}
      <SlideOverDrawer
        open={Boolean(selectedSeed)}
        onClose={() => setSelectedId(null)}
        title={selectedSeed?.name ?? "Seed Execution"}
        subtitle={
          selectedSeed ? `Execution #${selectedSeed.id}` : undefined
        }
        badge={
          selectedSeed?.version !== undefined &&
          selectedSeed?.version !== null ? (
            <StatusBadge tone="brand">v{selectedSeed.version}</StatusBadge>
          ) : undefined
        }
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRows.length - 1
        }
        onPrev={() => {
          if (selectedIndex > 0) {
            setSelectedId(filteredRows[selectedIndex - 1].id);
          }
        }}
        onNext={() => {
          if (selectedIndex >= 0 && selectedIndex < filteredRows.length - 1) {
            setSelectedId(filteredRows[selectedIndex + 1].id);
          }
        }}
        footer={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSelectedId(null)}
          >
            Close
          </Button>
        }
      >
        {selectedSeed && (
          <>
            <div className="rounded-2xl border border-border bg-card divide-y divide-border/70">
              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Execution ID
                </span>
                <CopyableCode
                  value={String(selectedSeed.id)}
                  displayValue={`#${selectedSeed.id}`}
                  label="Execution ID"
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Script Name
                </span>
                <CopyableCode
                  value={selectedSeed.name}
                  label="Script name"
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">Version</span>
                <span className="text-xs font-semibold text-foreground">
                  {selectedSeed.version !== undefined &&
                  selectedSeed.version !== null
                    ? `v${selectedSeed.version}`
                    : "—"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 px-4 py-3">
                <span className="text-xs text-muted-foreground">
                  Executed At
                </span>
                <DateTimeCell
                  value={selectedSeed.executedAt}
                  includeTime
                  className="text-xs font-medium"
                />
              </div>
            </div>

            <StructuredPayloadViewer
              title="Additional Execution Metadata"
              data={extractExtraMetadata(selectedSeed)}
              emptyText="No extra metadata fields were recorded for this seed run."
            />
          </>
        )}
      </SlideOverDrawer>
    </div>
  );
}
