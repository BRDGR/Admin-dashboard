"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type TableDensity = "comfortable" | "compact";

interface UiPreferencesContextValue {
  tableDensity: TableDensity;
  setTableDensity: (density: TableDensity) => void;
}

const STORAGE_KEY_DENSITY = "brdgr_admin_table_density";
const DENSITY_EVENT = "brdgr:table-density-change";

const UiPreferencesContext = createContext<UiPreferencesContextValue | null>(
  null
);

function getDensitySnapshot(): TableDensity {
  if (typeof window === "undefined") return "comfortable";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_DENSITY);
    if (saved === "compact" || saved === "comfortable") {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return "comfortable";
}

function getDensityServerSnapshot(): TableDensity {
  return "comfortable";
}

function subscribeDensity(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY_DENSITY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(DENSITY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DENSITY_EVENT, callback);
  };
}

export function UiPreferencesProvider({ children }: { children: ReactNode }) {
  const tableDensity = useSyncExternalStore(
    subscribeDensity,
    getDensitySnapshot,
    getDensityServerSnapshot
  );

  const setTableDensity = useCallback((next: TableDensity) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY_DENSITY, next);
      } catch {
        // Ignore storage write errors
      }
      window.dispatchEvent(new Event(DENSITY_EVENT));
    }
  }, []);

  const value = useMemo<UiPreferencesContextValue>(
    () => ({ tableDensity, setTableDensity }),
    [tableDensity, setTableDensity]
  );

  return (
    <UiPreferencesContext.Provider value={value}>
      {children}
    </UiPreferencesContext.Provider>
  );
}

export function useUiPreferences(): UiPreferencesContextValue {
  const ctx = useContext(UiPreferencesContext);
  if (!ctx) {
    throw new Error(
      "useUiPreferences must be used within <UiPreferencesProvider>"
    );
  }
  return ctx;
}
