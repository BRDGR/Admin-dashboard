"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Building2,
  GitPullRequest,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import { BrdgrLogo } from "@ui/BrdgrLogo";
import { cn } from "@/lib/utils";

interface ShowcaseSlide {
  id: string;
  title: string;
  subtitle: string;
  activeNav: "overview" | "campaigns" | "governance";
}

const SLIDES: ShowcaseSlide[] = [
  {
    id: "vetting",
    title: "Vet and activate verified growth partners",
    subtitle:
      "Review identity dossiers, audit eligibility requirements, and track active partnerships across the platform.",
    activeNav: "overview",
  },
  {
    id: "campaigns",
    title: "Match campaigns with clear telemetry",
    subtitle:
      "Inspect creative materials, evaluate partner fit across markets and verticals, and monitor campaign performance.",
    activeNav: "campaigns",
  },
  {
    id: "governance",
    title: "Enterprise compliance and audit control",
    subtitle:
      "Manage sensitive platform updates with dual-control approvals, corporate verification, and relationship oversight.",
    activeNav: "governance",
  },
];

function LaptopScreenContent({ slideId }: { slideId: string }) {
  if (slideId === "campaigns") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2">
          <div>
            <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
              Q4 FinTech Acquisition Campaign
            </p>
            <p className="text-[9px] text-slate-500 dark:text-slate-400">
              Acme Enterprise · NGN 2,500,000.00
            </p>
          </div>
          <span className="text-[9px] font-semibold text-[#0364FF] dark:text-[#6FA6FF]">
            Assign Partners
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Eligible Pool", val: "18" },
            { label: "Materials", val: "6 Files" },
            { label: "Target CR", val: "2.40%" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-2"
            >
              <p className="text-[8px] font-medium text-slate-400">
                {item.label}
              </p>
              <p className="text-[11px] font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                {item.val}
              </p>
            </div>
          ))}
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-800/90 bg-white dark:bg-slate-900">
          {[
            {
              name: "Adaeze Nwosu",
              niche: "FinTech · Nigeria & UK",
              score: "96%",
            },
            {
              name: "Daniel Mensah",
              niche: "Prop Trading · MENA & EU",
              score: "92%",
            },
            {
              name: "Kemi Adeyemi",
              niche: "B2B SaaS · West Africa",
              score: "89%",
            },
          ].map((partner) => (
            <div
              key={partner.name}
              className="flex items-center justify-between px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-[8px] font-bold shrink-0">
                  {partner.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="truncate">
                  <p className="text-[9.5px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {partner.name}
                  </p>
                  <p className="text-[8px] text-slate-400 truncate">
                    {partner.niche}
                  </p>
                </div>
              </div>
              <span className="text-[9px] font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                {partner.score}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slideId === "governance") {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2">
          <div>
            <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
              Compliance &amp; Change Review
            </p>
            <p className="text-[9px] text-slate-500 dark:text-slate-400">
              Dual-control approvals &amp; verification records
            </p>
          </div>
          <span className="text-[9px] font-mono text-slate-400">2 Pending</span>
        </div>

        <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-2.5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[8.5px] font-semibold text-slate-700 dark:text-slate-300">
              PATCH /admin/organizations/status
            </span>
            <span className="text-[8px] text-slate-400">14m ago</span>
          </div>
          <p className="text-[9.5px] text-slate-600 dark:text-slate-300 leading-snug">
            Verification status update requested for{" "}
            <strong className="text-slate-900 dark:text-white">
              Apex Clearing Markets
            </strong>{" "}
            following corporate document review.
          </p>
          <div className="flex items-center gap-3 pt-0.5 text-[8.5px] font-semibold">
            <span className="text-[#0364FF] dark:text-[#6FA6FF]">
              Approve Request
            </span>
            <span className="text-slate-400">Inspect Payload</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-slate-100 dark:border-slate-800 p-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <div>
              <p className="text-[9px] font-semibold text-slate-800 dark:text-slate-200">
                Corporate KYC
              </p>
              <p className="text-[8px] text-slate-400">Document Dossiers</p>
            </div>
          </div>
          <div className="rounded-lg border border-slate-100 dark:border-slate-800 p-2 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
            <div>
              <p className="text-[9px] font-semibold text-slate-800 dark:text-slate-200">
                BYOP Directory
              </p>
              <p className="text-[8px] text-slate-400">Organization Links</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <div>
          <p className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
            Executive Operations Overview
          </p>
          <p className="text-[9px] text-slate-500 dark:text-slate-400">
            Platform trajectory against registered users
          </p>
        </div>
        <span className="text-[8.5px] font-mono text-slate-400">Updated now</span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[
          { label: "Users", val: "148" },
          { label: "Partners", val: "64" },
          { label: "Campaigns", val: "19" },
          { label: "Engagements", val: "82" },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-2"
          >
            <p className="text-[7.5px] font-medium text-slate-400 truncate">
              {kpi.label}
            </p>
            <p className="text-xs font-bold text-slate-900 dark:text-white font-mono mt-0.5">
              {kpi.val}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 p-2.5">
        <svg viewBox="0 0 280 68" className="w-full h-16 overflow-visible">
          <line
            x1="0"
            y1="58"
            x2="280"
            y2="58"
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="1"
          />
          <line
            x1="0"
            y1="32"
            x2="280"
            y2="32"
            className="stroke-slate-200/70 dark:stroke-slate-800/70"
            strokeDasharray="3 3"
            strokeWidth="1"
          />
          <polyline
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="4,55 58,47 112,39 168,28 224,18 276,10"
          />
          <polyline
            fill="none"
            stroke="#0364FF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="4,56 58,50 112,43 168,35 224,26 276,19"
          />
          <polyline
            fill="none"
            stroke="#64748B"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            points="4,57 58,54 112,51 168,47 224,43 276,38"
          />
          <circle cx="276" cy="10" r="2.8" fill="#10B981" />
          <circle cx="276" cy="19" r="2.8" fill="#0364FF" />
          <circle cx="276" cy="38" r="2.8" fill="#64748B" />
        </svg>
      </div>
    </div>
  );
}

export function AuthShowcasePanel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeSlide = SLIDES[activeIndex];

  return (
    <aside
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="hidden lg:flex lg:w-[56%] xl:w-[58%] relative overflow-hidden flex-col items-center justify-between px-10 xl:px-16 py-14 select-none bg-gradient-to-br from-[#0364FF] via-[#0051DB] to-[#0039A6] dark:from-[#081A3E] dark:via-[#06296E] dark:to-[#041537] text-white"
    >
      {/* ─── Architectural BRDGR Geometric Backdrop ─── */}
      <svg
        viewBox="0 0 800 900"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M0 0H290C290 160.163 160.163 290 0 290V0Z"
          className="fill-white/[0.06] dark:fill-[#0364FF]/[0.14]"
        />
        <polygon
          points="330,0 440,0 440,110"
          className="fill-[#002F8A]/35 dark:fill-[#0364FF]/20"
        />
        <polygon
          points="440,0 550,0 550,110"
          className="fill-white/[0.08] dark:fill-white/[0.05]"
        />
        <polygon
          points="330,110 440,110 440,220"
          className="fill-white/[0.06] dark:fill-white/[0.04]"
        />
        <path
          d="M-60 470L350 60L435 145L25 555Z"
          className="fill-white/[0.07] dark:fill-[#0364FF]/[0.15]"
        />
        <circle
          cx="392"
          cy="102"
          r="60"
          className="fill-[#003CB3]/50 dark:fill-[#0364FF]/25"
        />
        <circle
          cx="760"
          cy="210"
          r="210"
          className="fill-white/[0.06] dark:fill-[#0364FF]/[0.12]"
        />
        <path
          d="M520 690L760 450L845 535L605 775Z"
          className="fill-[#002D85]/40 dark:fill-[#0364FF]/18"
        />
        <circle
          cx="705"
          cy="595"
          r="76"
          className="fill-white/[0.09] dark:fill-[#2D7EFF]/20"
        />
        <rect
          x="730"
          y="675"
          width="90"
          height="90"
          className="fill-[#002673]/45 dark:fill-white/[0.05]"
        />
      </svg>

      {/* Top optical balance spacer (no badge) */}
      <div aria-hidden="true" className="h-2" />

      {/* ─── Center Stage: Laptop Frame + Live Admin Preview + Copy ─── */}
      <div className="relative z-10 w-full max-w-[560px] flex flex-col items-center my-auto py-4">
        <div className="w-full max-w-[490px] rounded-t-2xl bg-slate-900 dark:bg-slate-950 p-2.5 pb-3 shadow-[0_28px_70px_-12px_rgba(0,18,66,0.55)] border border-white/20">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-700 mx-auto mb-2" />

          <div className="rounded-xl bg-white dark:bg-[#0B1120] border border-slate-200/80 dark:border-slate-800 overflow-hidden grid grid-cols-12 min-h-[244px]">
            {/* Mini Sidebar */}
            <div className="col-span-3 border-r border-slate-100 dark:border-slate-800/90 bg-slate-50/90 dark:bg-[#0F172A] p-2.5 flex flex-col">
              <div className="space-y-3">
                <BrdgrLogo
                  asDiv
                  size="sm"
                  className="scale-[0.82] origin-left"
                />

                <div className="space-y-1">
                  {[
                    { key: "overview", label: "Overview", Icon: Activity },
                    { key: "partners", label: "Partners", Icon: Users },
                    { key: "campaigns", label: "Campaigns", Icon: Layers },
                    {
                      key: "governance",
                      label: "Governance",
                      Icon: GitPullRequest,
                    },
                  ].map(({ key, label, Icon }) => {
                    const active = activeSlide.activeNav === key;
                    return (
                      <div
                        key={key}
                        className={cn(
                          "flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[9px] font-semibold transition-colors",
                          active
                            ? "bg-[#0364FF] text-white"
                            : "text-slate-500 dark:text-slate-400"
                        )}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                        <span className="truncate">{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Mini Main Workspace */}
            <div className="col-span-9 p-3.5 flex flex-col justify-between bg-white dark:bg-[#0B1120]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <LaptopScreenContent slideId={activeSlide.id} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Laptop Base Lip */}
        <div className="relative w-full max-w-[540px] h-3.5 rounded-b-xl bg-gradient-to-b from-slate-100 to-slate-300 dark:from-slate-700 dark:to-slate-800 shadow-[0_18px_32px_rgba(0,12,46,0.45)] flex items-start justify-center">
          <div className="w-20 h-1 rounded-b-md bg-slate-400/70 dark:bg-slate-600" />
        </div>

        {/* Dynamic Slide Headline & Description */}
        <div className="mt-10 text-center max-w-md min-h-[84px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="space-y-2"
            >
              <h2 className="text-xl xl:text-[22px] font-bold tracking-tight text-white">
                {activeSlide.title}
              </h2>
              <p className="text-xs xl:text-sm text-blue-100/80 leading-relaxed">
                {activeSlide.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* ─── Bottom 3-Dot Carousel Pagination ─── */}
      <div
        role="tablist"
        aria-label="Platform highlights"
        className="relative z-10 flex items-center justify-center gap-2.5"
      >
        {SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Show slide ${idx + 1}: ${slide.title}`}
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "rounded-full transition-all duration-200 cursor-pointer",
                isCurrent
                  ? "w-2.5 h-2.5 bg-white"
                  : "w-2 h-2 bg-white/40 hover:bg-white/70"
              )}
            />
          );
        })}
      </div>
    </aside>
  );
}
