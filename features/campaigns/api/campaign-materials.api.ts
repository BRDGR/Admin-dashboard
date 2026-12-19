import { apiRequest } from "@http/api-client";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  CampaignMaterialsResponse,
  CampaignSharedMaterialResponse,
  CampaignMaterialShare,
  CampaignMaterialFile,
  NormalizedMaterialAsset,
} from "../types/campaigns.types";

const CAMPAIGN_MATERIALS_ENDPOINTS = {
  LIST: (campaignId: string) =>
    `/admin/campaigns/${encodeURIComponent(campaignId)}/materials`,
  SHARED_DETAIL: (campaignId: string, shareId: string) =>
    `/admin/campaigns/${encodeURIComponent(
      campaignId
    )}/materials/${encodeURIComponent(shareId)}`,
} as const;

function detectMediaKind(
  mimeOrFormat: string,
  url: string
): "image" | "video" | "document" {
  const lower = `${mimeOrFormat} ${url}`.toLowerCase();
  if (
    lower.includes("image/") ||
    /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/.test(lower)
  ) {
    return "image";
  }
  if (lower.includes("video/") || /\.(mp4|webm|mov|m4v)(\?|$)/.test(lower)) {
    return "video";
  }
  return "document";
}

function normalizeAsset(
  file: CampaignMaterialFile,
  idx: number
): NormalizedMaterialAsset {
  const mime =
    file.mimeType ?? file.type ?? file.format ?? "application/octet-stream";
  const rawSize = file.size ?? file.fileSize;
  const parsedSize =
    typeof rawSize === "number"
      ? rawSize
      : typeof rawSize === "string" && !Number.isNaN(Number(rawSize))
      ? Number(rawSize)
      : null;

  return {
    id: file.id ?? file.publicId ?? `asset-${idx}`,
    name: file.fileName ?? file.name ?? `Creative Asset ${idx + 1}`,
    url: file.url,
    mimeType: mime,
    mediaKind: detectMediaKind(mime, file.url),
    sizeBytes: parsedSize,
    thumbnailUrl: file.thumbnailUrl ?? null,
  };
}

function normalizeShareBundle(
  bundle: CampaignMaterialShare,
  idx: number
): CampaignMaterialShare {
  const rawFiles = [
    ...(Array.isArray(bundle.files) ? bundle.files : []),
    ...(Array.isArray(bundle.assets) ? bundle.assets : []),
  ];

  return {
    ...bundle,
    id: bundle.id ?? bundle.shareId ?? `share-${idx}`,
    normalizedAssets: rawFiles.map(normalizeAsset),
  };
}

/** GET /admin/campaigns/{campaignId}/materials */
export async function listCampaignMaterials(
  campaignId: string
): Promise<CampaignMaterialsResponse> {
  const res = await apiRequest<
    ApiEnvelope<{
      materials?: CampaignMaterialShare[];
      shares?: CampaignMaterialShare[];
    }>
  >(CAMPAIGN_MATERIALS_ENDPOINTS.LIST(campaignId), { silent404: true });

  if (!res.ok || !res.data?.data) {
    return { shares: [], materials: [] };
  }

  const rawList = res.data.data.shares ?? res.data.data.materials ?? [];
  const shares = rawList.map(normalizeShareBundle);
  return {
    shares,
    materials: shares,
  };
}

/** GET /admin/campaigns/{campaignId}/materials/{shareId} */
export async function getCampaignSharedMaterial(
  campaignId: string,
  shareId: string
): Promise<CampaignSharedMaterialResponse> {
  const res = await apiRequest<
    ApiEnvelope<{
      share?: CampaignMaterialShare;
      material?: CampaignMaterialShare;
    }>
  >(CAMPAIGN_MATERIALS_ENDPOINTS.SHARED_DETAIL(campaignId, shareId));

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load shared campaign material");
  }

  const raw = res.data?.data;
  const candidate =
    raw?.share ??
    raw?.material ??
    (raw && "id" in raw ? (raw as unknown as CampaignMaterialShare) : null);

  return {
    share: candidate ? normalizeShareBundle(candidate, 0) : null,
  };
}
