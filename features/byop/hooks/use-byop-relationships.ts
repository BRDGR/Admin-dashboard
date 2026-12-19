import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listByopRelationships,
  getByopRelationship,
  inviteByopPartner,
  cleanupExpiredByopInvitations,
} from "../api/byop-relationships.api";
import { inviteCodesQueryKeys } from "./use-invite-codes";
import type { AdminByopInvitePayload } from "../types/byop.types";

export const byopQueryKeys = {
  all: ["admin", "byop"] as const,
  analytics: () => ["admin", "byop", "analytics"] as const,
  relationships: (
    page: number,
    limit: number,
    search = "",
    clientOrgId = ""
  ) =>
    [
      "admin",
      "byop",
      "relationships",
      page,
      limit,
      search,
      clientOrgId,
    ] as const,
  relationshipDetail: (relationshipId: string) =>
    ["admin", "byop", "relationship-detail", relationshipId] as const,
} as const;

export function useByopRelationships(params?: {
  page?: number;
  limit?: number;
  search?: string;
  clientOrgId?: string;
}) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const search = params?.search ?? "";
  const clientOrgId = params?.clientOrgId ?? "";

  return useQuery({
    queryKey: byopQueryKeys.relationships(page, limit, search, clientOrgId),
    placeholderData: keepPreviousData,
    queryFn: () => listByopRelationships({ page, limit, search, clientOrgId }),
  });
}

export function useByopRelationship(relationshipId: string) {
  return useQuery({
    queryKey: byopQueryKeys.relationshipDetail(relationshipId),
    enabled: Boolean(relationshipId),
    queryFn: () => getByopRelationship(relationshipId),
  });
}

export function useInviteByopPartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminByopInvitePayload) => inviteByopPartner(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: byopQueryKeys.all });
      qc.invalidateQueries({ queryKey: inviteCodesQueryKeys.all });
      toast.success("Partner invitation sent");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useCleanupByopInvitations() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => cleanupExpiredByopInvitations(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: byopQueryKeys.all });
      qc.invalidateQueries({ queryKey: inviteCodesQueryKeys.all });
      toast.success("Expired BYOP invitations cleaned up");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
