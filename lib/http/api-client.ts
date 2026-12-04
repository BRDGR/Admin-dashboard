import { getAccessToken, clearAuthTokens } from "./token-storage";
import { refreshSessionSingleFlight } from "./token-refresh";
import { buildLoginUrl } from "./url";
import { logger } from "@/lib/logger";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://brdgr-api.onrender.com/api/v1";

const DEFAULT_TIMEOUT_MS = 30_000;

const STATUS_MESSAGES: Record<number, string> = {
  409: "A record with these details already exists.",
  403: "You don't have permission to perform this action.",
  404: "The requested resource was not found.",
  422: "The submitted data is invalid.",
  429: "Too many requests. Please slow down.",
  500: "Server error. Please try again later.",
};

const AUTH_ERROR_PATTERN = /jwt|token|signature|malformed|expired/i;

const PUBLIC_AUTH_PATHS = new Set<string>([
  "/auth/login",
  "/auth/refresh-token",
  "/auth/forgot-password",
  "/auth/reset-password",
]);

export type ApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
  ok: boolean;
}

export interface ApiRequestOptions<B = unknown> {
  method?: ApiMethod;
  body?: B;
  token?: string;
  silent404?: boolean;
  silent?: boolean;
  timeoutMs?: number;
  skipAuthRefresh?: boolean;
  /** Set true when calling Next.js local `/api/*` HTTP adapter routes */
  localRoute?: boolean;
}

function isFormDataBody(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

function buildUrl(endpoint: string, localRoute: boolean): string {
  if (endpoint.startsWith("http")) return endpoint;
  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return localRoute ? path : `${API_BASE}${path}`;
}

function buildHeaders(
  isFormData: boolean,
  token: string | null | undefined
): Record<string, string> {
  const headers: Record<string, string> = {};
  if (!isFormData) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function serializeBody(body: unknown, isFormData: boolean): BodyInit | undefined {
  if (isFormData) return body as BodyInit;
  return body ? JSON.stringify(body) : undefined;
}

function parseJson<T>(text: string): T | null {
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function getHttpErrorMessage(json: unknown, status: number): string {
  return (
    (json as { message?: string; error?: string } | null)?.message ||
    (typeof (json as { error?: unknown } | null)?.error === "string"
      ? (json as { error: string }).error
      : "") ||
    STATUS_MESSAGES[status] ||
    `Request failed with status ${status}`
  );
}

function isAuthError(status: number, message: string): boolean {
  return status === 401 || (status === 400 && AUTH_ERROR_PATTERN.test(message));
}

function redirectToLogin(): void {
  if (typeof window === "undefined" || window.location.pathname === "/login") return;
  clearAuthTokens();
  window.dispatchEvent(new CustomEvent("brdgr:session-expired"));
  const loginPath = buildLoginUrl({
    nextPath: `${window.location.pathname}${window.location.search}`,
    reason: "expired",
  });
  window.location.replace(`${window.location.origin}${loginPath}`);
}

function createTimeoutError(): Error {
  if (typeof DOMException !== "undefined") {
    return new DOMException("Request timed out", "AbortError");
  }
  const err = new Error("Request timed out");
  err.name = "AbortError";
  return err;
}

function getNetworkErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return "Network error";
  return err.name === "AbortError" || err.name === "TimeoutError"
    ? "Request timed out"
    : err.message;
}

export async function apiRequest<T, B = unknown>(
  endpoint: string,
  options: ApiRequestOptions<B> = {}
): Promise<ApiResponse<T>> {
  const {
    method = "GET",
    body,
    token,
    silent404 = false,
    silent = false,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    skipAuthRefresh = false,
    localRoute = false,
  } = options;

  const isFormData = isFormDataBody(body);
  const url = buildUrl(endpoint, localRoute);

  const controller = typeof AbortController === "undefined" ? null : new AbortController();
  const timeoutId = controller
    ? setTimeout(() => controller.abort(createTimeoutError()), timeoutMs)
    : null;

  try {
    const isPublicAuth = PUBLIC_AUTH_PATHS.has(endpoint.split("?")[0]);
    const activeToken =
      token !== undefined
        ? token
        : isPublicAuth
          ? null
          : getAccessToken();
    const res = await fetch(url, {
      method,
      headers: buildHeaders(isFormData, activeToken),
      body: serializeBody(body, isFormData),
      signal: controller?.signal,
    });

    const json = parseJson<T>(await res.text());

    if (!res.ok) {
      const message = getHttpErrorMessage(json, res.status);

      if (!localRoute && !skipAuthRefresh && !isPublicAuth && isAuthError(res.status, message)) {
        const refreshedToken = await refreshSessionSingleFlight();
        if (refreshedToken) {
          return apiRequest<T, B>(endpoint, {
            ...options,
            token: refreshedToken,
            skipAuthRefresh: true,
          });
        }
      }

      const isSuppressed = silent || (silent404 && res.status === 404);
      if (isSuppressed) {
        logger.debug(`[HTTP Handled] ${method} ${url} [${res.status}]`);
      } else {
        logger.error(`[HTTP Error] ${method} ${url} [${res.status}]:`, {
          status: res.status,
          message,
          response: json,
        });
      }

      if (!silent && !localRoute && !isPublicAuth && isAuthError(res.status, message)) {
        redirectToLogin();
      }

      return { data: json, error: message, status: res.status, ok: false };
    }

    logger.api(method, url, res.status, json);
    return { data: json, error: null, status: res.status, ok: true };
  } catch (err) {
    const message = getNetworkErrorMessage(err);
    if (silent) {
      logger.debug(`[HTTP Network Handled] ${method} ${url}:`, message);
    } else {
      logger.error(`[HTTP Network Error] ${method} ${url}:`, message);
    }
    return { data: null, error: message, status: 0, ok: false };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
