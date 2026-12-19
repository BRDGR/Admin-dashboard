import { useQuery } from "@tanstack/react-query";
import { fetchOverviewMetrics } from "../api/overview-metrics.api";
import type { OverviewMetricsData } from "../types/overview.types";

export const overviewQueryKeys = {
  all: ["admin", "overview"] as const,
  metrics: () => ["admin", "overview", "metrics"] as const,
} as const;

export function useOverviewMetrics(enabled = true) {
  return useQuery<OverviewMetricsData>({
    queryKey: overviewQueryKeys.metrics(),
    enabled,
    staleTime: 30_000,
    queryFn: fetchOverviewMetrics,
  });
}
