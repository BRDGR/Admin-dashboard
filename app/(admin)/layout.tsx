"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AdminAppShell } from "@/components/layout/AdminAppShell";
import { useAdminAuth } from "@/context/AdminAuthContext";

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { token, isInitializing } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isInitializing && !token) {
      router.replace("/login");
    }
  }, [token, isInitializing, router]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#0364FF]" />
          <p className="text-xs font-medium text-muted-foreground">
            Loading admin workspace…
          </p>
        </div>
      </div>
    );
  }

  if (!token) return null;

  return <AdminAppShell>{children}</AdminAppShell>;
}
