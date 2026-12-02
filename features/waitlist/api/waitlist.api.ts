import { apiRequest } from "@http/api-client";
import type { WaitlistEntry } from "../types/waitlist.types";

const WAITLIST_HTTP_ENDPOINT = "/api/waitlist";

/** GET /api/waitlist (HTTP adapter route) */
export async function listWaitlistEntries(): Promise<WaitlistEntry[]> {
  const res = await apiRequest<{
    success?: boolean;
    data?: WaitlistEntry[] | null;
    error?: string | null;
  }>(WAITLIST_HTTP_ENDPOINT, { localRoute: true });

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(
      res.data?.error ?? res.error ?? "Failed to load waitlist entries"
    );
  }

  return Array.isArray(res.data?.data) ? res.data.data : [];
}
