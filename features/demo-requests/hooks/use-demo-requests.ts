import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { listDemoRequests } from "../api/demo-requests.api";
import type { DemoRequest } from "../types/demo-requests.types";

export const demoRequestsQueryKeys = {
  all: ["admin", "demo-requests"] as const,
} as const;

export function useDemoRequests() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const {
    data: entries = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery<DemoRequest[]>({
    queryKey: demoRequestsQueryKeys.all,
    queryFn: listDemoRequests,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      const matchSearch =
        !q ||
        e.email.toLowerCase().includes(q) ||
        e.companyName.toLowerCase().includes(q) ||
        e.companyType.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || e.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [entries, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: entries.length,
      pending_schedule: entries.filter((e) => e.status === "pending_schedule")
        .length,
      scheduled: entries.filter((e) => e.status === "scheduled").length,
      completed: entries.filter((e) => e.status === "completed").length,
    }),
    [entries]
  );

  return {
    entries,
    filtered,
    stats,
    isLoading,
    isFetching,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    refetch,
  };
}
