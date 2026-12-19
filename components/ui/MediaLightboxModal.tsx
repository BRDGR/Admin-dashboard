"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, X, ZoomIn, ZoomOut } from "lucide-react";
import { inferAssetKind, type AssetKind } from "./FileAssetCard";
import { cn } from "@/lib/utils";

export interface MediaLightboxAsset {
  title: string;
  fileName?: string;
  url: string;
  kind?: AssetKind;
}

export interface MediaLightboxModalProps {
  asset: MediaLightboxAsset | null;
  onClose: () => void;
}

export function MediaLightboxModal({
  asset,
  onClose,
}: MediaLightboxModalProps) {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!asset) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [asset, onClose]);

  if (!asset || typeof document === "undefined") return null;

  const kind = asset.kind ?? inferAssetKind(asset.url, asset.fileName);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex flex-col bg-slate-950/85 backdrop-blur-sm">
      {/* ─── Lightbox Header Bar ─── */}
      <div className="h-14 px-4 sm:px-6 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4 shrink-0 text-white">
        <div className="min-w-0">
          <p className="text-sm font-bold truncate">{asset.title}</p>
          {asset.fileName && (
            <p className="text-[11px] font-mono text-slate-400 truncate">
              {asset.fileName}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {kind === "image" && (
            <button
              type="button"
              onClick={() => setZoomed((prev) => !prev)}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              {zoomed ? (
                <>
                  <ZoomOut className="w-3.5 h-3.5" />
                  Fit
                </>
              ) : (
                <>
                  <ZoomIn className="w-3.5 h-3.5" />
                  Zoom
                </>
              )}
            </button>
          )}

          <a
            href={asset.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-colors"
          >
            Open Original
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => {
              setZoomed(false);
              onClose();
            }}
            aria-label="Close document preview"
            className="w-8 h-8 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ─── Media Stage ─── */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setZoomed(false);
            onClose();
          }
        }}
        className="flex-1 overflow-auto flex items-center justify-center p-4 sm:p-8"
      >
        {kind === "pdf" ? (
          <iframe
            src={asset.url}
            title={asset.title}
            className="w-full max-w-5xl h-full min-h-[75vh] rounded-xl border border-slate-800 bg-white shadow-2xl"
          />
        ) : kind === "video" ? (
          <video
            src={asset.url}
            controls
            autoPlay
            className="max-w-full max-h-[82vh] rounded-xl border border-slate-800 bg-black shadow-2xl"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={asset.url}
            alt={asset.title}
            className={cn(
              "rounded-xl shadow-2xl transition-transform duration-200",
              zoomed
                ? "max-w-none scale-125 cursor-zoom-out"
                : "max-w-full max-h-[82vh] object-contain cursor-zoom-in"
            )}
            onClick={() => setZoomed((prev) => !prev)}
          />
        )}
      </div>
    </div>,
    document.body
  );
}
