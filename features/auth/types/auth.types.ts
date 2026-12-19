import type { StaffMember } from "@features/staff/types/staff.types";

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AdminAuthResponseData {
  user?: StaffMember;
  admin?: StaffMember;
  tokens?: AuthTokens;
  token?: string | AuthTokens;
}

export interface NormalizedAuthSession {
  user: StaffMember;
  accessToken: string;
  refreshToken: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  /** Keep session tokens across browser restarts (`localStorage`) vs session-only (`sessionStorage`). */
  rememberDevice?: boolean;
}

export interface ForgotPasswordPayload {
  email: string;
  otpChannel?: "email";
}

export interface ForgotPasswordResponse {
  otpRef: string;
}

export type AuthFlowStep = "login" | "forgot-password" | "reset-password";

export interface ResetPasswordPayload {
  otpRef: string;
  otpCode: string;
  newPassword: string;
}
