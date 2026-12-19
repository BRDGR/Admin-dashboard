import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  listAdminInviteCodes,
  getAdminInviteCode,
} from "../api/invite-codes.api";

export const inviteCodesQueryKeys = {
  all: ["admin", "invite-codes"] as const,
  list: (orgId = "all", page = 1, limit = 20) =>
    ["admin", "invite-codes", "list", orgId, page, limit] as const,
  detail: (codeId: string) => ["admin", "invite-codes", "detail", codeId] as const,
} as const;

export function useAdminInviteCodes(params?: {
  orgId?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: inviteCodesQueryKeys.list(
      params?.orgId ?? "all",
      params?.page ?? 1,
      params?.limit ?? 20
    ),
    placeholderData: keepPreviousData,
    queryFn: () => listAdminInviteCodes(params),
  });
}

export function useAdminInviteCode(codeId: string) {
  return useQuery({
    queryKey: inviteCodesQueryKeys.detail(codeId),
    enabled: Boolean(codeId),
    queryFn: () => getAdminInviteCode(codeId),
  });
}
