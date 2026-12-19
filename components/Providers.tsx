"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { useState } from "react";
import { AdminAuthProvider } from "@/context/AdminAuthContext";
import { EntityProfileProvider } from "@/context/EntityProfileContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { UiPreferencesProvider } from "@/context/UiPreferencesContext";

function ThemeSyncedToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster richColors position="top-right" theme={resolvedTheme} />;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 30_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <ThemeProvider>
      <UiPreferencesProvider>
        <QueryClientProvider client={queryClient}>
          <AdminAuthProvider>
            <EntityProfileProvider>
              {children}
              <ThemeSyncedToaster />
            </EntityProfileProvider>
          </AdminAuthProvider>
        </QueryClientProvider>
      </UiPreferencesProvider>
    </ThemeProvider>
  );
}

type ReactNode = React.ReactNode;
