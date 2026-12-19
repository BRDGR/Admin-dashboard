"use client";

import { Check, Monitor, Moon, Rows3, Rows4, Sun } from "lucide-react";
import { useTheme, type ThemePreference } from "@/context/ThemeContext";
import {
  useUiPreferences,
  type TableDensity,
} from "@/context/UiPreferencesContext";
import { cn } from "@/lib/utils";

interface ThemeOption {
  value: ThemePreference;
  label: string;
  caption: string;
  Icon: typeof Sun;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    value: "light",
    label: "Light",
    caption: "Crisp daylight surfaces",
    Icon: Sun,
  },
  {
    value: "dark",
    label: "Dark",
    caption: "Low-glare deep slate",
    Icon: Moon,
  },
  {
    value: "system",
    label: "System",
    caption: "Syncs with OS setting",
    Icon: Monitor,
  },
];

const DENSITY_OPTIONS: {
  value: TableDensity;
  label: string;
  description: string;
  Icon: typeof Rows3;
}[] = [
  {
    value: "comfortable",
    label: "Comfortable",
    description: "Generous row spacing for relaxed reading",
    Icon: Rows3,
  },
  {
    value: "compact",
    label: "Compact",
    description: "Higher row density for rapid queue triage",
    Icon: Rows4,
  },
];

function ThemePreviewThumbnail({ mode }: { mode: ThemePreference }) {
  if (mode === "light") {
    return (
      <div className="h-20 w-full rounded-lg border border-slate-200 bg-[#F8FAFC] p-2 flex gap-2 overflow-hidden">
        <div className="w-6 h-full rounded bg-white border border-slate-200/90 p-1 space-y-1 shrink-0">
          <div className="h-1.5 w-full rounded-xs bg-[#0364FF]" />
          <div className="h-1 w-3/4 rounded-xs bg-slate-200" />
          <div className="h-1 w-full rounded-xs bg-slate-200" />
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-full rounded bg-white border border-slate-200/90" />
          <div className="h-9 w-full rounded bg-white border border-slate-200/90 p-1.5 space-y-1">
            <div className="h-1.5 w-1/2 rounded-xs bg-slate-300" />
            <div className="h-1.5 w-3/4 rounded-xs bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === "dark") {
    return (
      <div className="h-20 w-full rounded-lg border border-slate-800 bg-[#090E1A] p-2 flex gap-2 overflow-hidden">
        <div className="w-6 h-full rounded bg-[#0B1120] border border-slate-800 p-1 space-y-1 shrink-0">
          <div className="h-1.5 w-full rounded-xs bg-[#0364FF]" />
          <div className="h-1 w-3/4 rounded-xs bg-slate-700" />
          <div className="h-1 w-full rounded-xs bg-slate-800" />
        </div>
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-full rounded bg-[#111827] border border-slate-800" />
          <div className="h-9 w-full rounded bg-[#111827] border border-slate-800 p-1.5 space-y-1">
            <div className="h-1.5 w-1/2 rounded-xs bg-slate-600" />
            <div className="h-1.5 w-3/4 rounded-xs bg-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  // System split preview
  return (
    <div className="h-20 w-full rounded-lg border border-border overflow-hidden grid grid-cols-2">
      <div className="bg-[#F8FAFC] p-2 space-y-1.5 border-r border-slate-200">
        <div className="h-2 w-8 rounded-xs bg-[#0364FF]" />
        <div className="h-9 w-full rounded bg-white border border-slate-200 p-1 space-y-1">
          <div className="h-1.5 w-3/4 rounded-xs bg-slate-300" />
          <div className="h-1.5 w-1/2 rounded-xs bg-slate-200" />
        </div>
      </div>
      <div className="bg-[#090E1A] p-2 space-y-1.5">
        <div className="h-2 w-8 rounded-xs bg-[#0364FF]" />
        <div className="h-9 w-full rounded bg-[#111827] border border-slate-800 p-1 space-y-1">
          <div className="h-1.5 w-3/4 rounded-xs bg-slate-600" />
          <div className="h-1.5 w-1/2 rounded-xs bg-slate-800" />
        </div>
      </div>
    </div>
  );
}

export function AppearancePreferencesCard() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { tableDensity, setTableDensity } = useUiPreferences();

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-6">
      {/* ─── Theme Mode Cards ─── */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Interface Theme
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Select how the BRDGR Admin Console renders across all workspaces.
            </p>
          </div>
          {theme === "system" && (
            <span className="text-[11px] font-medium text-muted-foreground capitalize">
              Active: {resolvedTheme}
            </span>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label="Interface theme"
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1"
        >
          {THEME_OPTIONS.map(({ value, label, caption, Icon }) => {
            const active = theme === value;

            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(value)}
                className={cn(
                  "group relative flex flex-col text-left rounded-xl border p-3 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0364FF]",
                  active
                    ? "border-[#0364FF] bg-[#0364FF]/[0.04] dark:bg-[#0364FF]/[0.10] ring-2 ring-[#0364FF]/15"
                    : "border-border hover:border-slate-300 dark:hover:border-slate-700 bg-card hover:bg-secondary/30"
                )}
              >
                <ThemePreviewThumbnail mode={value} />

                <div className="flex items-center justify-between gap-2 mt-3">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <Icon
                      className={cn(
                        "w-3.5 h-3.5",
                        active
                          ? "text-[#0364FF] dark:text-[#6FA6FF]"
                          : "text-muted-foreground"
                      )}
                    />
                    {label}
                  </span>

                  <span
                    className={cn(
                      "w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0",
                      active
                        ? "border-[#0364FF] bg-[#0364FF] text-white"
                        : "border-slate-300 dark:border-slate-700"
                    )}
                  >
                    {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </span>
                </div>

                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {caption}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Table Row Density ─── */}
      <div className="pt-6 border-t border-border/80 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Table Row Density
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Controls vertical row spacing across entity directories, queues, and
            audit tables.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Table row density"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
        >
          {DENSITY_OPTIONS.map(({ value, label, description, Icon }) => {
            const active = tableDensity === value;

            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTableDensity(value)}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                  active
                    ? "border-[#0364FF] bg-[#0364FF]/[0.04] dark:bg-[#0364FF]/[0.10] ring-2 ring-[#0364FF]/15"
                    : "border-border hover:border-slate-300 dark:hover:border-slate-700 bg-card hover:bg-secondary/30"
                )}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5",
                      active
                        ? "border-[#0364FF]/30 bg-[#0364FF]/10 text-[#0364FF] dark:text-[#6FA6FF]"
                        : "border-border bg-secondary/50 text-muted-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-foreground">
                      {label}
                    </p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                      {description}
                    </p>
                  </div>
                </div>

                <span
                  className={cn(
                    "w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0 mt-0.5",
                    active
                      ? "border-[#0364FF] bg-[#0364FF] text-white"
                      : "border-slate-300 dark:border-slate-700"
                  )}
                >
                  {active && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
