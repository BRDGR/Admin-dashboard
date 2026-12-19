"use client";

import { ServerCrash } from "lucide-react";

export function DailyTasksUnavailableBanner({
  endpoint,
  visible,
}: {
  endpoint: string;
  visible?: boolean;
}) {
  if (!visible) return null;

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3.5 flex items-start gap-3">
      <ServerCrash className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
      <div className="space-y-0.5 text-xs">
        <p className="font-semibold text-foreground">
          Daily Tasks Admin Endpoint Unavailable (404)
        </p>
        <p className="text-muted-foreground leading-relaxed">
          <code className="font-mono text-[11px] text-foreground">
            {endpoint}
          </code>{" "}
          is not yet active on the connected API server. Deploy the{" "}
          <code className="font-mono text-[11px] text-foreground">
            /admin/daily-tasks
          </code>{" "}
          routes and migration{" "}
          <code className="font-mono text-[11px] text-foreground">
            0024_daily_tasks.sql
          </code>{" "}
          in <code className="font-mono text-[11px]">brdgr-api</code> to
          populate live data.
        </p>
      </div>
    </div>
  );
}
