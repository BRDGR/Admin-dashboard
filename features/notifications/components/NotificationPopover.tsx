"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Megaphone,
  ShieldCheck,
  Link2,
  GitPullRequest,
  Info,
  Loader2,
} from "lucide-react";
import {
  useNotifications,
  useUnreadNotificationsCount,
  useMarkNotificationRead,
  useMarkAllNotificationsRead,
  useDeleteNotification,
} from "../hooks/use-notifications";
import type { NotificationItem } from "../types/notifications.types";
import { cn, safeFormatDate } from "@/lib/utils";

function formatRelativeTime(isoStr?: string | null): string {
  if (!isoStr) return "";
  const ms = new Date(isoStr).getTime();
  if (Number.isNaN(ms)) return "";
  const diffMins = Math.floor((Date.now() - ms) / 60_000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return safeFormatDate(isoStr, "MMM d");
}

function NotificationTypeIcon({ type }: { type: string }) {
  const lower = type.toLowerCase();
  if (lower.includes("campaign")) {
    return <Megaphone className="w-3.5 h-3.5 text-[#0364FF] dark:text-[#6FA6FF]" />;
  }
  if (lower.includes("kyc")) {
    return <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
  }
  if (lower.includes("byop") || lower.includes("invite")) {
    return <Link2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
  }
  if (lower.includes("pending")) {
    return <GitPullRequest className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
  }
  return <Info className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />;
}

function resolveNotificationHref(item: NotificationItem): string | null {
  if (item.payload?.campaignId) {
    return `/campaigns/${encodeURIComponent(String(item.payload.campaignId))}`;
  }
  if (item.payload?.organizationId) {
    return `/organizations/${encodeURIComponent(
      String(item.payload.organizationId)
    )}`;
  }
  if (item.type.includes("kyc")) return "/kyc";
  if (item.type.includes("pending")) return "/pending-changes";
  return null;
}

export function NotificationPopover() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Polls lightweight GET /notifications/unread-count at rest
  const { data: unreadCountAtRest = 0 } = useUnreadNotificationsCount(
    "all",
    true
  );

  // Fetches full feed ONLY when popover is opened
  const { data: feedData, isLoading: isLoadingFeed } = useNotifications(
    { page: 1, limit: 20 },
    isOpen
  );

  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteNotif = useDeleteNotification();

  useEffect(() => {
    if (!isOpen) return;
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen]);

  const notifications = feedData?.notifications ?? [];
  const unreadCount = isOpen
    ? (feedData?.unreadCount ?? unreadCountAtRest)
    : unreadCountAtRest;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className={cn(
          "relative inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-colors cursor-pointer",
          isOpen
            ? "bg-secondary text-foreground border-border"
            : "bg-card hover:bg-secondary/70 text-muted-foreground hover:text-foreground border-border/80"
        )}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#0364FF] text-white text-[10px] font-bold tabular-nums flex items-center justify-center ring-2 ring-card">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-11 w-80 sm:w-96 rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl z-50 overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold tracking-tight text-foreground">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="text-[11px] font-mono text-muted-foreground">
                  ({unreadCount} unread)
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllRead.mutate(undefined)}
                disabled={markAllRead.isPending}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline disabled:opacity-50 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {isLoadingFeed ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              <span className="text-xs">Loading notifications…</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 px-6 text-center space-y-1.5">
              <p className="text-xs font-semibold text-foreground">
                You&apos;re all caught up
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Campaign submissions, KYC updates, and governance alerts will
                appear here.
              </p>
            </div>
          ) : (
            <div className="max-h-[360px] overflow-y-auto divide-y divide-border/70">
              {notifications.map((item) => {
                const isUnread = !item.readAt;
                const title = item.type.replace(/_/g, " ");
                const message =
                  item.payload?.message ??
                  item.payload?.campaignName ??
                  item.payload?.organizationName ??
                  title;
                const targetHref = resolveNotificationHref(item);

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "group relative px-4 py-3 flex items-start gap-3 transition-colors",
                      isUnread
                        ? "bg-[#0364FF]/[0.04] dark:bg-[#0364FF]/[0.08] hover:bg-[#0364FF]/[0.08] dark:hover:bg-[#0364FF]/[0.12]"
                        : "hover:bg-secondary/60"
                    )}
                  >
                    <div className="w-7 h-7 rounded-lg border border-border bg-card flex items-center justify-center shrink-0 mt-0.5">
                      <NotificationTypeIcon type={item.type} />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (isUnread) {
                          markRead.mutate({ id: item.id });
                        }
                        if (targetHref) {
                          setIsOpen(false);
                          router.push(targetHref);
                        }
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-foreground capitalize truncate">
                          {title}
                        </span>
                        {isUnread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0364FF] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed mt-0.5">
                        {message}
                      </p>
                      <p
                        title={safeFormatDate(
                          item.createdAt || item.sentAt,
                          "MMM d, yyyy · HH:mm:ss 'UTC'"
                        )}
                        className="text-[10px] font-mono text-muted-foreground/80 mt-1"
                      >
                        {formatRelativeTime(item.createdAt || item.sentAt)}
                      </p>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                      {isUnread && (
                        <button
                          type="button"
                          onClick={() => markRead.mutate({ id: item.id })}
                          title="Mark as read"
                          aria-label="Mark notification as read"
                          className="w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-[#0364FF] hover:bg-secondary transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteNotif.mutate({ id: item.id })}
                        title="Delete notification"
                        aria-label="Delete notification"
                        className="w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
