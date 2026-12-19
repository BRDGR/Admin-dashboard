"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { Tooltip } from "./Tooltip";
import { cn } from "@/lib/utils";

export interface SlideOverDrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  width?: "md" | "lg";
  footer?: ReactNode;
  children: ReactNode;
}

export function SlideOverDrawer({
  open,
  onClose,
  title,
  subtitle,
  badge,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  width = "md",
  footer,
  children,
}: SlideOverDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (!isEditable && e.key === "ArrowUp" && hasPrev && onPrev) {
        e.preventDefault();
        onPrev();
      } else if (!isEditable && e.key === "ArrowDown" && hasNext && onNext) {
        e.preventDefault();
        onNext();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-2xs"
      />

      <aside
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative z-10 h-full w-full bg-card text-card-foreground border-l border-border shadow-2xl flex flex-col overflow-hidden",
          width === "lg" ? "max-w-xl" : "max-w-[460px]"
        )}
      >
        {/* ─── Sticky Drawer Header ─── */}
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-border shrink-0">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-foreground tracking-tight truncate">
                {title}
              </h2>
              {badge}
            </div>
            {subtitle && (
              <div className="text-xs text-muted-foreground truncate">
                {subtitle}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {(onPrev || onNext) && (
              <div className="inline-flex items-center rounded-lg border border-border bg-secondary/40 p-0.5 mr-1">
                <Tooltip content="Previous row (↑)" side="bottom">
                  <button
                    type="button"
                    disabled={!hasPrev}
                    onClick={onPrev}
                    aria-label="Previous record"
                    className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip content="Next row (↓)" side="bottom">
                  <button
                    type="button"
                    disabled={!hasNext}
                    onClick={onNext}
                    aria-label="Next record"
                    className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-card disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ─── Scrollable Body ─── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {children}
        </div>

        {/* ─── Optional Sticky Action Footer ─── */}
        {footer && (
          <div className="px-6 py-3.5 border-t border-border bg-secondary/25 shrink-0 flex items-center justify-end gap-2.5">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body
  );
}
