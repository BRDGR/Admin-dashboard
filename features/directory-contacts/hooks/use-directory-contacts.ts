import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  listDirectoryContacts,
  getDirectoryContact,
  createDirectoryContact,
  updateDirectoryContact,
  deleteDirectoryContact,
} from "../api/directory-contacts.api";
import type { CreateContactPayload } from "../types/directory-contacts.types";

export const directoryContactsQueryKeys = {
  all: ["admin", "directory-contacts"] as const,
  list: (page: number, limit: number) =>
    ["admin", "directory-contacts", "list", page, limit] as const,
  detail: (contactId: string) =>
    ["admin", "directory-contacts", "detail", contactId] as const,
} as const;

export function useDirectoryContacts(page = 1, limit = 20) {
  return useQuery({
    queryKey: directoryContactsQueryKeys.list(page, limit),
    placeholderData: keepPreviousData,
    queryFn: () => listDirectoryContacts({ page, limit }),
  });
}

export function useDirectoryContact(contactId: string) {
  return useQuery({
    queryKey: directoryContactsQueryKeys.detail(contactId),
    enabled: Boolean(contactId),
    queryFn: () => getDirectoryContact(contactId),
  });
}

export function useCreateDirectoryContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateContactPayload) =>
      createDirectoryContact(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: directoryContactsQueryKeys.all });
      toast.success("Directory contact created");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUpdateDirectoryContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      contactId,
      payload,
    }: {
      contactId: string;
      payload: Partial<CreateContactPayload>;
    }) => updateDirectoryContact({ contactId, payload }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: directoryContactsQueryKeys.all });
      qc.invalidateQueries({
        queryKey: directoryContactsQueryKeys.detail(vars.contactId),
      });
      toast.success("Directory contact updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useDeleteDirectoryContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) => deleteDirectoryContact(contactId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: directoryContactsQueryKeys.all });
      toast.success("Directory contact deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
