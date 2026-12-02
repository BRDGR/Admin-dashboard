import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listPartnerKyc,
  getPartnerKycRecord,
  reviewPartnerKyc,
  sendPartnerKycReminder,
} from "../api/partner-kyc.api";
import type { KycReviewPayload } from "../types/org-kyc.types";
import type { SendPartnerReminderOptions } from "../types/partner-kyc.types";
import { partnersQueryKeys } from "@features/partners/hooks/use-partners";
import { overviewQueryKeys } from "@features/overview/hooks/use-overview-metrics";

export const partnerKycQueryKeys = {
  all: ["admin", "kyc", "partner"] as const,
  list: (page: number, limit: number) =>
    ["admin", "kyc", "partner", "list", page, limit] as const,
  detail: (kycRecordId: string) =>
    ["admin", "kyc", "partner", "detail", kycRecordId] as const,
} as const;

export function usePartnerKycList(page = 1, limit = 20) {
  return useQuery({
    queryKey: partnerKycQueryKeys.list(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listPartnerKyc(page, limit),
  });
}

export function usePartnerKycRecord(kycRecordId: string) {
  return useQuery({
    queryKey: partnerKycQueryKeys.detail(kycRecordId),
    enabled: Boolean(kycRecordId),
    queryFn: () => getPartnerKycRecord(kycRecordId),
  });
}

export function useReviewPartnerKyc() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      kycRecordId,
      payload,
    }: {
      kycRecordId: string;
      payload: KycReviewPayload;
    }) => reviewPartnerKyc({ kycRecordId, payload }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: partnerKycQueryKeys.all });
      qc.invalidateQueries({ queryKey: partnersQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success("Partner KYC decision saved");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export type SendPartnerReminderInput =
  | string
  | ({ partnerUserId: string } & SendPartnerReminderOptions);

export function useSendPartnerKycReminder() {
  return useMutation({
    mutationFn: (target: SendPartnerReminderInput) => {
      const partnerUserId =
        typeof target === "string" ? target : target.partnerUserId;
      const options = typeof target === "object" ? target : undefined;
      return sendPartnerKycReminder(partnerUserId, options);
    },
    onSuccess: () => {
      toast.success("KYC reminder sent to partner");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
