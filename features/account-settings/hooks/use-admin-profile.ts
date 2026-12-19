import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  getAdminProfile,
  uploadAdminImage,
  removeAdminImage,
} from "../api/admin-profile.api";
import { staffQueryKeys } from "@features/staff/hooks/use-staff";

export const adminProfileQueryKeys = {
  all: ["admin", "profile"] as const,
} as const;

export function useAdminProfile(enabled = true) {
  return useQuery({
    queryKey: adminProfileQueryKeys.all,
    enabled,
    queryFn: getAdminProfile,
  });
}

export function useUploadAdminImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadAdminImage(file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminProfileQueryKeys.all });
      qc.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success("Profile photo updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRemoveAdminImage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => removeAdminImage(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: adminProfileQueryKeys.all });
      qc.invalidateQueries({ queryKey: staffQueryKeys.all });
      toast.success("Profile photo removed");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
