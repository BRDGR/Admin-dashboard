"use client";

import { useMemo, useState } from "react";
import { Activity, TrendingUp } from "lucide-react";
import type { OverviewPoint } from "../types/overview.types";

type ChartMode = "timeline" | "vsUsers";
type SeriesKey =
  | "totalUsers"
  | "activePartners"
  | "activeCampaigns"
  | "activePartnerships";

interface SeriesConfig {
  key: SeriesKey;
  label: string;
  color: string;
  fillId: string;
}

const SERIES_LIST: SeriesConfig[] = [
  {
    key: "totalUsers",
    label: "Users",
    color: "#0364FF",
    fillId: "grad-users",
  },
  {
    key: "activePartners",
    label: "Eligible Partners",
    color: "#10B981",
    fillId: "grad-partners",
  },
  {
    key: "activeCampaigns",
    label: "Live Campaigns",
    color: "#F59E0B",
    fillId: "grad-campaigns",
  },
  {
    key: "activePartnerships",
    label: "Partnerships",
    color: "#8B5CF6",
    fillId: "grad-partnerships",
  },
];

export interface OverviewGrowthChartProps {
  timelineSeries: OverviewPoint[];
  vsUsersSeries: OverviewPoint[];
  isLoading?: boolean;
}

const SVG_WIDTH = 680;
const SVG_HEIGHT = 240;
const PAD_LEFT = 44;
const PAD_RIGHT = 18;
const PAD_TOP = 18;
const PAD_BOTTOM = 30;

export function OverviewGrowthChart({
  timelineSeries,
  vsUsersSeries,
  isLoading = false,
}: OverviewGrowthChartProps) {
  const [mode, setMode] = useState<ChartMode>("timeline");
  const [enabledSeries, setEnabledSeries] = useState<
    Record<SeriesKey, boolean>
  >({
    totalUsers: true,
    activePartners: true,
    activeCampaigns: true,
    activePartnerships: true,
  });
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = mode === "timeline" ? timelineSeries : vsUsersSeries;
  const activeConfigs = useMemo(
    () => SERIES_LIST.filter((s) => enabledSeries[s.key]),
    [enabledSeries]
  );

  const plotWidth = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const maxY = useMemo(() => {
    let peak = 4;
    for (const pt of points) {
      for (const s of activeConfigs) {
        if (pt[s.key] > peak) peak = pt[s.key];
      }
    }
    return Math.ceil(peak * 1.15);
  }, [points, activeConfigs]);

  const coordsForSeries = useMemo(() => {
    const count = points.length;
    const xForIndex = (i: number) =>
      count <= 1
        ? PAD_LEFT + plotWidth / 2
        : PAD_LEFT + (i / (count - 1)) * plotWidth;
    const yForValue = (val: number) =>
      PAD_TOP + plotHeight - (val / Math.max(1, maxY)) * plotHeight;

    return activeConfigs.map((cfg) => {
      const coords = points.map((pt, i) => ({
        x: xForIndex(i),
        y: yForValue(pt[cfg.key]),
        value: pt[cfg.key],
      }));
      const linePath = coords
        .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
        .join(" ");
      const areaPath =
        coords.length > 0
          ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(PAD_TOP + plotHeight).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(PAD_TOP + plotHeight).toFixed(1)} Z`
          : "";
      return { ...cfg, coords, linePath, areaPath };
    });
  }, [points, activeConfigs, maxY, plotWidth, plotHeight]);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(maxY * ratio),
    y: PAD_TOP + plotHeight - ratio * plotHeight,
  }));

  const xLabelIndices = useMemo(() => {
    if (points.length <= 5) return points.map((_, i) => i);
    const step = (points.length - 1) / 4;
    return Array.from(
      new Set([
        0,
        Math.round(step),
        Math.round(step * 2),
        Math.round(step * 3),
        points.length - 1,
      ])
    );
  }, [points]);

  const activeHoverIdx =
    hoverIdx !== null && hoverIdx >= 0 && hoverIdx < points.length
      ? hoverIdx
      : null;
  const hoveredPoint =
    activeHoverIdx !== null ? points[activeHoverIdx] : null;
  const hoveredX =
    activeHoverIdx !== null
      ? points.length <= 1
        ? PAD_LEFT + plotWidth / 2
        : PAD_LEFT + (activeHoverIdx / (points.length - 1)) * plotWidth
      : null;

  const toggleSeries = (key: SeriesKey) => {
    setEnabledSeries((prev) => {
      const enabledCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && enabledCount <= 1) return prev;
      return { ...prev, [key]: !prev[key] };
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 flex flex-col justify-between gap-4">
      {/* ─── Header & Mode Switcher ─── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#0364FF] dark:text-[#6FA6FF]" />
            <h2 className="text-sm font-bold text-foreground">
              Platform Growth Trajectory
            </h2>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {mode === "timeline"
              ? "Cumulative onboarding, vetted partners, campaigns & partnerships over time"
              : "Partner, campaign & partnership growth plotted against total user scale"}
          </p>
        </div>

        <div className="inline-flex items-center rounded-xl bg-secondary/70 p-0.5 border border-border text-xs">
          <button
            type="button"
            onClick={() => {
              setMode("timeline");
              setHoverIdx(null);
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              mode === "timeline"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            By Date
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("vsUsers");
              setHoverIdx(null);
            }}
            className={`px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer ${
              mode === "vsUsers"
                ? "bg-card text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Vs Users
          </button>
        </div>
      </div>

      {/* ─── Series Legend Toggles ─── */}
      <div className="flex flex-wrap items-center gap-2">
        {SERIES_LIST.map((s) => {
          const active = enabledSeries[s.key];
          const latestVal =
            points.length > 0 ? points[points.length - 1][s.key] : 0;

          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggleSeries(s.key)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                active
                  ? "bg-secondary/70 border-border text-foreground"
                  : "bg-transparent border-border/50 text-muted-foreground opacity-55 hover:opacity-85"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: s.color }}
              />
              <span>{s.label}</span>
              <span className="tabular-nums font-bold">
                {latestVal.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      {/* ─── SVG Plot Canvas ─── */}
      {isLoading ? (
        <div className="h-60 rounded-xl bg-secondary/40 animate-pulse" />
      ) : points.length === 0 ? (
        <div className="h-60 rounded-xl border border-dashed border-border flex flex-col items-center justify-center text-xs text-muted-foreground gap-2">
          <Activity className="w-5 h-5 opacity-50" />
          <span>No historical trajectory points available yet.</span>
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className="w-full h-60 overflow-visible select-none"
            onMouseLeave={() => setHoverIdx(null)}
          >
            <defs>
              {SERIES_LIST.map((s) => (
                <linearGradient
                  key={s.fillId}
                  id={s.fillId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={s.color} stopOpacity="0.18" />
                  <stop offset="100%" stopColor={s.color} stopOpacity="0.0" />
                </linearGradient>
              ))}
            </defs>

            {/* Gridlines & Y labels */}
            {yTicks.map((tick, idx) => (
              <g key={`y-${idx}-${tick.value}`}>
                <line
                  x1={PAD_LEFT}
                  x2={SVG_WIDTH - PAD_RIGHT}
                  y1={tick.y}
                  y2={tick.y}
                  className="stroke-border/60"
                  strokeDasharray={idx === 0 ? undefined : "3 3"}
                  strokeWidth={1}
                />
                <text
                  x={PAD_LEFT - 8}
                  y={tick.y + 3.5}
                  textAnchor="end"
                  className="fill-muted-foreground text-[10px] tabular-nums"
                >
                  {tick.value}
                </text>
              </g>
            ))}

            {/* X-axis tick labels */}
            {xLabelIndices.map((idx) => {
              const x =
                points.length <= 1
                  ? PAD_LEFT + plotWidth / 2
                  : PAD_LEFT + (idx / (points.length - 1)) * plotWidth;
              return (
                <text
                  key={`x-${points[idx].key}`}
                  x={x}
                  y={SVG_HEIGHT - 8}
                  textAnchor={
                    idx === 0
                      ? "start"
                      : idx === points.length - 1
                        ? "end"
                        : "middle"
                  }
                  className="fill-muted-foreground text-[10px]"
                >
                  {points[idx].label}
                </text>
              );
            })}

            {/* Area & Line Series */}
            {coordsForSeries.map((series) => (
              <g key={series.key}>
                {series.areaPath && (
                  <path
                    d={series.areaPath}
                    fill={`url(#${series.fillId})`}
                  />
                )}
                {series.linePath && (
                  <path
                    d={series.linePath}
                    fill="none"
                    stroke={series.color}
                    strokeWidth={2.25}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </g>
            ))}

            {/* Hover crosshair & data point dots */}
            {hoveredX !== null && activeHoverIdx !== null && (
              <g>
                <line
                  x1={hoveredX}
                  x2={hoveredX}
                  y1={PAD_TOP}
                  y2={PAD_TOP + plotHeight}
                  className="stroke-foreground/25"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                {coordsForSeries.map((series) => {
                  const pt = series.coords[activeHoverIdx];
                  if (!pt) return null;
                  return (
                    <circle
                      key={`dot-${series.key}`}
                      cx={pt.x}
                      cy={pt.y}
                      r={4}
                      fill={series.color}
                      className="stroke-card"
                      strokeWidth={2}
                    />
                  );
                })}
              </g>
            )}

            {/* Invisible interactive hover columns */}
            {points.map((pt, i) => {
              const colWidth =
                points.length <= 1 ? plotWidth : plotWidth / points.length;
              const cx =
                points.length <= 1
                  ? PAD_LEFT + plotWidth / 2
                  : PAD_LEFT + (i / (points.length - 1)) * plotWidth;
              return (
                <rect
                  key={`hit-${pt.key}`}
                  x={Math.max(PAD_LEFT, cx - colWidth / 2)}
                  y={PAD_TOP}
                  width={colWidth}
                  height={plotHeight}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              );
            })}
          </svg>

          {/* Floating Tooltip Readout */}
          {hoveredPoint && (
            <div className="pointer-events-none absolute top-1 right-2 rounded-xl border border-border bg-card/95 backdrop-blur-xs shadow-lg px-3 py-2 text-[11px] space-y-1 min-w-44">
              <p className="font-bold text-foreground border-b border-border/70 pb-1">
                {hoveredPoint.fullLabel}
              </p>
              {activeConfigs.map((cfg) => (
                <div
                  key={`tip-${cfg.key}`}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cfg.color }}
                    />
                    {cfg.label}
                  </span>
                  <span className="font-bold text-foreground tabular-nums">
                    {hoveredPoint[cfg.key].toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
