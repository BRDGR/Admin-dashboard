const ACCESS_TOKEN_KEY = "brdgr_admin_token";
const REFRESH_TOKEN_KEY = "brdgr_admin_refresh_token";
const PERSIST_PREF_KEY = "brdgr_admin_persist_session";

export const AUTH_STORAGE_KEYS = {
  ACCESS_TOKEN: ACCESS_TOKEN_KEY,
  REFRESH_TOKEN: REFRESH_TOKEN_KEY,
  PERSIST_PREF: PERSIST_PREF_KEY,
} as const;

function sanitizeToken(raw: string | null): string | null {
  if (!raw || raw === "undefined" || raw === "null" || raw.trim() === "") {
    return null;
  }
  return raw;
}

export function getSessionPersistence(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(PERSIST_PREF_KEY) !== "0";
}

export function setSessionPersistence(persistent: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PERSIST_PREF_KEY, persistent ? "1" : "0");
}

function readTokenFromStorages(key: string): string | null {
  if (typeof window === "undefined") return null;
  const fromSession = sanitizeToken(sessionStorage.getItem(key));
  if (fromSession) return fromSession;
  return sanitizeToken(localStorage.getItem(key));
}

function writeTokenToSelectedStorage(
  key: string,
  token: string | null | undefined,
  persistent?: boolean
): void {
  if (typeof window === "undefined") return;
  const clean = sanitizeToken(token ?? null);
  sessionStorage.removeItem(key);
  localStorage.removeItem(key);
  if (!clean) return;

  const usePersistent = persistent ?? getSessionPersistence();
  if (usePersistent) {
    localStorage.setItem(key, clean);
  } else {
    sessionStorage.setItem(key, clean);
  }
}

export function getAccessToken(): string | null {
  return readTokenFromStorages(ACCESS_TOKEN_KEY);
}

export function setAccessToken(
  token: string | null | undefined,
  persistent?: boolean
): void {
  writeTokenToSelectedStorage(ACCESS_TOKEN_KEY, token, persistent);
}

export function getRefreshToken(): string | null {
  return readTokenFromStorages(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(
  token: string | null | undefined,
  persistent?: boolean
): void {
  writeTokenToSelectedStorage(REFRESH_TOKEN_KEY, token, persistent);
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
}

/**
 * Safely reads a JWT's `exp` timestamp (ms) for client-side expiry pre-checks.
 * Returns `null` for non-JWT / opaque tokens or malformed payloads.
 */
export function decodeJwtExpMs(token: string | null): number | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const json = atob(padded);
    const payload = JSON.parse(json) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function isJwtExpired(
  token: string | null,
  bufferSeconds = 30
): boolean {
  const expMs = decodeJwtExpMs(token);
  if (expMs === null) return false;
  return Date.now() + bufferSeconds * 1000 >= expMs;
}
