import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listPartners,
  listNormalPartners,
  listByopPartners,
  listUnmatchedPartners,
  getPartner,
  deletePartner,
} from "../api/partners.api";
import { usersQueryKeys } from "@features/users/hooks/use-users";
import { overviewQueryKeys } from "@features/overview/hooks/use-overview-metrics";

export const partnersQueryKeys = {
  all: ["admin", "partners"] as const,
  list: (
    scope: "all" | "normal" | "byop" | "unmatched",
    page: number,
    limit: number
  ) => ["admin", "partners", "list", scope, page, limit] as const,
  detail: (userId: string) => ["admin", "partners", "detail", userId] as const,
  eligibility: (userId: string, profileId = "") =>
    ["admin", "partners", "eligibility", userId, profileId] as const,
} as const;

export function usePartners(page = 1, limit = 20, enabled = true) {
  return useQuery({
    enabled,
    queryKey: partnersQueryKeys.list("all", page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listPartners(page, limit),
  });
}

export function useNormalPartners(page = 1, limit = 20, enabled = true) {
  return useQuery({
    enabled,
    queryKey: partnersQueryKeys.list("normal", page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listNormalPartners(page, limit),
  });
}

export const useBrdgrPartners = useNormalPartners;

export function useByopPartners(page = 1, limit = 20, enabled = true) {
  return useQuery({
    enabled,
    queryKey: partnersQueryKeys.list("byop", page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listByopPartners(page, limit),
  });
}

export function useUnmatchedPartners(page = 1, limit = 20, enabled = true) {
  return useQuery({
    enabled,
    queryKey: partnersQueryKeys.list("unmatched", page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listUnmatchedPartners(page, limit),
  });
}

export function usePartner(userId: string) {
  return useQuery({
    queryKey: partnersQueryKeys.detail(userId),
    enabled: Boolean(userId),
    queryFn: () => getPartner(userId),
  });
}

export function useDeletePartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (partnerUserId: string) => deletePartner(partnerUserId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: partnersQueryKeys.all });
      qc.invalidateQueries({ queryKey: usersQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success("Partner removed successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
