import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listOrgKyc,
  getOrganizationKyc,
  getOrgKycRecord,
  reviewOrgKyc,
  sendOrganizationKycReminder,
} from "../api/org-kyc.api";
import type { KycReviewPayload } from "../types/org-kyc.types";
import { organizationsQueryKeys } from "@features/organizations/hooks/use-organizations";

export const orgKycQueryKeys = {
  all: ["admin", "kyc", "org"] as const,
  list: (page: number, limit: number) =>
    ["admin", "kyc", "org", "list", page, limit] as const,
  byOrg: (orgId: string) => ["admin", "kyc", "org", "by-org", orgId] as const,
  detail: (kycRecordId: string) =>
    ["admin", "kyc", "org", "detail", kycRecordId] as const,
} as const;

export function useOrgKycList(page = 1, limit = 20) {
  return useQuery({
    queryKey: orgKycQueryKeys.list(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listOrgKyc(page, limit),
  });
}

export function useOrgKyc(orgId: string) {
  return useQuery({
    queryKey: orgKycQueryKeys.byOrg(orgId),
    enabled: Boolean(orgId),
    queryFn: () => getOrganizationKyc(orgId),
  });
}

export function useOrgKycRecord(kycRecordId: string) {
  return useQuery({
    queryKey: orgKycQueryKeys.detail(kycRecordId),
    enabled: Boolean(kycRecordId),
    queryFn: () => getOrgKycRecord(kycRecordId),
  });
}

export function useReviewOrgKyc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      kycRecordId,
      payload,
      orgId,
    }: {
      kycRecordId: string;
      payload: KycReviewPayload;
      orgId?: string;
    }) => reviewOrgKyc({ kycRecordId, payload, orgId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: orgKycQueryKeys.all });
      qc.invalidateQueries({ queryKey: organizationsQueryKeys.all });
      toast.success("Organization KYC decision saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useSendOrgKycReminder() {
  return useMutation({
    mutationFn: (orgId: string) => sendOrganizationKycReminder(orgId),
    onSuccess: () => {
      toast.success("KYC reminder sent to organization");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
