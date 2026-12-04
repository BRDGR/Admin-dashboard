"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { BrdgrLogo } from "@ui/BrdgrLogo";
import { sanitizeInternalRedirectPath } from "@http/url";
import { useAdminAuth } from "@/context/AdminAuthContext";
import type { AuthFlowStep } from "../types/auth.types";
import { LoginForm, type SessionNoticeReason } from "../forms/LoginForm";
import { ForgotPasswordForm } from "../forms/ForgotPasswordForm";
import { ResetPasswordForm } from "../forms/ResetPasswordForm";
import { AuthShowcasePanel } from "./AuthShowcasePanel";

function readInitialLoginParams(): {
  nextPath: string;
  reason: SessionNoticeReason | null;
} {
  if (typeof window === "undefined") {
    return { nextPath: "/overview", reason: null };
  }
  try {
    const sp = new URLSearchParams(window.location.search);
    const nextPath =
      sanitizeInternalRedirectPath(sp.get("next")) ?? "/overview";
    const rawReason = sp.get("reason");
    const reason: SessionNoticeReason | null =
      rawReason === "idle" ||
      rawReason === "expired" ||
      rawReason === "unauthorized"
        ? rawReason
        : null;
    return { nextPath, reason };
  } catch {
    return { nextPath: "/overview", reason: null };
  }
}

export function LoginWorkspace() {
  const router = useRouter();
  const { token, isInitializing, clearError } = useAdminAuth();

  const [initialParams] = useState(readInitialLoginParams);
  const [step, setStep] = useState<AuthFlowStep>("login");
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [otpRef, setOtpRef] = useState("");
  const [passwordResetCompleted, setPasswordResetCompleted] = useState(false);

  useEffect(() => {
    if (!isInitializing && token) {
      router.replace(initialParams.nextPath);
    }
  }, [isInitializing, token, router, initialParams.nextPath]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#0364FF]" />
          <p className="text-xs font-medium text-muted-foreground">
            Verifying session…
          </p>
        </div>
      </div>
    );
  }

  if (token) return null;

  return (
    <div className="min-h-screen w-full flex bg-white dark:bg-[#090E1A] text-foreground">
      {/* ─── Left Pane: Calm, Mature Auth Column ─── */}
      <main className="w-full lg:w-[44%] xl:w-[42%] min-h-screen flex flex-col justify-between px-6 sm:px-12 lg:px-14 py-10 border-r border-transparent lg:border-border/60">
        <div aria-hidden="true" className="h-2" />

        <div className="w-full max-w-[372px] mx-auto my-auto py-6 space-y-8">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <BrdgrLogo asDiv size="lg" />
            {step !== "login" && (
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
                {step === "forgot-password"
                  ? "Enter your email address to receive a verification code."
                  : "Enter the verification code and choose a new password."}
              </p>
            )}
          </div>

          <AnimatePresence mode="wait">
            {step === "login" && (
              <motion.div
                key="login"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                <LoginForm
                  initialEmail={recoveryEmail || undefined}
                  passwordResetCompleted={passwordResetCompleted}
                  sessionNotice={initialParams.reason}
                  onForgotPassword={(currentEmail) => {
                    clearError();
                    setPasswordResetCompleted(false);
                    setRecoveryEmail(currentEmail);
                    setStep("forgot-password");
                  }}
                  onSuccess={() => router.replace(initialParams.nextPath)}
                />
              </motion.div>
            )}

            {step === "forgot-password" && (
              <motion.div
                key="forgot-password"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                <ForgotPasswordForm
                  initialEmail={recoveryEmail}
                  onOtpSent={({ email, otpRef: nextOtpRef }) => {
                    setRecoveryEmail(email);
                    setOtpRef(nextOtpRef);
                    setStep("reset-password");
                  }}
                  onBackToLogin={() => {
                    clearError();
                    setStep("login");
                  }}
                />
              </motion.div>
            )}

            {step === "reset-password" && (
              <motion.div
                key="reset-password"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                <ResetPasswordForm
                  email={recoveryEmail}
                  initialOtpRef={otpRef}
                  onResetComplete={(verifiedEmail) => {
                    setRecoveryEmail(verifiedEmail);
                    setPasswordResetCompleted(true);
                    setStep("login");
                  }}
                  onBackToLogin={() => {
                    clearError();
                    setStep("login");
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="text-center text-xs text-slate-400 dark:text-slate-500">
          Authorized BRDGR personnel only.
        </footer>
      </main>

      {/* ─── Right Pane: BRDGR Architectural Showcase & Laptop Preview ─── */}
      <AuthShowcasePanel />
    </div>
  );
}
