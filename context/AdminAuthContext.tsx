"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { loginAdmin } from "@features/auth/api/auth.api";
import { getAdminProfile } from "@features/account-settings/api/admin-profile.api";
import {
  getAccessToken,
  setAccessToken,
  setRefreshToken,
  clearAuthTokens,
} from "@http/token-storage";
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

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  // Always start with identical state on SSR & initial client hydration to avoid
  // hydration mismatches when reading browser-only token storage.
  const [admin, setAdmin] = useState<StaffMember | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async (): Promise<StaffMember | null> => {
    try {
      const user = await getAdminProfile();
      setAdmin(user);
      return user;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    const onRefreshed = (e: Event) => {
      const detail = (e as CustomEvent<{ accessToken?: string }>).detail;
      if (detail?.accessToken) {
        setToken(detail.accessToken);
      }
    };
    window.addEventListener("brdgr:token-refreshed", onRefreshed);
    return () => window.removeEventListener("brdgr:token-refreshed", onRefreshed);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const stored = getAccessToken();

    if (!stored) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setIsInitializing(false);
        }
      });
      return () => {
        cancelled = true;
      };
    }

    getAdminProfile()
      .then((user) => {
        if (cancelled) return;
        setAdmin(user);
        setToken(getAccessToken() ?? stored);
      })
      .catch(() => {
        if (cancelled) return;
        clearAuthTokens();
        setToken(null);
      })
      .finally(() => {
        if (!cancelled) {
          setIsInitializing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async ({ email, password }: LoginCredentials) => {
    setIsLoading(true);
    setError(null);
    try {
      const session = await loginAdmin({ email, password });

      if (!ALLOWED_ADMIN_ROLES.has((session.user.role ?? "").toLowerCase())) {
        throw new Error("Access denied. Admin credentials required.");
      }

      setAccessToken(session.accessToken);
      setRefreshToken(session.refreshToken);
      setToken(session.accessToken);
      setAdmin(session.user);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearAuthTokens();
    setToken(null);
    setAdmin(null);
  }, []);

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
