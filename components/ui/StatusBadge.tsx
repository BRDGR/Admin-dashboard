"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type BadgeTone =
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "purple"
  | "neutral";

export interface StatusBadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  size?: "sm" | "md";
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  brand:
    "bg-[#0364FF]/10 text-[#0364FF] border-[#0364FF]/20 dark:bg-[#0364FF]/18 dark:text-[#6FA6FF] dark:border-[#0364FF]/30",
  success:
    "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25",
  warning:
    "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25",
  danger:
    "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/25",
  purple:
    "bg-indigo-500/10 text-indigo-700 border-indigo-500/20 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/25",
  neutral:
    "bg-slate-500/10 text-slate-700 border-slate-500/20 dark:bg-slate-400/12 dark:text-slate-300 dark:border-slate-400/20",
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  brand: "bg-[#0364FF] dark:bg-[#6FA6FF]",
  success: "bg-emerald-500 dark:bg-emerald-400",
  warning: "bg-amber-500 dark:bg-amber-400",
  danger: "bg-rose-500 dark:bg-rose-400",
  purple: "bg-indigo-500 dark:bg-indigo-400",
  neutral: "bg-slate-400 dark:bg-slate-500",
};

export function StatusBadge({
  tone = "neutral",
  dot = false,
  size = "sm",
  children,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold whitespace-nowrap",
        size === "sm" ? "px-2.5 py-0.5 text-[11px]" : "px-3 py-1 text-xs",
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("w-1.5 h-1.5 rounded-full shrink-0", DOT_CLASSES[tone])}
        />
      )}
      {children}
    </span>
  );
}
