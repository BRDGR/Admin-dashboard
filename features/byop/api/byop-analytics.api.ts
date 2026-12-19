import { apiRequest } from "@http/api-client";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type { ByopAnalytics } from "../types/byop.types";

const BYOP_ANALYTICS_ENDPOINT = "/admin/byop/analytics";

/** GET /admin/byop/analytics */
export async function getByopAnalytics(): Promise<ByopAnalytics> {
  const res = await apiRequest<ApiEnvelope<ByopAnalytics>>(
    BYOP_ANALYTICS_ENDPOINT
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load BYOP analytics");
  }

  return (
    res.data?.data ?? {
      totalRelationships: 0,
      activePartners: 0,
      linkedOrganizations: 0,
    }
  );
}
