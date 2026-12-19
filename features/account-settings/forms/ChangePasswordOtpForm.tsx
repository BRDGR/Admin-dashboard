"use client";

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Mail, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import {
  useForgotPassword,
  useResetPassword,
} from "@features/auth/hooks/use-auth-actions";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useAdminProfile } from "../hooks/use-admin-profile";
import { cn } from "@/lib/utils";

function computePasswordStrength(pw: string): {
  score: number;
  label: string;
} {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  const labels = ["", "Weak", "Fair", "Strong", "Very strong"];
  return { score, label: labels[score] ?? "" };
}

export function ChangePasswordOtpForm() {
  const { admin: sessionAdmin } = useAdminAuth();
  const { data: liveProfile } = useAdminProfile();
  const email = (liveProfile?.email ?? sessionAdmin?.email ?? "").trim();

  const requestOtpMutation = useForgotPassword();
  const resetPasswordMutation = useResetPassword();

  const [otpRef, setOtpRef] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const strength = computePasswordStrength(newPassword);

  const handleSendCode = async () => {
    if (!email) return;
    setFormError(null);
    try {
      const res = await requestOtpMutation.mutateAsync({
        email,
        otpChannel: "email",
      });
      setOtpRef(res.otpRef);
      setCooldown(30);
    } catch {
      // Error toast surfaced by mutation
    }
  };

  const handleCancel = () => {
    setOtpRef(null);
    setOtpCode("");
    setNewPassword("");
    setConfirmPassword("");
    setFormError(null);
  };

  const handleSubmitNewPassword = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!otpRef) return;
    if (!otpCode.trim()) {
      setFormError("Enter the verification code sent to your email.");
      return;
    }
    if (newPassword.length < 8) {
      setFormError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        otpRef,
        otpCode: otpCode.trim(),
        newPassword,
      });
      handleCancel();
    } catch {
      // Error toast surfaced by mutation
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
      {!otpRef ? (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl border border-border bg-secondary/50 flex items-center justify-center text-muted-foreground shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground">
                Change Password via Email Verification
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                We will send a one-time verification code to{" "}
                <span className="font-medium text-foreground">
                  {email || "your admin email"}
                </span>{" "}
                before updating your credentials.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!email}
            isLoading={requestOtpMutation.isPending}
            leftIcon={<Mail className="w-3.5 h-3.5" />}
            onClick={handleSendCode}
            className="shrink-0"
          >
            Send Verification Code
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmitNewPassword} className="space-y-4">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-border/70">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF] shrink-0" />
              <p className="text-xs text-muted-foreground">
                Enter the code sent to{" "}
                <span className="font-semibold text-foreground">{email}</span>{" "}
                and choose your new password.
              </p>
            </div>

            <button
              type="button"
              disabled={cooldown > 0 || requestOtpMutation.isPending}
              onClick={handleSendCode}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline disabled:opacity-50 disabled:no-underline shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              {cooldown > 0 ? `Resend (${cooldown}s)` : "Resend code"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <InputField
                label="Verification Code"
                placeholder="Enter 6-digit code"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <InputField
                type="password"
                label="New Password"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              {newPassword.length > 0 && (
                <div className="space-y-1">
                  <div className="grid grid-cols-4 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={cn(
                          "h-1 rounded-full transition-colors",
                          strength.score >= step
                            ? strength.score <= 1
                              ? "bg-rose-500"
                              : strength.score === 2
                              ? "bg-amber-500"
                              : "bg-emerald-500"
                            : "bg-secondary"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Strength: {strength.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <InputField
                type="password"
                label="Confirm New Password"
                placeholder="Re-enter new password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={resetPasswordMutation.isPending}
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={resetPasswordMutation.isPending}
            >
              Update Password
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
