"use client";

import { useState } from "react";
import { Button } from "@ui/Button";
import { CopyableCode } from "@ui/CopyableCode";
import { DateTimeCell } from "@ui/DateTimeCell";
import { EntityIdentityCell } from "@ui/EntityIdentityCell";
import { FileAssetCard } from "@ui/FileAssetCard";
import {
  MediaLightboxModal,
  type MediaLightboxAsset,
} from "@ui/MediaLightboxModal";
import { SlideOverDrawer } from "@ui/SlideOverDrawer";
import { useCampaignSharedMaterial } from "../hooks/use-campaign-materials";
import { formatBytes } from "../components/campaign-status";
import type { CampaignMaterialShare } from "../types/campaigns.types";

export interface MaterialShareDrawerProps {
  campaignId: string;
  summaryShare: CampaignMaterialShare | null;
  onClose: () => void;
}

export function MaterialShareDrawer({
  campaignId,
  summaryShare,
  onClose,
}: MaterialShareDrawerProps) {
  const [previewAsset, setPreviewAsset] = useState<MediaLightboxAsset | null>(
    null
  );

  const lookupShareId = summaryShare?.shareId ?? summaryShare?.id ?? "";
  const { data: detailData, isFetching } = useCampaignSharedMaterial(
    campaignId,
    lookupShareId
  );

  const share = detailData?.share
    ? {
        ...summaryShare,
        ...detailData.share,
        normalizedAssets:
          detailData.share.normalizedAssets &&
          detailData.share.normalizedAssets.length > 0
            ? detailData.share.normalizedAssets
            : summaryShare?.normalizedAssets,
      }
    : summaryShare;

  const assets = share?.normalizedAssets ?? [];
  const sharerName = share?.sharedBy
    ? `${share.sharedBy.firstName ?? ""} ${share.sharedBy.lastName ?? ""}`.trim() ||
      share.sharedBy.email ||
      "Client User"
    : null;

  return (
    <>
      <SlideOverDrawer
        open={Boolean(summaryShare)}
        onClose={onClose}
        width="lg"
        title={share?.title || "Shared Creative Bundle"}
        subtitle={`${assets.length} file${assets.length === 1 ? "" : "s"}`}
        footer={
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        }
      >
        {!share && isFetching ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-20 rounded-2xl bg-secondary" />
            <div className="h-32 rounded-2xl bg-secondary" />
          </div>
        ) : !share ? null : (
          <>
            {/* ─── Bundle Context Card ─── */}
            <div className="rounded-2xl border border-border bg-secondary/25 p-4 space-y-3">
              {sharerName && (
                <EntityIdentityCell
                  size="sm"
                  name={sharerName}
                  subtitle={share.sharedBy?.email}
                />
              )}

              {(share.description || share.notes) && (
                <p className="text-xs text-foreground leading-relaxed pt-2 border-t border-border/70">
                  {share.description || share.notes}
                </p>
              )}

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-border/70 text-xs">
                <CopyableCode
                  value={lookupShareId}
                  truncate
                  maxChars={18}
                  label="Share ID"
                />
                {share.createdAt && (
                  <DateTimeCell
                    value={share.createdAt}
                    includeTime
                    className="text-xs text-muted-foreground"
                  />
                )}
              </div>
            </div>

            {/* ─── Uploaded Files & Lightbox Trigger ─── */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Creative Assets ({assets.length})
              </h3>

              {assets.length === 0 ? (
                <div className="rounded-xl border border-border bg-secondary/20 px-4 py-6 text-center text-xs text-muted-foreground">
                  No media files were attached to this bundle.
                </div>
              ) : (
                <div className="space-y-2">
                  {assets.map((asset) => {
                    const sizeLabel = formatBytes(asset.sizeBytes);
                    const metaText = [asset.mimeType, sizeLabel]
                      .filter(Boolean)
                      .join(" · ");

                    return (
                      <FileAssetCard
                        key={asset.id}
                        title={asset.name}
                        metaText={metaText || undefined}
                        url={asset.url || undefined}
                        kind={
                          asset.mediaKind === "image"
                            ? "image"
                            : asset.mediaKind === "video"
                            ? "video"
                            : undefined
                        }
                        onPreview={
                          asset.url
                            ? () =>
                                setPreviewAsset({
                                  title: asset.name,
                                  fileName: asset.mimeType,
                                  url: asset.url,
                                  kind:
                                    asset.mediaKind === "image"
                                      ? "image"
                                      : asset.mediaKind === "video"
                                      ? "video"
                                      : undefined,
                                })
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </SlideOverDrawer>

      <MediaLightboxModal
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </>
  );
}
