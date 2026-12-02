"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterTabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

export interface FilterToolbarProps<T extends string = string> {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  tabs?: FilterTabOption<T>[];
  activeTab?: T;
  onTabChange?: (tab: T) => void;
  rightSlot?: ReactNode;
  className?: string;
}

export function FilterToolbar<T extends string = string>({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search…",
  tabs,
  activeTab,
  onTabChange,
  rightSlot,
  className,
}: FilterToolbarProps<T>) {
  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-center justify-between gap-3",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
        {onSearchChange !== undefined && (
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchValue ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-9 pl-9 pr-8 rounded-xl border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-[#0364FF] focus:ring-2 focus:ring-[#0364FF]/15 transition-all"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {tabs && tabs.length > 0 && onTabChange && (
          <div
            role="tablist"
            className="inline-flex items-center p-1 rounded-xl border border-border bg-secondary/60 dark:bg-slate-900/70 overflow-x-auto max-w-full"
          >
            {tabs.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer",
                    active
                      ? "bg-card text-foreground shadow-2xs border border-border/80"
                      : "text-muted-foreground hover:text-foreground border border-transparent"
                  )}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={cn(
                        "px-1.5 py-0.2 rounded-md text-[10px] tabular-nums",
                        active
                          ? "bg-[#0364FF]/12 text-[#0364FF] dark:text-[#6FA6FF]"
                          : "bg-secondary text-muted-foreground"
                      )}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {rightSlot && (
        <div className="flex items-center gap-2 shrink-0">{rightSlot}</div>
      )}
    </div>
  );
}
