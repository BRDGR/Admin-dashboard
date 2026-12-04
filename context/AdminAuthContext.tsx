"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { loginAdmin } from "@features/auth/api/auth.api";
import { getAdminProfile } from "@features/account-settings/api/admin-profile.api";
import {
  AUTH_STORAGE_KEYS,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
  setSessionPersistence,
  clearAuthTokens,
  isJwtExpired,
} from "@http/token-storage";
import { refreshSessionSingleFlight } from "@http/token-refresh";
import { buildLoginUrl } from "@http/url";
import type { StaffMember } from "@features/staff/types/staff.types";
import type { LoginCredentials } from "@features/auth/types/auth.types";

interface AdminAuthContextValue {
  admin: StaffMember | null;
  token: string | null;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;
  login: (payload: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<StaffMember | null>;
  clearError: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

const ALLOWED_ADMIN_ROLES = new Set([
  "admin",
  "ops_admin",
  "super_admin",
  "staff",
  "reviewer",
  "support",
]);

const IDLE_TIMEOUT_MS = 30 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 15_000;

function validateAdminAccess(user: StaffMember): string | null {
  const effectiveRole = (user.staffRole ?? user.role ?? "").toLowerCase();
  if (!ALLOWED_ADMIN_ROLES.has(effectiveRole)) {
    return "Access denied. Admin credentials required.";
  }
  if (user.isActive === false) {
    return "This admin account is currently inactive. Contact a Super Admin.";
  }
  return null;
}

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  // Always start with identical state on SSR & initial client hydration to avoid
  // hydration mismatches when reading browser-only token storage.
  const [admin, setAdmin] = useState<StaffMember | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const lastActivityRef = useRef<number>(0);

  const logout = useCallback(() => {
    clearAuthTokens();
    queryClient.clear();
    setToken(null);
    setAdmin(null);
  }, [queryClient]);

  const refreshProfile = useCallback(async (): Promise<StaffMember | null> => {
    try {
      const user = await getAdminProfile();
      const accessViolation = validateAdminAccess(user);
      if (accessViolation) {
        logout();
        setError(accessViolation);
        return null;
      }
      setAdmin(user);
      return user;
    } catch {
      return null;
    }
  }, [logout]);

  // Listen for silent token refresh + external session expiry + cross-tab logout
  useEffect(() => {
    const onRefreshed = (e: Event) => {
      const detail = (e as CustomEvent<{ accessToken?: string }>).detail;
      if (detail?.accessToken) {
        setToken(detail.accessToken);
      }
    };

    const onExpired = () => {
      queryClient.clear();
      setToken(null);
      setAdmin(null);
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key !== AUTH_STORAGE_KEYS.ACCESS_TOKEN) return;
      const latest = getAccessToken();
      if (!latest) {
        queryClient.clear();
        setToken(null);
        setAdmin(null);
      } else {
        setToken(latest);
      }
    };

    window.addEventListener("brdgr:token-refreshed", onRefreshed);
    window.addEventListener("brdgr:session-expired", onExpired);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("brdgr:token-refreshed", onRefreshed);
      window.removeEventListener("brdgr:session-expired", onExpired);
      window.removeEventListener("storage", onStorage);
    };
  }, [queryClient]);

  // Bootstrap & validate session on mount (with proactive refresh if access JWT expired)
  useEffect(() => {
    let cancelled = false;

    async function bootstrapSession() {
      try {
        let activeAccess = getAccessToken();
        const refresh = getRefreshToken();

        if (!activeAccess || isJwtExpired(activeAccess)) {
          if (refresh) {
            activeAccess = await refreshSessionSingleFlight();
          } else {
            activeAccess = null;
          }
        }

        if (!activeAccess) {
          clearAuthTokens();
          return;
        }

        const user = await getAdminProfile();
        if (cancelled) return;

        const accessViolation = validateAdminAccess(user);
        if (accessViolation) {
          clearAuthTokens();
          queryClient.clear();
          setToken(null);
          setAdmin(null);
          setError(accessViolation);
          return;
        }

        setAdmin(user);
        setToken(getAccessToken() ?? activeAccess);
      } catch {
        if (cancelled) return;
        clearAuthTokens();
        queryClient.clear();
        setToken(null);
        setAdmin(null);
      } finally {
        if (!cancelled) {
          setIsInitializing(false);
        }
      }
    }

    void bootstrapSession();

    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  // Idle inactivity auto-logout (30 minutes) while authenticated
  useEffect(() => {
    if (!token) return;

    lastActivityRef.current = Date.now();
    let timerId = window.setTimeout(handleIdleTimeout, IDLE_TIMEOUT_MS);

    function handleIdleTimeout() {
      logout();
      if (window.location.pathname !== "/login") {
        const loginUrl = buildLoginUrl({
          nextPath: `${window.location.pathname}${window.location.search}`,
          reason: "idle",
        });
        window.location.replace(loginUrl);
      }
    }

    function recordActivity() {
      const now = Date.now();
      if (now - lastActivityRef.current < ACTIVITY_THROTTLE_MS) return;
      lastActivityRef.current = now;
      window.clearTimeout(timerId);
      timerId = window.setTimeout(handleIdleTimeout, IDLE_TIMEOUT_MS);
    }

    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "focus",
      "scroll",
    ];
    for (const evt of events) {
      window.addEventListener(evt, recordActivity, { passive: true });
    }

    return () => {
      window.clearTimeout(timerId);
      for (const evt of events) {
        window.removeEventListener(evt, recordActivity);
      }
    };
  }, [token, logout]);

  const login = useCallback(
    async ({ email, password, rememberDevice = true }: LoginCredentials) => {
      setIsLoading(true);
      setError(null);
      try {
        const session = await loginAdmin({ email, password });

        const accessViolation = validateAdminAccess(session.user);
        if (accessViolation) {
          throw new Error(accessViolation);
        }

        setSessionPersistence(rememberDevice);
        setAccessToken(session.accessToken, rememberDevice);
        setRefreshToken(session.refreshToken, rememberDevice);
        setToken(session.accessToken);
        setAdmin(session.user);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Login failed";
        setError(msg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      admin,
      token,
      isLoading,
      isInitializing,
      error,
      login,
      logout,
      refreshProfile,
      clearError,
    }),
    [
      admin,
      token,
      isLoading,
      isInitializing,
      error,
      login,
      logout,
      refreshProfile,
      clearError,
    ]
  );

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within <AdminAuthProvider>");
  return ctx;
}
