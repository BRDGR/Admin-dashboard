import { apiRequest } from "@http/api-client";
import type { ApiEnvelope } from "@/lib/types/common.types";
import type { StaffMember } from "@features/staff/types/staff.types";
import type {
  AdminAuthResponseData,
  NormalizedAuthSession,
  LoginCredentials,
  ForgotPasswordPayload,
  ForgotPasswordResponse,
  ResetPasswordPayload,
} from "../types/auth.types";

const AUTH_ENDPOINTS = {
  LOGIN: "/auth/login",
  REFRESH_TOKEN: "/auth/refresh-token",
  FORGOT_PASSWORD: "/auth/forgot-password",
  RESET_PASSWORD: "/auth/reset-password",
} as const;

export function extractAuthSession(
  rawData: (AdminAuthResponseData & Record<string, unknown>) | undefined
): NormalizedAuthSession | null {
  if (!rawData) return null;

  const user = (rawData.user ?? rawData.admin) as StaffMember | undefined;
  const tokens = rawData.tokens ?? rawData.token;
  const rawTokensObj =
    typeof tokens === "object" && tokens !== null
      ? (tokens as unknown as Record<string, unknown>)
      : null;

  const accessToken =
    typeof tokens === "string"
      ? tokens
      : (tokens as { accessToken?: string } | undefined)?.accessToken ??
        (rawTokensObj?.token as string | undefined) ??
        (rawTokensObj?.access_token as string | undefined);

  const refreshToken =
    typeof tokens === "object" && tokens !== null
      ? (tokens as { refreshToken?: string }).refreshToken ??
        (rawTokensObj?.refresh_token as string | undefined) ??
        null
      : null;

  if (!user || !accessToken) return null;

  const resolvedAvatar = user.avatarUrl ?? user.imageUrl ?? null;
  return {
    user: {
      ...user,
      avatarUrl: resolvedAvatar,
      imageUrl: resolvedAvatar,
    },
    accessToken,
    refreshToken,
  };
}

/** POST /auth/login */
export async function loginAdmin(
  credentials: LoginCredentials
): Promise<NormalizedAuthSession> {
  const res = await apiRequest<ApiEnvelope<AdminAuthResponseData>>(
    AUTH_ENDPOINTS.LOGIN,
    {
      method: "POST",
      body: {
        email: credentials.email.trim(),
        password: credentials.password,
      },
      skipAuthRefresh: true,
      timeoutMs: 45_000,
    }
  );

  if (!res.ok || !res.data || res.data.error) {
    if (res.status >= 500 && !res.data?.message) {
      throw new Error(
        "Authentication service is temporarily unavailable (500). Please wait a few seconds and try again."
      );
    }
    throw new Error(res.data?.message || res.error || "Login failed");
  }

  const session = extractAuthSession(
    res.data.data as AdminAuthResponseData & Record<string, unknown>
  );
  if (!session) {
    throw new Error("Invalid credentials or unexpected server response format.");
  }

  return session;
}

/** GET /auth/refresh-token */
export async function refreshAdminToken(
  refreshToken: string
): Promise<NormalizedAuthSession | null> {
  const res = await apiRequest<ApiEnvelope<AdminAuthResponseData>>(
    AUTH_ENDPOINTS.REFRESH_TOKEN,
    {
      method: "GET",
      token: refreshToken,
      skipAuthRefresh: true,
      silent: true,
    }
  );

  if (!res.ok || !res.data || res.data.error) return null;
  return extractAuthSession(
    res.data.data as AdminAuthResponseData & Record<string, unknown>
  );
}

/** POST /auth/forgot-password */
export async function requestPasswordResetOtp(
  payload: ForgotPasswordPayload
): Promise<ForgotPasswordResponse> {
  const res = await apiRequest<ApiEnvelope<ForgotPasswordResponse>>(
    AUTH_ENDPOINTS.FORGOT_PASSWORD,
    {
      method: "POST",
      body: {
        email: payload.email.trim(),
        otpChannel: payload.otpChannel ?? "email",
      },
      skipAuthRefresh: true,
    }
  );

  if (!res.ok || res.error || res.data?.error || !res.data?.data?.otpRef) {
    throw new Error(
      res.data?.message || res.error || "Failed to send password reset code"
    );
  }

  return res.data.data;
}

/** POST /auth/reset-password */
export async function resetPasswordWithOtp(
  payload: ResetPasswordPayload
): Promise<{ success: boolean }> {
  const res = await apiRequest<ApiEnvelope<{ otpRef?: string; success?: boolean }>>(
    AUTH_ENDPOINTS.RESET_PASSWORD,
    {
      method: "POST",
      body: payload,
      skipAuthRefresh: true,
    }
  );

  if (!res.ok || res.error || res.data?.error) {
    throw new Error(res.data?.message || res.error || "Failed to reset password");
  }

  return { success: true };
}
