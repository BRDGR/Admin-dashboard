import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import { listStaff, getStaffMember, createStaff } from "../api/staff.api";
import type { CreateStaffPayload } from "../types/staff.types";
import { usersQueryKeys } from "@features/users/hooks/use-users";
import { overviewQueryKeys } from "@features/overview/hooks/use-overview-metrics";

export const staffQueryKeys = {
  all: ["admin", "staff"] as const,
  list: (page: number, limit: number) =>
    ["admin", "staff", "list", page, limit] as const,
  detail: (staffId: string) => ["admin", "staff", "detail", staffId] as const,
} as const;

export function useStaff(page = 1, limit = 20) {
  return useQuery({
    queryKey: staffQueryKeys.list(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listStaff(page, limit),
  });
}

export function useStaffMember(staffId: string) {
  return useQuery({
    queryKey: staffQueryKeys.detail(staffId),
    enabled: Boolean(staffId),
    queryFn: () => getStaffMember(staffId),
  });
}

export function useCreateStaff() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => createStaff(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: staffQueryKeys.all });
      qc.invalidateQueries({ queryKey: usersQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success("Staff member created successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
