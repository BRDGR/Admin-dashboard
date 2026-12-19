import { useQuery } from "@tanstack/react-query";
import { getByopAnalytics } from "../api/byop-analytics.api";
import { byopQueryKeys } from "./use-byop-relationships";

export function useByopAnalytics() {
  return useQuery({
    queryKey: byopQueryKeys.analytics(),
    queryFn: getByopAnalytics,
  });
}
