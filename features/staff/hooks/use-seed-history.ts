import { useQuery } from "@tanstack/react-query";
import { listSeedHistory } from "../api/seed-history.api";

export const seedHistoryQueryKeys = {
  all: ["admin", "seed-history"] as const,
} as const;

export function useSeedHistory(enabled = true) {
  return useQuery({
    queryKey: seedHistoryQueryKeys.all,
    enabled,
    queryFn: listSeedHistory,
  });
}
