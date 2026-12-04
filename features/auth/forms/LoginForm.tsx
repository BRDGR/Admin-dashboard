"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
} from "lucide-react";
import { Button } from "@ui/Button";
import { InputField } from "@ui/InputField";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { cn } from "@/lib/utils";

const REMEMBERED_EMAIL_KEY = "brdgr_admin_remembered_email";
const MAX_CONSECUTIVE_FAILURES = 5;
const COOLDOWN_SECONDS = 30;

export type SessionNoticeReason = "idle" | "expired" | "unauthorized";

function getInitialEmail(prefilledEmail?: string): string {
  if (prefilledEmail) return prefilledEmail;
  if (typeof window === "undefined") return "";
  return localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "";
}

function getInitialRemember(): boolean {
  if (typeof window === "undefined") return true;
  const stored = localStorage.getItem(REMEMBERED_EMAIL_KEY);
  return stored === null ? true : stored.length > 0;
}

const SESSION_NOTICE_COPY: Record<SessionNoticeReason, string> = {
  idle: "You were signed out after 30 minutes of inactivity to protect your admin session.",
  expired: "Your session expired. Sign in again to continue.",
  unauthorized: "Admin credentials are required to access this workspace.",
};

export interface LoginFormProps {
  initialEmail?: string;
  passwordResetCompleted?: boolean;
  sessionNotice?: SessionNoticeReason | null;
  onForgotPassword: (currentEmail: string) => void;
  onSuccess: () => void;
}

export function LoginForm({
  initialEmail,
  passwordResetCompleted = false,
  sessionNotice = null,
  onForgotPassword,
  onSuccess,
}: LoginFormProps) {
  const { login, isLoading, error: authError, clearError } = useAdminAuth();

  const [email, setEmail] = useState<string>(() =>
    getInitialEmail(initialEmail)
  );
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState<boolean>(getInitialRemember);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const id = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSeconds]);

  function handlePasswordKeyEvent(e: KeyboardEvent<HTMLInputElement>) {
    if (typeof e.getModifierState === "function") {
      setCapsLockOn(e.getModifierState("CapsLock"));
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (cooldownSeconds > 0) return;
    clearError();

    const trimmedEmail = email.trim();
    if (trimmedEmail !== email) {
      setEmail(trimmedEmail);
    }

    const nextErrors: { email?: string; password?: string } = {};

    if (!trimmedEmail) {
      nextErrors.email = "Enter your admin email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    }

    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});

    try {
      await login({
        email: trimmedEmail,
        password,
        rememberDevice: rememberMe,
      });
      setFailedAttempts(0);
      if (rememberMe) {
        localStorage.setItem(REMEMBERED_EMAIL_KEY, trimmedEmail);
      } else {
        localStorage.removeItem(REMEMBERED_EMAIL_KEY);
      }
      onSuccess();
    } catch (err) {
      const nextFailures = failedAttempts + 1;
      const errMsg = err instanceof Error ? err.message.toLowerCase() : "";
      const isRateLimited =
        errMsg.includes("too many requests") || errMsg.includes("429");

      if (isRateLimited || nextFailures >= MAX_CONSECUTIVE_FAILURES) {
        setCooldownSeconds(COOLDOWN_SECONDS);
        setFailedAttempts(0);
      } else {
        setFailedAttempts(nextFailures);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {sessionNotice && !authError && !passwordResetCompleted && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-3 text-xs text-amber-800 dark:text-amber-300"
        >
          <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
          <span className="leading-relaxed">
            {SESSION_NOTICE_COPY[sessionNotice]}
          </span>
        </div>
      )}

      {passwordResetCompleted && !authError && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
          <span>
            Password updated successfully. Sign in with your new credentials.
          </span>
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-700 dark:text-rose-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
          <span className="leading-relaxed">{authError}</span>
        </div>
      )}

      {cooldownSeconds > 0 && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-800 dark:text-amber-300"
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>
            Too many sign-in attempts. Retry available in{" "}
            <strong className="tabular-nums">{cooldownSeconds}s</strong>.
          </span>
        </div>
      )}

      <div className="space-y-4">
        <InputField
          label="Work Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="admin@brdgr.io"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
            if (authError) clearError();
          }}
          onBlur={() => {
            const trimmed = email.trim();
            if (trimmed !== email) setEmail(trimmed);
          }}
          error={fieldErrors.email}
          leftIcon={<Mail className="w-4 h-4" />}
        />

        <InputField
          label="Password"
          labelRight={
            capsLockOn ? (
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                Caps Lock is on
              </span>
            ) : undefined
          }
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••••••"
          value={password}
          onKeyDown={handlePasswordKeyEvent}
          onKeyUp={handlePasswordKeyEvent}
          onBlur={() => setCapsLockOn(false)}
          onChange={(e) => {
            setPassword(e.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
            if (authError) clearError();
          }}
          error={fieldErrors.password}
          leftIcon={<Lock className="w-4 h-4" />}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        fullWidth
        isLoading={isLoading}
        disabled={cooldownSeconds > 0}
      >
        {cooldownSeconds > 0 ? `Wait ${cooldownSeconds}s` : "Sign In"}
      </Button>

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <label
          title="Uncheck on shared devices to clear session tokens when the browser closes."
          className="inline-flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="sr-only"
          />
          <span
            className={cn(
              "w-4 h-4 rounded-md border flex items-center justify-center transition-all",
              rememberMe
                ? "bg-[#0364FF] border-[#0364FF] text-white"
                : "bg-white dark:bg-[#0F172A] border-slate-300 dark:border-slate-700 group-hover:border-[#0364FF]/60"
            )}
          >
            {rememberMe && <Check className="w-3 h-3 stroke-[3]" />}
          </span>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200 transition-colors">
            Keep signed in on this device
          </span>
        </label>

        <button
          type="button"
          onClick={() => onForgotPassword(email.trim())}
          className="text-xs font-semibold text-[#0364FF] hover:text-[#0052D9] dark:text-[#6FA6FF] dark:hover:text-white transition-colors cursor-pointer shrink-0"
        >
          Forgot Password?
        </button>
      </div>
    </form>
  );
}
