"use client";

import { useState, useEffect, useMemo, type FormEvent } from "react";
import { ArrowLeft, Check, KeyRound, Lock, RefreshCw } from "lucide-react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { useForgotPassword, useResetPassword } from "../hooks/use-auth-actions";
import { cn } from "@/lib/utils";

export interface ResetPasswordFormProps {
  email: string;
  initialOtpRef: string;
  onResetComplete: (email: string) => void;
  onBackToLogin: () => void;
}

function evaluatePasswordStrength(pw: string): {
  score: number;
  label: string;
  checks: { id: string; label: string; met: boolean }[];
} {
  const checks = [
    { id: "len", label: "At least 8 characters", met: pw.length >= 8 },
    {
      id: "case",
      label: "Upper & lowercase letters",
      met: /[A-Z]/.test(pw) && /[a-z]/.test(pw),
    },
    { id: "num", label: "At least one number", met: /\d/.test(pw) },
    {
      id: "sym",
      label: "Special character (!@#$…)",
      met: /[^A-Za-z0-9]/.test(pw),
    },
  ];

  if (!pw) return { score: 0, label: "", checks };

  const score = checks.filter((c) => c.met).length;
  const labels = ["Very Weak", "Weak", "Fair", "Good", "Strong"];
  return { score, label: labels[score] ?? "Strong", checks };
}

export function ResetPasswordForm({
  email,
  initialOtpRef,
  onResetComplete,
  onBackToLogin,
}: ResetPasswordFormProps) {
  const [otpRef, setOtpRef] = useState(initialOtpRef);
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [cooldown, setCooldown] = useState(30);
  const [errors, setErrors] = useState<{
    otpCode?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const resetMutation = useResetPassword();
  const resendMutation = useForgotPassword();

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const strength = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword]
  );

  async function handleResend() {
    if (cooldown > 0 || resendMutation.isPending) return;
    try {
      const res = await resendMutation.mutateAsync({
        email,
        otpChannel: "email",
      });
      setOtpRef(res.otpRef);
      setCooldown(30);
    } catch {
      // Toast handled in hook
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanOtp = otpCode.replace(/\s+/g, "");
    const nextErrors: typeof errors = {};

    if (!cleanOtp || cleanOtp.length < 4) {
      nextErrors.otpCode =
        "Enter the complete verification code sent to your email.";
    }
    if (newPassword.length < 8) {
      nextErrors.newPassword = "Password must be at least 8 characters.";
    } else if (strength.score < 3) {
      nextErrors.newPassword =
        "Include at least 3 character requirements (upper/lowercase, number, or symbol).";
    }
    if (confirmPassword !== newPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (
      nextErrors.otpCode ||
      nextErrors.newPassword ||
      nextErrors.confirmPassword
    ) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    try {
      await resetMutation.mutateAsync({
        otpRef,
        otpCode: cleanOtp,
        newPassword,
      });
      onResetComplete(email);
    } catch {
      // Toast handled in hook
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/60 px-3.5 py-2.5 text-xs">
        <span className="text-muted-foreground truncate">
          Code sent to{" "}
          <strong className="text-foreground font-semibold">{email}</strong>
        </span>
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resendMutation.isPending}
          className="inline-flex items-center gap-1 font-semibold text-[#0364FF] dark:text-[#6FA6FF] disabled:text-muted-foreground disabled:cursor-not-allowed cursor-pointer shrink-0"
        >
          <RefreshCw
            className={cn(
              "w-3 h-3",
              resendMutation.isPending && "animate-spin"
            )}
          />
          <span>{cooldown > 0 ? `Resend (${cooldown}s)` : "Resend"}</span>
        </button>
      </div>

      <InputField
        label="Verification Code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="Enter OTP code"
        value={otpCode}
        onChange={(e) => {
          setOtpCode(e.target.value.replace(/\s+/g, ""));
          if (errors.otpCode) {
            setErrors((prev) => ({ ...prev, otpCode: undefined }));
          }
        }}
        error={errors.otpCode}
        leftIcon={<KeyRound className="w-4 h-4" />}
        className="font-mono tracking-widest"
      />

      <div className="space-y-2">
        <InputField
          label="New Password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={newPassword}
          onChange={(e) => {
            setNewPassword(e.target.value);
            if (errors.newPassword) {
              setErrors((prev) => ({ ...prev, newPassword: undefined }));
            }
          }}
          error={errors.newPassword}
          leftIcon={<Lock className="w-4 h-4" />}
        />

        {newPassword.length > 0 && (
          <div className="space-y-2 pt-0.5">
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((bar) => (
                <div
                  key={bar}
                  className={cn(
                    "h-1 rounded-full transition-colors",
                    strength.score >= bar
                      ? strength.score <= 1
                        ? "bg-rose-500"
                        : strength.score === 2
                          ? "bg-amber-500"
                          : strength.score === 3
                            ? "bg-[#0364FF]"
                            : "bg-emerald-500"
                      : "bg-slate-200 dark:bg-slate-800"
                  )}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
              <span>Password requirements</span>
              <span>
                Strength:{" "}
                <span className="text-foreground font-semibold">
                  {strength.label}
                </span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {strength.checks.map((chk) => (
                <div
                  key={chk.id}
                  className={cn(
                    "flex items-center gap-1.5 text-[11px]",
                    chk.met
                      ? "text-emerald-600 dark:text-emerald-400 font-medium"
                      : "text-muted-foreground"
                  )}
                >
                  <Check
                    className={cn(
                      "w-3 h-3 shrink-0",
                      chk.met ? "opacity-100" : "opacity-35"
                    )}
                  />
                  <span>{chk.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <InputField
        label="Confirm New Password"
        type="password"
        autoComplete="new-password"
        placeholder="Re-enter new password"
        value={confirmPassword}
        onChange={(e) => {
          setConfirmPassword(e.target.value);
          if (errors.confirmPassword) {
            setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
          }
        }}
        error={errors.confirmPassword}
        leftIcon={<Lock className="w-4 h-4" />}
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        isLoading={resetMutation.isPending}
      >
        Update Password
      </Button>

      <div className="text-center pt-0.5">
        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>
      </div>
    </form>
  );
}
