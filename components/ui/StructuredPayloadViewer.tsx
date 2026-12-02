"use client";

import { useState } from "react";
import { Check, Code2, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface StructuredPayloadViewerProps {
  title?: string;
  data?: Record<string, unknown> | null;
  emptyText?: string;
  className?: string;
}

function renderValue(val: unknown): string {
  if (val === null || val === undefined) return "—";
  if (typeof val === "boolean") return val ? "true" : "false";
  if (typeof val === "string" || typeof val === "number") return String(val);
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export function StructuredPayloadViewer({
  title = "Metadata",
  data,
  emptyText = "No additional metadata recorded.",
  className,
}: StructuredPayloadViewerProps) {
  const [rawMode, setRawMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const entries = data ? Object.entries(data) : [];

  const handleCopyJson = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopied(true);
      toast.success("JSON payload copied");
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy JSON");
    }
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-secondary/25 overflow-hidden",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-border/70 bg-secondary/40">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
          {title}
        </span>

        {entries.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRawMode((prev) => !prev)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
            >
              <Code2 className="w-3 h-3" />
              {rawMode ? "Fields" : "JSON"}
            </button>

            <button
              type="button"
              onClick={handleCopyJson}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3 h-3 text-emerald-500" />
              ) : (
                <Copy className="w-3 h-3" />
              )}
              Copy
            </button>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="px-3.5 py-4 text-xs text-muted-foreground">{emptyText}</p>
      ) : rawMode ? (
        <pre className="p-3.5 text-[11.5px] font-mono text-foreground overflow-x-auto leading-relaxed">
          {JSON.stringify(data, null, 2)}
        </pre>
      ) : (
        <dl className="divide-y divide-border/60">
          {entries.map(([key, val]) => (
            <div
              key={key}
              className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-3 px-3.5 py-2.5 text-xs"
            >
              <dt className="font-mono text-[11.5px] text-muted-foreground truncate">
                {key}
              </dt>
              <dd className="sm:col-span-2 font-medium text-foreground break-words">
                {renderValue(val)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
