"use client";

import {
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export interface TooltipProps {
  content: ReactNode;
  side?: "right" | "bottom" | "top";
  offset?: number;
  enabled?: boolean;
  delayMs?: number;
  children: ReactNode;
  className?: string;
  wrapperClassName?: string;
}

interface Coords {
  top: number;
  left: number;
}

export function Tooltip({
  content,
  side = "right",
  offset = 10,
  enabled = true,
  delayMs = 100,
  children,
  className,
  wrapperClassName,
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<Coords | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const computeCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();

    if (side === "right") {
      setCoords({
        top: rect.top + rect.height / 2,
        left: rect.right + offset,
      });
    } else if (side === "top") {
      setCoords({
        top: rect.top - offset,
        left: rect.left + rect.width / 2,
      });
    } else {
      setCoords({
        top: rect.bottom + offset,
        left: rect.left + rect.width / 2,
      });
    }
  }, [side, offset]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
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

  if (!enabled || !content) {
    return <>{children}</>;
  }

  const handleOpen = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    computeCoords();
    timerRef.current = setTimeout(() => {
      computeCoords();
      setOpen(true);
    }, delayMs);
  };

  const handleClose = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(false);
  };

  const transformCls =
    side === "right"
      ? "-translate-y-1/2"
      : side === "top"
      ? "-translate-x-1/2 -translate-y-full"
      : "-translate-x-1/2";

  return (
    <span
      ref={triggerRef}
      className={cn("inline-flex items-center", wrapperClassName)}
      onMouseEnter={handleOpen}
      onMouseLeave={handleClose}
      onFocus={handleOpen}
      onBlur={handleClose}
    >
      {children}
      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            style={{ top: coords.top, left: coords.left }}
            className={cn(
              "pointer-events-none fixed z-[100] whitespace-nowrap rounded-lg bg-slate-900 dark:bg-slate-800 border border-slate-800 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg",
              transformCls,
              className
            )}
          >
            {content}
          </div>,
          document.body
        )}
    </span>
  );
}
