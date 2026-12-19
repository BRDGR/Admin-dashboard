"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  PanelLeftOpen,
  X,
} from "lucide-react";
import { BrdgrLogo } from "@ui/BrdgrLogo";
import { Tooltip } from "@ui/Tooltip";
import {
  ADMIN_NAV_GROUPS,
  isNavItemActive,
  isSubNavItemActive,
  type AdminNavItem,
} from "./nav-config";
import { cn } from "@/lib/utils";

export interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

/* ─── Single-Page Leaf Link ─── */
function SidebarSingleLink({
  item,
  active,
  collapsed,
  onNavigate,
}: {
  item: AdminNavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  return (
    <Tooltip
      content={item.label}
      side="right"
      offset={22}
      enabled={collapsed}
      wrapperClassName={collapsed ? "flex mx-auto w-fit" : "w-full"}
    >
      <Link
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group/nav relative flex items-center rounded-xl text-[13px] transition-all duration-150 select-none",
          collapsed
            ? "justify-center w-10 h-10"
            : "w-full gap-3 h-9 px-3",
          active
            ? "bg-[#0364FF]/[0.09] dark:bg-[#0364FF]/[0.18] text-[#0364FF] dark:text-[#6FA6FF] font-semibold"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 font-medium"
        )}
      >
        {active && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute top-2 bottom-2 w-[2.5px] rounded-r-full bg-[#0364FF]",
              collapsed ? "-left-3.5" : "left-0"
            )}
          />
        )}
        <Icon
          className={cn(
            "w-[17px] h-[17px] shrink-0 transition-colors",
            active
              ? "text-[#0364FF] dark:text-[#6FA6FF]"
              : "text-slate-400 dark:text-slate-500 group-hover/nav:text-slate-700 dark:group-hover/nav:text-slate-200"
          )}
        />
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>
    </Tooltip>
  );
}

/* ─── Collapsed Rail Portal Flyout for Dropdown Items ─── */
function SidebarRailFlyout({
  item,
  pathname,
  active,
}: {
  item: AdminNavItem;
  pathname: string;
  active: boolean;
}) {
  const Icon = item.icon;
  const children = item.children ?? [];

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null
  );
  const triggerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const computeCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = 40 + children.length * 34;
    const clampedTop = Math.max(
      12,
      Math.min(rect.top - 4, window.innerHeight - estimatedHeight - 12)
    );
    setCoords({
      top: clampedTop,
      left: rect.right + 20,
    });
  }, [children.length]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [open]);

  const handleEnter = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    computeCoords();
    setOpen(true);
  };

  const handleLeave = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 130);
  };

  return (
    <div
      ref={triggerRef}
      className="flex mx-auto w-fit"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <Link
        href={item.href}
        aria-label={item.label}
        className={cn(
          "group/nav relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-150 select-none",
          active
            ? "bg-[#0364FF]/[0.09] dark:bg-[#0364FF]/[0.18] text-[#0364FF] dark:text-[#6FA6FF]"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
        )}
      >
        {active && (
          <span
            aria-hidden="true"
            className="absolute -left-3.5 top-2 bottom-2 w-[2.5px] rounded-r-full bg-[#0364FF]"
          />
        )}
        <Icon
          className={cn(
            "w-[17px] h-[17px] shrink-0 transition-colors",
            active
              ? "text-[#0364FF] dark:text-[#6FA6FF]"
              : "text-slate-400 dark:text-slate-500 group-hover/nav:text-slate-700 dark:group-hover/nav:text-slate-200"
          )}
        />
      </Link>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            style={{ top: coords.top, left: coords.left }}
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            className="fixed z-[100] min-w-[200px] rounded-xl border border-border bg-popover text-popover-foreground shadow-xl p-1.5"
          >
            {/* Invisible hover bridge between 68px rail and flyout */}
            <div
              aria-hidden="true"
              className="absolute -left-5 inset-y-0 w-5"
            />

            <div className="px-2.5 py-1.5 mb-1 border-b border-border/70">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                {item.label}
              </p>
            </div>

            <div className="space-y-0.5">
              {children.map((sub) => {
                const subActive = isSubNavItemActive(pathname, sub, children);
                return (
                  <Link
                    key={sub.id}
                    href={sub.href}
                    onClick={() => setOpen(false)}
                    aria-current={subActive ? "page" : undefined}
                    className={cn(
                      "flex items-center justify-between gap-2 px-2.5 h-8 rounded-lg text-[12.5px] transition-colors select-none",
                      subActive
                        ? "bg-[#0364FF]/[0.10] dark:bg-[#0364FF]/[0.20] text-[#0364FF] dark:text-[#6FA6FF] font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 font-medium"
                    )}
                  >
                    <span className="truncate">{sub.label}</span>
                    {subActive && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-[#0364FF] dark:bg-[#6FA6FF] shrink-0"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

/* ─── Expanded Collapsible Dropdown Item ─── */
function SidebarDropdownItem({
  item,
  pathname,
  active,
  expanded,
  onToggleExpand,
  onNavigate,
}: {
  item: AdminNavItem;
  pathname: string;
  active: boolean;
  expanded: boolean;
  onToggleExpand: () => void;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const children = item.children ?? [];

  return (
    <div>
      <button
        type="button"
        onClick={onToggleExpand}
        aria-expanded={expanded}
        className={cn(
          "group/nav relative w-full flex items-center justify-between gap-2 h-9 px-3 rounded-xl text-[13px] transition-all duration-150 select-none cursor-pointer",
          active && !expanded
            ? "bg-[#0364FF]/[0.09] dark:bg-[#0364FF]/[0.18] text-[#0364FF] dark:text-[#6FA6FF] font-semibold"
            : active
            ? "text-slate-900 dark:text-slate-100 font-semibold hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 font-medium"
        )}
      >
        {active && !expanded && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r-full bg-[#0364FF]"
          />
        )}

        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={cn(
              "w-[17px] h-[17px] shrink-0 transition-colors",
              active
                ? "text-[#0364FF] dark:text-[#6FA6FF]"
                : "text-slate-400 dark:text-slate-500 group-hover/nav:text-slate-700 dark:group-hover/nav:text-slate-200"
            )}
          />
          <span className="truncate">{item.label}</span>
        </span>

        <ChevronDown
          className={cn(
            "w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-150",
            expanded ? "rotate-0" : "-rotate-90"
          )}
        />
      </button>

      {expanded && (
        <div className="ml-[19px] pl-3 mt-0.5 mb-1 border-l border-slate-200/90 dark:border-slate-800 space-y-0.5">
          {children.map((sub) => {
            const subActive = isSubNavItemActive(pathname, sub, children);

            return (
              <Link
                key={sub.id}
                href={sub.href}
                onClick={onNavigate}
                aria-current={subActive ? "page" : undefined}
                className={cn(
                  "relative flex items-center h-8 px-2.5 rounded-lg text-[12.5px] transition-colors select-none",
                  subActive
                    ? "bg-[#0364FF]/[0.09] dark:bg-[#0364FF]/[0.18] text-[#0364FF] dark:text-[#6FA6FF] font-semibold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 font-medium"
                )}
              >
                {subActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-[13px] top-2 bottom-2 w-[2px] rounded-full bg-[#0364FF]"
                  />
                )}
                <span className="truncate">{sub.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  isMobile = false,
}: {
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const mainGroups = ADMIN_NAV_GROUPS.filter((g) => g.placement === "main");
  const footerGroups = ADMIN_NAV_GROUPS.filter((g) => g.placement === "footer");
  const isRail = collapsed && !isMobile;

  // Manual expand/collapse overrides per dropdown id; defaults to open when route is active
  const [openOverrides, setOpenOverrides] = useState<Record<string, boolean>>(
    {}
  );

  const renderNavItem = (item: AdminNavItem) => {
    const active = isNavItemActive(pathname, item);
    const hasChildren = Boolean(item.children && item.children.length > 0);

    if (!hasChildren) {
      return (
        <SidebarSingleLink
          key={item.id}
          item={item}
          active={active}
          collapsed={isRail}
          onNavigate={onNavigate}
        />
      );
    }

    if (isRail) {
      return (
        <SidebarRailFlyout
          key={item.id}
          item={item}
          pathname={pathname}
          active={active}
        />
      );
    }

    const isExpanded = openOverrides[item.id] ?? active;

    return (
      <SidebarDropdownItem
        key={item.id}
        item={item}
        pathname={pathname}
        active={active}
        expanded={isExpanded}
        onToggleExpand={() =>
          setOpenOverrides((prev) => ({
            ...prev,
            [item.id]: !(prev[item.id] ?? active),
          }))
        }
        onNavigate={onNavigate}
      />
    );
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-sidebar text-sidebar-foreground">
      {/* ─── Brand Header (56px / h-14) ─── */}
      <div
        className={cn(
          "h-14 shrink-0 border-b border-sidebar-border flex items-center",
          isRail ? "justify-center px-2" : "justify-between px-4"
        )}
      >
        {isRail ? (
          <Tooltip content="Expand sidebar" side="right" offset={22}>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="group/expand relative w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <span className="transition-opacity duration-150 group-hover/expand:opacity-0">
                <BrdgrLogo asDiv size="sm" showWordmark={false} />
              </span>
              <PanelLeftOpen className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF] absolute opacity-0 group-hover/expand:opacity-100 transition-opacity duration-150" />
            </button>
          </Tooltip>
        ) : (
          <>
            <BrdgrLogo size="sm" showWordmark />

            {isMobile && (
              <button
                type="button"
                onClick={onNavigate}
                aria-label="Close navigation menu"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </>
        )}
      </div>

      {/* ─── Main Navigation Sections (Zero Horizontal Overflow) ─── */}
      <nav
        aria-label="Main navigation"
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-3",
          isRail ? "px-2 space-y-2.5" : "px-3 space-y-4"
        )}
      >
        {mainGroups.map((group, groupIdx) => (
          <div key={group.id} className="space-y-1">
            {isRail ? (
              groupIdx > 0 && (
                <div
                  aria-hidden="true"
                  className="mx-2 my-1.5 border-t border-sidebar-border/80"
                />
              )
            ) : (
              <p className="px-3 pb-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {group.label}
              </p>
            )}

            <div className="space-y-0.5">
              {group.items.map((item) => renderNavItem(item))}
            </div>
          </div>
        ))}
      </nav>

      {/* ─── Pinned Footer System Section (Staff Dropdown & Settings) ─── */}
      <div
        className={cn(
          "shrink-0 border-t border-sidebar-border py-2.5 space-y-0.5",
          isRail ? "px-2" : "px-3"
        )}
      >
        {footerGroups.map((group) =>
          group.items.map((item) => renderNavItem(item))
        )}
      </div>
    </div>
  );
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  return (
    <>
      {/* Desktop Sticky Sidebar + Persistent Border Edge Toggle */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 ease-out z-30",
          collapsed ? "w-[68px]" : "w-[248px]"
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
        />

        {/* Persistent Edge Handle — Vertically centered on the 56px header seam */}
        <div className="absolute -right-3 top-4 z-40">
          <Tooltip
            content={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            side="right"
            offset={10}
          >
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-6 h-6 rounded-full border border-border bg-card text-muted-foreground hover:text-[#0364FF] dark:hover:text-[#6FA6FF] hover:border-[#0364FF]/40 shadow-xs flex items-center justify-center transition-all cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronLeft className="w-3.5 h-3.5" />
              )}
            </button>
          </Tooltip>
        </div>
      </aside>

      {/* Mobile / Tablet Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] h-full border-r border-sidebar-border shadow-2xl">
            <SidebarContent
              collapsed={false}
              isMobile
              onNavigate={onCloseMobile}
            />
          </aside>
        </div>
      )}
    </>
  );
}
