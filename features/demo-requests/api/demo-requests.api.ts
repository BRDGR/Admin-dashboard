import { apiRequest } from "@http/api-client";
import type { DemoRequest } from "../types/demo-requests.types";

const DEMO_REQUESTS_HTTP_ENDPOINT = "/api/demo";

/** GET /api/demo (HTTP adapter route) */
export async function listDemoRequests(): Promise<DemoRequest[]> {
  const res = await apiRequest<{
    success?: boolean;
    data?: DemoRequest[] | null;
    error?: string | null;
  }>(DEMO_REQUESTS_HTTP_ENDPOINT, { localRoute: true });

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.error ?? res.error ?? "Failed to load demo requests"
    );
  }

  return Array.isArray(res.data?.data) ? res.data.data : [];
}
