import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { listUsers } from "../api/users.api";

export const usersQueryKeys = {
  all: ["admin", "users"] as const,
  list: (page: number, limit: number, search: string) =>
    ["admin", "users", "list", page, limit, search] as const,
} as const;

export function useUsers(page = 1, limit = 20, search = "") {
  return useQuery({
    queryKey: usersQueryKeys.list(page, limit, search),
    placeholderData: keepPreviousData,
    queryFn: () => listUsers({ page, limit, search }),
  });
}
