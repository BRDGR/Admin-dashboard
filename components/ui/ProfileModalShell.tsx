"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ProfileModalTab<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

export interface ProfileModalShellProps<T extends string = string> {
  open: boolean;
  onClose: () => void;
  onBack?: () => void;
  header: ReactNode;
  tabs?: ProfileModalTab<T>[];
  activeTab?: T;
  onTabChange?: (tab: T) => void;
  footer?: ReactNode;
  children: ReactNode;
}

export function ProfileModalShell<T extends string = string>({
  open,
  onClose,
  onBack,
  header,
  tabs,
  activeTab,
  onTabChange,
  footer,
  children,
}: ProfileModalShellProps<T>) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };

    // Capture phase so Escape closes this modal before an underlying SlideOverDrawer
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 sm:p-6">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-4xl max-h-[88vh] rounded-2xl border border-border bg-card text-card-foreground shadow-2xl flex flex-col overflow-hidden"
      >
        {/* ─── Top Profile Banner Header ─── */}
        <div className="px-6 pt-5 pb-4 border-b border-border bg-secondary/20 shrink-0 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Go back to previous profile"
                  className="mt-1 inline-flex items-center justify-center w-8 h-8 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="min-w-0 flex-1">{header}</div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close entity profile"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {tabs && tabs.length > 0 && onTabChange && (
            <div
              role="tablist"
              className="flex items-center gap-1 -mb-4 pt-1 overflow-x-auto"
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
                      "relative inline-flex items-center gap-1.5 px-3.5 pb-3 pt-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer",
                      active
                        ? "text-[#0364FF] dark:text-[#6FA6FF]"
                        : "text-muted-foreground hover:text-foreground"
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
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2 bottom-0 h-[2px] rounded-t-full bg-[#0364FF]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ─── Scrollable Profile Content ─── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {children}
        </div>

        {/* ─── Optional Footer ─── */}
        {footer && (
          <div className="px-6 py-3.5 border-t border-border bg-secondary/25 shrink-0 flex items-center justify-between gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
