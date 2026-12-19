"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface CopyableCodeProps {
  value: string;
  displayValue?: string;
  truncate?: boolean;
  maxChars?: number;
  mono?: boolean;
  label?: string;
  className?: string;
}

export function CopyableCode({
  value,
  displayValue,
  truncate = false,
  maxChars = 14,
  mono = true,
  label = "Value",
  className,
}: CopyableCodeProps) {
  const [copied, setCopied] = useState(false);

  if (!value) {
    return <span className="text-muted-foreground">—</span>;
  }

  const shown =
    displayValue ??
    (truncate && value.length > maxChars
      ? `${value.slice(0, Math.max(6, maxChars - 4))}…${value.slice(-4)}`
      : value);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Unable to copy to clipboard");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`Click to copy: ${value}`}
      className={cn(
        "group/copy inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-border/80 bg-secondary/50 hover:bg-secondary text-xs text-foreground transition-colors cursor-pointer max-w-full",
        mono && "font-mono text-[11.5px]",
        className
      )}
    >
      <span className="truncate">{shown}</span>
      {copied ? (
        <Check className="w-3 h-3 text-emerald-500 shrink-0" />
      ) : (
        <Copy className="w-3 h-3 text-muted-foreground group-hover/copy:text-foreground shrink-0 transition-colors" />
      )}
    </button>
  );
}
