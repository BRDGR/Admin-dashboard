import {
  clearAuthTokens,
  getRefreshToken,
  isJwtExpired,
  setAccessToken,
  setRefreshToken,
} from "./token-storage";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://brdgr-api.onrender.com/api/v1";

const REFRESH_ENDPOINT = "/auth/refresh-token";

let activeRefreshPromise: Promise<string | null> | null = null;

/**
 * Single-flight silent token rotation via `GET /auth/refresh-token`.
 * Concurrent 401 responses share the same in-flight promise.
 */
export async function refreshSessionSingleFlight(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  if (isJwtExpired(refreshToken, 5)) {
    clearAuthTokens();
    return null;
  }

  if (activeRefreshPromise) return activeRefreshPromise;

  activeRefreshPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}${REFRESH_ENDPOINT}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${refreshToken}`,
        },
      });

      if (!res.ok) return null;

      const text = await res.text();
      if (!text) return null;

      const json = JSON.parse(text) as {
        error?: boolean;
        data?: {
          tokens?: { accessToken?: string; refreshToken?: string };
          accessToken?: string;
          refreshToken?: string;
        };
      };

      if (!json || json.error) return null;

      const nextAccess =
        json.data?.tokens?.accessToken ?? json.data?.accessToken ?? null;
      const nextRefresh =
        json.data?.tokens?.refreshToken ?? json.data?.refreshToken ?? null;

      if (!nextAccess) return null;

      setAccessToken(nextAccess);
      if (nextRefresh) setRefreshToken(nextRefresh);

      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("brdgr:token-refreshed", {
            detail: { accessToken: nextAccess },
          })
        );
      }

      return nextAccess;
    } catch {
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}
