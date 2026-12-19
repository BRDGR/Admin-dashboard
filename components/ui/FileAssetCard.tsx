"use client";

import {
  ExternalLink,
  Eye,
  FileCheck2,
  FileImage,
  FileText,
  Film,
  Link2,
} from "lucide-react";
import { DateTimeCell } from "./DateTimeCell";
import { StatusBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";

export type AssetKind = "pdf" | "image" | "video" | "link" | "document";

export function inferAssetKind(url?: string, fileName?: string): AssetKind {
  const probe = `${fileName ?? ""} ${url ?? ""}`.toLowerCase();
  if (/\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i.test(probe)) return "image";
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(probe)) return "video";
  if (/\.pdf(\?|$)/i.test(probe)) return "pdf";
  if (url && !fileName) return "link";
  return "document";
}

export interface FileAssetCardProps {
  title: string;
  fileName?: string;
  url?: string;
  metaText?: string;
  uploadedAt?: string | null;
  kind?: AssetKind;
  onPreview?: () => void;
  className?: string;
}

export function FileAssetCard({
  title,
  fileName,
  url,
  metaText,
  uploadedAt,
  kind,
  onPreview,
  className,
}: FileAssetCardProps) {
  const resolvedKind = kind ?? inferAssetKind(url, fileName);
  const canPreviewInline =
    Boolean(url) &&
    Boolean(onPreview) &&
    (resolvedKind === "image" ||
      resolvedKind === "pdf" ||
      resolvedKind === "video");

  const Icon =
    resolvedKind === "image"
      ? FileImage
      : resolvedKind === "video"
      ? Film
      : resolvedKind === "pdf"
      ? FileText
      : resolvedKind === "link"
      ? Link2
      : FileCheck2;

  const badgeLabel =
    resolvedKind === "image"
      ? "IMAGE"
      : resolvedKind === "video"
      ? "VIDEO"
      : resolvedKind === "pdf"
      ? "PDF"
      : resolvedKind === "link"
      ? "LINK"
      : "FILE";

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-3.5 flex items-center justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors",
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg border border-border bg-secondary/50 text-[#0364FF] dark:text-[#6FA6FF] flex items-center justify-center shrink-0 mt-0.5">
          <Icon className="w-4 h-4" />
        </div>

        <div className="min-w-0 space-y-0.5">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-xs font-semibold text-foreground truncate">
              {title}
            </p>
            <StatusBadge tone="neutral">{badgeLabel}</StatusBadge>
          </div>

          {fileName && (
            <p className="text-[11px] font-mono text-muted-foreground truncate">
              {fileName}
            </p>
          )}

          {metaText && (
            <p className="text-[11px] text-muted-foreground truncate">
              {metaText}
            </p>
          )}

          {uploadedAt && (
            <div className="text-[11px] text-muted-foreground">
              Uploaded <DateTimeCell value={uploadedAt} includeTime />
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {canPreviewInline && (
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-secondary/40 hover:bg-secondary text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            Preview
          </button>
        )}

        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-border bg-card hover:bg-secondary/60 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] transition-colors"
          >
            Open
            <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <span className="text-[11px] text-muted-foreground italic px-2">
            No file URL
          </span>
        )}
      </div>
    </div>
  );
}
