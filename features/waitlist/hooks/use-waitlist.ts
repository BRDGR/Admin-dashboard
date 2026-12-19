import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { listWaitlistEntries } from "../api/waitlist.api";
import type { WaitlistEntry } from "../types/waitlist.types";

export const waitlistQueryKeys = {
  all: ["admin", "waitlist"] as const,
} as const;

export function useWaitlist() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const {
    data: entries = [],
    isLoading,
    isFetching,
    refetch,
  } = useQuery<WaitlistEntry[]>({
    queryKey: waitlistQueryKeys.all,
    queryFn: listWaitlistEntries,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((e) => {
      const matchSearch =
        !q ||
        e.fullName.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.company.toLowerCase().includes(q);
      const matchStatus = statusFilter === "all" || e.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [entries, search, statusFilter]);

  const stats = useMemo(
    () => ({
      total: entries.length,
      pending: entries.filter((e) => e.status === "pending").length,
      approved: entries.filter((e) => e.status === "approved").length,
      rejected: entries.filter((e) => e.status === "rejected").length,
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
