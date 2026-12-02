"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type EntityProfileTarget =
  | { kind: "organization"; id: string }
  | { kind: "partner"; id: string };

interface EntityProfileContextValue {
  activeTarget: EntityProfileTarget | null;
  hasBack: boolean;
  openOrganizationProfile: (orgId: string) => void;
  openPartnerProfile: (partnerUserId: string) => void;
  goBackEntityProfile: () => void;
  closeEntityProfile: () => void;
}

const EntityProfileContext = createContext<EntityProfileContextValue | null>(
  null
);

export function EntityProfileProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<EntityProfileTarget[]>([]);

  const pushTarget = useCallback((next: EntityProfileTarget) => {
    if (!next.id) return;
    setStack((prev) => {
      const top = prev[prev.length - 1];
      if (top && top.kind === next.kind && top.id === next.id) {
        return prev;
      }
      return [...prev, next];
    });
  }, []);

  const openOrganizationProfile = useCallback(
    (orgId: string) => pushTarget({ kind: "organization", id: orgId }),
    [pushTarget]
  );

  const openPartnerProfile = useCallback(
    (partnerUserId: string) =>
      pushTarget({ kind: "partner", id: partnerUserId }),
    [pushTarget]
  );

  const goBackEntityProfile = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : []));
  }, []);

  const closeEntityProfile = useCallback(() => {
    setStack([]);
  }, []);

  const activeTarget = stack.length > 0 ? stack[stack.length - 1] : null;
  const hasBack = stack.length > 1;

  const value = useMemo<EntityProfileContextValue>(
    () => ({
      activeTarget,
      hasBack,
      openOrganizationProfile,
      openPartnerProfile,
      goBackEntityProfile,
      closeEntityProfile,
    }),
    [
      activeTarget,
      hasBack,
      openOrganizationProfile,
      openPartnerProfile,
      goBackEntityProfile,
      closeEntityProfile,
    ]
  );

  return (
    <EntityProfileContext.Provider value={value}>
      {children}
    </EntityProfileContext.Provider>
  );
}

export function useEntityProfile(): EntityProfileContextValue {
  const ctx = useContext(EntityProfileContext);
  if (!ctx) {
    throw new Error(
      "useEntityProfile must be used within <EntityProfileProvider>"
    );
  }
  return ctx;
}
