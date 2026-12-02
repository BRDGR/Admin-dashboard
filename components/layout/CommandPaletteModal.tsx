"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search, User, X } from "lucide-react";
import { useUsers } from "@features/users/hooks/use-users";
import { ALL_SEARCHABLE_NAV_ENTRIES } from "./nav-config";
import { cn } from "@/lib/utils";

export interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
}

interface PaletteCommand {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  kind: "page" | "user";
  icon: React.ComponentType<{ className?: string }>;
}

export function CommandPaletteModal({
  open,
  onClose,
}: CommandPaletteModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(query.trim()), 240);
    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(focusTimer);
  }, [open]);

  const shouldSearchUsers = open && debouncedQuery.length >= 2;
  const { data: usersData, isFetching: isSearchingUsers } = useUsers(
    1,
    6,
    shouldSearchUsers ? debouncedQuery : ""
  );

  const commands = useMemo<PaletteCommand[]>(() => {
    const q = query.trim().toLowerCase();

    const matchedPages: PaletteCommand[] = ALL_SEARCHABLE_NAV_ENTRIES.filter(
      (entry) =>
        !q ||
        entry.label.toLowerCase().includes(q) ||
        (entry.parentLabel?.toLowerCase().includes(q) ?? false) ||
        entry.description.toLowerCase().includes(q)
    ).map((entry) => ({
      id: `page-${entry.id}`,
      title: entry.parentLabel
        ? `${entry.parentLabel} · ${entry.label}`
        : entry.label,
      subtitle: entry.description,
      href: entry.href,
      kind: "page",
      icon: entry.icon,
    }));

    const matchedUsers: PaletteCommand[] = shouldSearchUsers
      ? (usersData?.users ?? []).map((u) => {
          const fullName =
            `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.email;
          const targetHref =
            u.role === "partner"
              ? `/partners/${encodeURIComponent(u.id)}`
              : u.role === "client"
              ? `/clients?inspect=${encodeURIComponent(u.id)}`
              : `/users?search=${encodeURIComponent(u.email)}`;

          return {
            id: `user-${u.id}`,
            title: fullName,
            subtitle: `${u.email} · ${u.role}`,
            href: targetHref,
            kind: "user",
            icon: User,
          };
        })
      : [];

    return [...matchedPages, ...matchedUsers];
  }, [query, shouldSearchUsers, usersData]);

  const clampedIndex =
    commands.length > 0 ? Math.min(selectedIndex, commands.length - 1) : 0;

  if (!open) return null;

  function executeCommand(cmd: PaletteCommand | undefined) {
    if (!cmd) return;
    setQuery("");
    onClose();
    router.push(cmd.href);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4">
      <div
        aria-hidden="true"
        onClick={() => {
          setQuery("");
          onClose();
        }}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            setQuery("");
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((prev) =>
              commands.length > 0 ? (prev + 1) % commands.length : 0
            );
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((prev) =>
              commands.length > 0
                ? (prev - 1 + commands.length) % commands.length
                : 0
            );
          } else if (e.key === "Enter") {
            e.preventDefault();
            executeCommand(commands[clampedIndex]);
          }
        }}
        className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 px-4 h-12 border-b border-border">
          {isSearchingUsers ? (
            <Loader2 className="w-4 h-4 text-[#0364FF] animate-spin shrink-0" />
          ) : (
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          )}

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Jump to a workspace or search users by name/email…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />

          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedIndex(0);
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="p-1 rounded-md text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="px-1.5 py-0.5 rounded border border-border bg-secondary text-[10px] font-mono text-muted-foreground">
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div className="max-h-[340px] overflow-y-auto p-2">
          {commands.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No matching pages or users found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-0.5">
              {commands.map((cmd, idx) => {
                const Icon = cmd.icon;
                const active = idx === clampedIndex;

                return (
                  <button
                    key={cmd.id}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => executeCommand(cmd)}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer",
                      active
                        ? "bg-[#0364FF]/[0.10] dark:bg-[#0364FF]/[0.20] text-foreground"
                        : "text-foreground hover:bg-secondary/60"
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={cn(
                          "w-8 h-8 rounded-lg border flex items-center justify-center shrink-0",
                          active
                            ? "border-[#0364FF]/30 bg-[#0364FF]/10 text-[#0364FF] dark:text-[#6FA6FF]"
                            : "border-border bg-card text-muted-foreground"
                        )}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {cmd.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground truncate">
                          {cmd.subtitle}
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      className={cn(
                        "w-3.5 h-3.5 shrink-0 transition-opacity",
                        active
                          ? "opacity-100 text-[#0364FF] dark:text-[#6FA6FF]"
                          : "opacity-0"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
