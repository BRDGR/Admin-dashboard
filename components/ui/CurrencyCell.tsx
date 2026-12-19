"use client";

import { cn } from "@/lib/utils";

export interface CurrencyCellProps {
  amount?: number | string | null;
  currency?: string | null;
  fallback?: string;
  compact?: boolean;
  className?: string;
}

export function CurrencyCell({
  amount,
  currency = "USD",
  fallback = "—",
  compact = false,
  className,
}: CurrencyCellProps) {
  if (amount === null || amount === undefined || amount === "") {
    return (
      <span className={cn("text-muted-foreground", className)}>{fallback}</span>
    );
  }

  const numeric = typeof amount === "number" ? amount : Number(amount);
  if (Number.isNaN(numeric)) {
    return (
      <span className={cn("text-muted-foreground", className)}>{fallback}</span>
    );
  }

  const normalizedCode = (currency || "USD").toUpperCase();
  const formatted = compact
    ? new Intl.NumberFormat("en-US", {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(numeric)
    : numeric.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

  return (
    <span
      className={cn(
        "tabular-nums font-semibold text-foreground whitespace-nowrap",
        className
      )}
    >
      <span className="text-[11px] font-medium text-muted-foreground mr-1">
        {normalizedCode}
      </span>
      {formatted}
    </span>
  );
}
