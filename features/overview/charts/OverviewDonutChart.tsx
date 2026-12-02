"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PieChart } from "lucide-react";
import type { OverviewDistributionSlice } from "../types/overview.types";

export interface DonutModeOption {
  id: string;
  label: string;
  centerLabel: string;
  slices: OverviewDistributionSlice[];
}

export interface OverviewDonutChartProps {
  title: string;
  subtitle?: string;
  slices?: OverviewDistributionSlice[];
  centerLabel?: string;
  modes?: DonutModeOption[];
  isLoading?: boolean;
  actionHref?: string;
  actionLabel?: string;
}

const RADIUS = 48;
const STROKE = 16;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function OverviewDonutChart({
  title,
  subtitle,
  slices = [],
  centerLabel = "Total",
  modes,
  isLoading = false,
  actionHref,
  actionLabel,
}: OverviewDonutChartProps) {
  const [activeModeId, setActiveModeId] = useState<string>(
    modes?.[0]?.id ?? "default"
  );
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const activeMode = modes?.find((m) => m.id === activeModeId) ?? modes?.[0];
  const resolvedSlices = activeMode ? activeMode.slices : slices;
  const resolvedCenterLabel = activeMode
    ? activeMode.centerLabel
    : centerLabel;

  const total = useMemo(
    () => resolvedSlices.reduce((sum, s) => sum + Math.max(0, s.value), 0),
    [resolvedSlices]
  );

  const segments = useMemo(() => {
    if (total === 0) return [];
    let cumulative = 0;

    return resolvedSlices.map((slice) => {
      const value = Math.max(0, slice.value);
      const fraction = value / total;
      const dashLength = fraction * CIRCUMFERENCE;
      const dashOffset = -cumulative * CIRCUMFERENCE;
      cumulative += fraction;

      return {
        ...slice,
        value,
        percent: Math.round(fraction * 100),
        dashLength,
        dashOffset,
      };
    });
  }, [resolvedSlices, total]);

  const activeSegment =
    hoveredKey !== null
      ? (segments.find((s) => s.key === hoveredKey) ?? null)
      : null;

  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4">
      {/* ─── Header & Optional Mode Tabs ─── */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
            <h2 className="text-sm font-bold text-foreground">{title}</h2>
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>

        {modes && modes.length > 1 ? (
          <div className="inline-flex items-center rounded-xl bg-secondary/70 p-0.5 border border-border text-[11px]">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveModeId(m.id);
                  setHoveredKey(null);
                }}
                className={`px-2 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
                  activeMode?.id === m.id
                    ? "bg-card text-foreground shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        ) : actionHref && actionLabel ? (
          <Link
            href={actionHref}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0364FF] dark:text-[#6FA6FF] hover:underline"
          >
            {actionLabel}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        ) : null}
      </div>

      {/* ─── Donut (Top) & Legend (Below) ─── */}
      {isLoading ? (
        <div className="flex flex-col items-center gap-5 py-3 animate-pulse">
          <div className="w-36 h-36 rounded-full bg-secondary shrink-0" />
          <div className="w-full space-y-2">
            <div className="h-7 rounded-xl bg-secondary w-full" />
            <div className="h-7 rounded-xl bg-secondary w-full" />
            <div className="h-7 rounded-xl bg-secondary w-full" />
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          {/* Interactive SVG Ring */}
          <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 128 128" className="w-36 h-36 -rotate-90">
              <circle
                cx="64"
                cy="64"
                r={RADIUS}
                fill="none"
                className="stroke-secondary"
                strokeWidth={STROKE}
              />
              {segments.map((seg) => {
                if (seg.value === 0) return null;
                const isHovered = hoveredKey === seg.key;
                return (
                  <circle
                    key={seg.key}
                    cx="64"
                    cy="64"
                    r={RADIUS}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isHovered ? STROKE + 3 : STROKE}
                    strokeDasharray={`${seg.dashLength} ${CIRCUMFERENCE}`}
                    strokeDashoffset={seg.dashOffset}
                    className="transition-all duration-150 cursor-pointer"
                    opacity={hoveredKey && !isHovered ? 0.35 : 1}
                    onMouseEnter={() => setHoveredKey(seg.key)}
                    onMouseLeave={() => setHoveredKey(null)}
                  />
                );
              })}
            </svg>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4 gap-0.5">
              <span className="text-xl font-bold text-foreground tabular-nums leading-none">
                {activeSegment
                  ? activeSegment.value.toLocaleString()
                  : total.toLocaleString()}
              </span>
              <span className="text-[10px] font-medium text-muted-foreground truncate max-w-20 leading-tight">
                {activeSegment
                  ? `${activeSegment.percent}% · ${activeSegment.label}`
                  : resolvedCenterLabel}
              </span>
            </div>
          </div>

          {/* Interactive Legend Rows Below */}
          <div className="w-full space-y-1.5 min-w-0">
            {resolvedSlices.map((slice) => {
              const seg = segments.find((s) => s.key === slice.key);
              const pct = seg?.percent ?? 0;
              const isHighlighted = hoveredKey === slice.key;

              const rowBody = (
                <div
                  onMouseEnter={() => setHoveredKey(slice.key)}
                  onMouseLeave={() => setHoveredKey(null)}
                  className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-xs transition-colors min-w-0 ${
                    isHighlighted
                      ? "bg-secondary border-border"
                      : "bg-secondary/30 border-transparent hover:border-border/70"
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="font-medium text-foreground truncate">
                      {slice.label}
                    </span>
                  </span>
                  <span className="flex items-center gap-2.5 shrink-0 tabular-nums">
                    <span className="text-[11px] text-muted-foreground">
                      {pct}%
                    </span>
                    <span className="font-bold text-foreground min-w-6 text-right">
                      {slice.value.toLocaleString()}
                    </span>
                  </span>
                </div>
              );

              return slice.href ? (
                <Link key={slice.key} href={slice.href} className="block min-w-0">
                  {rowBody}
                </Link>
              ) : (
                <div key={slice.key} className="min-w-0">
                  {rowBody}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
