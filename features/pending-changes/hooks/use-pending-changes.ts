import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listPendingChanges,
  getPendingChange,
  reviewPendingChange,
} from "../api/pending-changes.api";
import type { ReviewPendingChangePayload } from "../types/pending-changes.types";

export const pendingChangesQueryKeys = {
  all: ["admin", "pending-changes"] as const,
  list: (page: number, limit: number, status = "all") =>
    ["admin", "pending-changes", "list", page, limit, status] as const,
  detail: (id: string) => ["admin", "pending-changes", "detail", id] as const,
} as const;

export function usePendingChanges(params?: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  const page = params?.page ?? 1;
  const limit = params?.limit ?? 20;
  const status = params?.status ?? "all";

  return useQuery({
    queryKey: pendingChangesQueryKeys.list(page, limit, status),
    placeholderData: keepPreviousData,
    queryFn: () => listPendingChanges({ page, limit, status }),
  });
}

export function usePendingChange(id: string) {
  return useQuery({
    queryKey: pendingChangesQueryKeys.detail(id),
    enabled: Boolean(id),
    queryFn: () => getPendingChange(id),
  });
}

export function useReviewPendingChange() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: ReviewPendingChangePayload;
    }) => reviewPendingChange({ id, payload }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: pendingChangesQueryKeys.all });
      qc.invalidateQueries({
        queryKey: pendingChangesQueryKeys.detail(vars.id),
      });
      toast.success(
        vars.payload.decision === "approved"
          ? "Change request approved and executed"
          : "Change request rejected"
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
