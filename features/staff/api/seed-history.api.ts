import { apiRequest } from "@http/api-client";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type {
  SeedHistoryResponse,
  SeedHistoryRecord,
} from "../types/seed-history.types";

const SEED_HISTORY_ENDPOINT = "/admins/seed-history";

/** GET /admins/seed-history */
export async function listSeedHistory(): Promise<SeedHistoryResponse> {
  const res = await apiRequest<ApiEnvelope<SeedHistoryResponse>>(
    SEED_HISTORY_ENDPOINT
  );

  if (!res.ok || res.error) {
    throw new Error(res.error ?? "Failed to load seed history");
  }

  const raw = res.data?.data as
    | SeedHistoryResponse
    | { seeds?: SeedHistoryRecord[]; records?: SeedHistoryRecord[] }
    | undefined;

  const history =
    (raw && "history" in raw && Array.isArray(raw.history)
      ? raw.history
      : undefined) ??
    (raw && "seeds" in raw && Array.isArray(raw.seeds) ? raw.seeds : undefined) ??
    (raw && "records" in raw && Array.isArray(raw.records)
      ? raw.records
      : undefined) ??
    [];

  return {
    history,
    pagination: raw && "pagination" in raw ? raw.pagination : undefined,
  };
}
