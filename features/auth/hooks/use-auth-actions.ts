import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { requestPasswordResetOtp, resetPasswordWithOtp } from "../api/auth.api";
import type { ForgotPasswordPayload, ResetPasswordPayload } from "../types/auth.types";

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      requestPasswordResetOtp(payload),
    onSuccess: () => {
      toast.success("Verification code sent to your email");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) => resetPasswordWithOtp(payload),
    onSuccess: () => {
      toast.success("Password updated successfully");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}
