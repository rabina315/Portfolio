"use client";

import { Activity, Clock, Layers, MousePointerClick, HelpCircle } from "lucide-react";
import type { MetricDetail } from "@/core/auditor/types";

interface CoreWebVitalsCardProps {
  readonly metrics: readonly MetricDetail[];
}

export function CoreWebVitalsCard({ metrics }: CoreWebVitalsCardProps) {
  const getIcon = (name: string) => {
    if (name.includes("LCP")) return <Clock className="w-4 h-4 text-emerald-400" />;
    if (name.includes("CLS")) return <Layers className="w-4 h-4 text-cyan-400" />;
    return <MousePointerClick className="w-4 h-4 text-amber-400" />;
  };

  const getStatusBadge = (status: MetricDetail["status"]) => {
    switch (status) {
      case "good":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Good
          </span>
        );
      case "needs-improvement":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-400">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Needs Attention
          </span>
        );
      case "poor":
        return (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-rose-400">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
            Poor
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Core Web Vitals Assessment</h3>
            <p className="text-xs font-mono text-zinc-400">User experience metrics tracked by Chrome & Google Search</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono text-zinc-500">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>75th percentile thresholds</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        {metrics.map((metric) => (
          <div
            key={metric.name}
            className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  {getIcon(metric.name)}
                  <span className="text-xs font-semibold text-zinc-200">
                    {metric.name.split(" ")[0]}
                  </span>
                </div>
                {getStatusBadge(metric.status)}
              </div>

              <div className="text-2xl font-bold font-mono text-zinc-100 my-1">
                {metric.value}
              </div>

              <div className="text-[11px] font-mono text-emerald-400/90 mb-2">
                {metric.threshold}
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">
                {metric.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-800/60 text-[10px] font-mono text-zinc-500 flex items-center justify-between">
              <span>DevTools Track</span>
              <span className="text-zinc-400">Performance Panel</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
