import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import { listClients, getClient, deleteClient } from "../api/clients.api";
import { usersQueryKeys } from "@features/users/hooks/use-users";
import { overviewQueryKeys } from "@features/overview/hooks/use-overview-metrics";

export const clientsQueryKeys = {
  all: ["admin", "clients"] as const,
  list: (page: number, limit: number) =>
    ["admin", "clients", "list", page, limit] as const,
  detail: (clientId: string) =>
    ["admin", "clients", "detail", clientId] as const,
} as const;

export function useClients(page = 1, limit = 20) {
  return useQuery({
    queryKey: clientsQueryKeys.list(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listClients(page, limit),
  });
}

export function useClient(clientId: string) {
  return useQuery({
    queryKey: clientsQueryKeys.detail(clientId),
    enabled: Boolean(clientId),
    queryFn: () => getClient(clientId),
  });
}

export function useDeleteClient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (clientUserId: string) => deleteClient(clientUserId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: clientsQueryKeys.all });
      qc.invalidateQueries({ queryKey: usersQueryKeys.all });
      qc.invalidateQueries({ queryKey: overviewQueryKeys.all });
      toast.success("Client account removed successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
