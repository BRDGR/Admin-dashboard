"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EntityIdentityCellProps {
  name?: string | null;
  subtitle?: ReactNode;
  avatarUrl?: string | null;
  initials?: string;
  size?: "sm" | "md";
  className?: string;
}

function computeInitials(name?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function EntityIdentityCell({
  name,
  subtitle,
  avatarUrl,
  initials,
  size = "md",
  className,
}: EntityIdentityCellProps) {
  const safeName = (name ?? "").trim() || "Unknown";
  const resolvedInitials = initials ?? computeInitials(safeName);

  return (
    <div className={cn("flex items-center gap-3 min-w-0", className)}>
      <div
        className={cn(
          "rounded-xl border border-border/80 bg-[#0364FF]/[0.08] dark:bg-[#0364FF]/[0.16] text-[#0364FF] dark:text-[#6FA6FF] font-bold flex items-center justify-center overflow-hidden shrink-0",
          size === "sm" ? "w-8 h-8 text-[11px]" : "w-9 h-9 text-xs"
        )}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={safeName}
            className="w-full h-full object-cover"
          />
        ) : (
          <span>{resolvedInitials}</span>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-[13px] font-semibold text-foreground truncate">
          {safeName}
        </p>
        {subtitle && (
          <div className="text-xs text-muted-foreground truncate mt-0.5">
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
}
