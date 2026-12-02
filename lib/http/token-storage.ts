const ACCESS_TOKEN_KEY = "brdgr_admin_token";
const REFRESH_TOKEN_KEY = "brdgr_admin_refresh_token";

function sanitizeToken(raw: string | null): string | null {
  if (!raw || raw === "undefined" || raw === "null" || raw.trim() === "") {
    return null;
  }
  return raw;
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return sanitizeToken(localStorage.getItem(ACCESS_TOKEN_KEY));
}

export function setAccessToken(token: string | null | undefined): void {
  if (typeof window === "undefined") return;
  const clean = sanitizeToken(token ?? null);
  if (!clean) {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    return;
  }
  localStorage.setItem(ACCESS_TOKEN_KEY, clean);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return sanitizeToken(localStorage.getItem(REFRESH_TOKEN_KEY));
}

export function setRefreshToken(token: string | null | undefined): void {
  if (typeof window === "undefined") return;
  const clean = sanitizeToken(token ?? null);
  if (!clean) {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    return;
  }
  localStorage.setItem(REFRESH_TOKEN_KEY, clean);
}

export function clearAuthTokens(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}
