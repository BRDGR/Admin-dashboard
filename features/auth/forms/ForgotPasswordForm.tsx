"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { useForgotPassword } from "../hooks/use-auth-actions";

export interface ForgotPasswordFormProps {
  initialEmail?: string;
  onOtpSent: (payload: { email: string; otpRef: string }) => void;
  onBackToLogin: () => void;
}

export function ForgotPasswordForm({
  initialEmail = "",
  onOtpSent,
  onBackToLogin,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const forgotMutation = useForgotPassword();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setFieldError("Enter your registered admin email.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFieldError("Enter a valid email address.");
      return;
    }

    setFieldError(null);
    try {
      const res = await forgotMutation.mutateAsync({
        email: trimmed,
        otpChannel: "email",
      });
      onOtpSent({ email: trimmed, otpRef: res.otpRef });
    } catch {
      // Toast handled in useForgotPassword hook
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <InputField
        label="Admin Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="admin@brdgr.io"
        hint="We'll send a one-time verification code to confirm account ownership."
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (fieldError) setFieldError(null);
        }}
        error={fieldError}
        leftIcon={<Mail className="w-4 h-4" />}
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        isLoading={forgotMutation.isPending}
        rightIcon={<Send className="w-3.5 h-3.5" />}
      >
        Send Verification Code
      </Button>

      <div className="text-center pt-1">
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
