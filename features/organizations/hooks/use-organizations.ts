import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listOrganizations,
  getOrganization,
  updateOrganizationStatus,
} from "../api/organizations.api";
import type { OrganizationStatusPayload } from "../types/organizations.types";

export const organizationsQueryKeys = {
  all: ["admin", "organizations"] as const,
  list: (page: number, limit: number) =>
    ["admin", "organizations", "list", page, limit] as const,
  detail: (orgId: string) =>
    ["admin", "organizations", "detail", orgId] as const,
} as const;

export function useOrganizations(page = 1, limit = 20) {
  return useQuery({
    queryKey: organizationsQueryKeys.list(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listOrganizations(page, limit),
  });
}

export function useOrganization(orgId: string) {
  return useQuery({
    queryKey: organizationsQueryKeys.detail(orgId),
    enabled: Boolean(orgId),
    queryFn: () => getOrganization(orgId),
  });
}

export function useUpdateOrganizationStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      orgId,
      payload,
    }: {
      orgId: string;
      payload: OrganizationStatusPayload;
    }) => updateOrganizationStatus(orgId, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: organizationsQueryKeys.all });
      qc.invalidateQueries({
        queryKey: organizationsQueryKeys.detail(vars.orgId),
      });
      toast.success("Organization status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
