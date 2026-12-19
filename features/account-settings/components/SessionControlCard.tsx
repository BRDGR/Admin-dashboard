"use client";

import { useRouter } from "next/navigation";
import { LogOut, Shield } from "lucide-react";
import { Button } from "@ui/Button";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { useAdminProfile } from "../hooks/use-admin-profile";

export function SessionControlCard() {
  const router = useRouter();
  const { admin: sessionAdmin, logout } = useAdminAuth();
  const { data: liveProfile } = useAdminProfile();

  const profile = liveProfile ?? sessionAdmin;

  const handleSignOut = () => {
    logout();
    router.replace("/login");
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl border border-border bg-secondary/50 flex items-center justify-center text-muted-foreground shrink-0">
          <Shield className="w-4 h-4" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-foreground">
            Current Browser Session
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Authenticated as{" "}
            <span className="font-medium text-foreground">
              {profile?.email ?? "Admin"}
            </span>{" "}
            with automatic JWT refresh protection enabled.
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        leftIcon={<LogOut className="w-3.5 h-3.5 text-rose-500" />}
        onClick={handleSignOut}
        className="shrink-0 hover:border-rose-500/40 hover:text-rose-600 dark:hover:text-rose-400"
      >
        Sign Out
      </Button>
    </div>
  );
}
