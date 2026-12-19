"use client";

import { Tooltip } from "./Tooltip";
import { cn, safeFormatDate } from "@/lib/utils";

export interface DateTimeCellProps {
  value?: string | number | Date | null;
  includeTime?: boolean;
  fallback?: string;
  className?: string;
}

export function DateTimeCell({
  value,
  includeTime = false,
  fallback = "—",
  className,
}: DateTimeCellProps) {
  if (!value) {
    return <span className={cn("text-muted-foreground", className)}>{fallback}</span>;
  }

  const parsed =
    typeof value === "string" || typeof value === "number"
      ? new Date(value)
      : value;

  if (Number.isNaN(parsed.getTime())) {
    return <span className={cn("text-muted-foreground", className)}>{fallback}</span>;
  }

  const formatted = safeFormatDate(
    parsed,
    includeTime ? "MMM d, yyyy · HH:mm" : "MMM d, yyyy",
    fallback
  );
  const utcTooltip = `${parsed.toISOString().replace("T", " ").slice(0, 19)} UTC`;

  return (
    <Tooltip content={utcTooltip} side="top" offset={8}>
      <time
        dateTime={parsed.toISOString()}
        className={cn("tabular-nums text-foreground", className)}
      >
        {formatted}
      </time>
    </Tooltip>
  );
}
