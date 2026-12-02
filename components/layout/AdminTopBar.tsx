"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
} from "lucide-react";
import { NotificationPopover } from "@features/notifications/components/NotificationPopover";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { resolveBreadcrumbs } from "./nav-config";
import { cn } from "@/lib/utils";

export interface AdminTopBarProps {
  onOpenMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
}

function getInitials(
  firstName?: string,
  lastName?: string,
  email?: string
): string {
  const f = firstName?.trim()?.[0] ?? "";
  const l = lastName?.trim()?.[0] ?? "";
  if (f || l) return `${f}${l}`.toUpperCase();
  if (email) return email.slice(0, 2).toUpperCase();
  return "AD";
}

export function AdminTopBar({
  onOpenMobileSidebar,
  onOpenCommandPalette,
}: AdminTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, logout } = useAdminAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen]);

  const breadcrumbs = resolveBreadcrumbs(pathname);
  const fullName = admin
    ? `${admin.firstName ?? ""} ${admin.lastName ?? ""}`.trim() || admin.email
    : "Admin";
  const initials = getInitials(
    admin?.firstName,
    admin?.lastName,
    admin?.email
  );
  const avatarSrc = admin?.avatarUrl ?? admin?.imageUrl ?? null;

  return (
    <header className="sticky top-0 z-20 h-14 shrink-0 border-b border-border bg-card/85 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* ─── Left: Mobile Hamburger + Breadcrumb Trail ─── */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm min-w-0"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <div key={`${crumb.label}-${idx}`} className="flex items-center gap-1.5 min-w-0">
                {idx > 0 && (
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60 shrink-0" />
                )}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="text-muted-foreground hover:text-foreground font-medium transition-colors truncate"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={cn(
                      "truncate",
                      isLast
                        ? "font-bold text-foreground tracking-tight"
                        : "text-muted-foreground font-medium"
                    )}
                  >
                    {crumb.label}
                  </span>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      {/* ─── Right: Cmd+K Search, Notifications & Profile Menu ─── */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Search / Command Palette Trigger */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Search or jump to page (Ctrl+K)"
          className="inline-flex items-center gap-2.5 h-9 px-3 sm:w-56 md:w-64 rounded-xl border border-border/80 bg-secondary/55 hover:bg-secondary text-muted-foreground hover:text-foreground text-xs transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden sm:inline flex-1 text-left truncate">
            Search or jump to…
          </span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-border bg-card text-[10px] font-mono text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        {/* Live Notifications Bell */}
        <NotificationPopover />

        {/* Admin Account Dropdown */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            className={cn(
              "inline-flex items-center gap-2.5 h-9 pl-1.5 pr-2.5 rounded-xl border transition-colors cursor-pointer",
              menuOpen
                ? "bg-secondary border-border text-foreground"
                : "bg-card hover:bg-secondary/70 border-border/80 text-foreground"
            )}
          >
            {avatarSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarSrc}
                alt={fullName}
                className="w-6 h-6 rounded-lg object-cover shrink-0"
              />
            ) : (
              <span className="w-6 h-6 rounded-lg bg-[#0364FF]/12 text-[#0364FF] dark:text-[#6FA6FF] text-[10px] font-bold flex items-center justify-center shrink-0">
                {initials}
              </span>
            )}
            <span className="hidden md:inline text-xs font-semibold max-w-[130px] truncate">
              {fullName}
            </span>
          </button>

          {menuOpen && (
            <div
              role="menu"
              className="absolute right-0 top-11 w-56 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl z-50 overflow-hidden py-1.5"
            >
              <div className="px-3.5 py-2.5 border-b border-border/70">
                <p className="text-xs font-bold text-foreground truncate">
                  {fullName}
                </p>
                {admin?.email && (
                  <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                    {admin.email}
                  </p>
                )}
              </div>

              <div className="p-1.5 space-y-0.5">
                <Link
                  href="/settings"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-muted-foreground" />
                  <span>Account &amp; Appearance</span>
                </Link>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                    router.replace("/login");
                  }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
