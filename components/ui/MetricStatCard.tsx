"use client";

import type { ReactNode } from "react";
import { HelpCircle } from "lucide-react";
import { Tooltip } from "./Tooltip";
import { cn } from "@/lib/utils";

export interface MetricStatCardProps {
  label: string;
  value: ReactNode;
  sublabel?: ReactNode;
  tooltip?: string;
  icon?: ReactNode;
  isLoading?: boolean;
  className?: string;
}

export function MetricStatCard({
  label,
  value,
  sublabel,
  tooltip,
  icon,
  isLoading = false,
  className,
}: MetricStatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card px-5 py-4 shadow-2xs flex items-start justify-between gap-4",
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-xs font-semibold text-muted-foreground truncate">
            {label}
          </p>
          {tooltip && (
            <Tooltip content={tooltip} side="top">
              <HelpCircle className="w-3.5 h-3.5 text-muted-foreground/70 hover:text-foreground transition-colors cursor-help shrink-0" />
            </Tooltip>
          )}
        </div>

        {isLoading ? (
          <div className="h-7 w-20 rounded-lg bg-secondary animate-pulse" />
        ) : (
          <div className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
            {value}
          </div>
        )}

        {sublabel && (
          <div className="text-[11px] text-muted-foreground truncate">
            {sublabel}
          </div>
        )}
      </div>

      {icon && (
        <div className="w-9 h-9 rounded-xl border border-border/80 bg-secondary/50 text-muted-foreground flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}
    </div>
  );
}
