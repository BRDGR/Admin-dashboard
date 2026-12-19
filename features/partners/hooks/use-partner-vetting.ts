import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getPartnerEligibility, vetPartner } from "../api/partner-vetting.api";
import { partnersQueryKeys } from "./use-partners";
import { overviewQueryKeys } from "@features/overview/hooks/use-overview-metrics";

export function usePartnerEligibility(
  partnerUserId: string,
  partnerProfileId?: string
) {
  return useQuery({
    queryKey: partnersQueryKeys.eligibility(
      partnerUserId,
      partnerProfileId ?? ""
    ),
    enabled: Boolean(partnerUserId),
    queryFn: () => getPartnerEligibility(partnerUserId, partnerProfileId),
  });
}

export function useVetPartner() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      partnerUserId,
      partnerProfileId,
      isVetted,
      vettingNotes,
    }: {
      partnerUserId: string;
      partnerProfileId?: string;
      isVetted: boolean;
      vettingNotes?: string;
    }) =>
      vetPartner({
        partnerUserId,
        partnerProfileId,
        payload: { isVetted, vettingNotes },
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: partnersQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success(
        vars.isVetted ? "Partner vetted and approved" : "Partner vetting revoked"
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
