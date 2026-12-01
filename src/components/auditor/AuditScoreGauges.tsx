"use client";

import { motion } from "framer-motion";
import { Zap, Eye, ShieldCheck, FileCheck, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import type { AuditReport, CategoryScore } from "@/core/auditor/types";

interface AuditScoreGaugesProps {
  readonly report: AuditReport;
}

function getScoreColor(score: number): { text: string; stroke: string; bg: string; border: string } {
  if (score >= 90) {
    return {
      text: "text-emerald-400",
      stroke: "#34d399",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/30",
    };
  }
  if (score >= 70) {
    return {
      text: "text-amber-400",
      stroke: "#fbbf24",
      bg: "bg-amber-500/10",
      border: "border-amber-500/30",
    };
  }
  return {
    text: "text-rose-400",
    stroke: "#f43f5e",
    bg: "bg-rose-500/10",
    border: "border-rose-500/30",
  };
}

function getGradeBadgeColor(grade: AuditReport["overallGrade"]): string {
  switch (grade) {
    case "A+":
    case "A":
      return "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_25px_rgba(52,211,153,0.3)]";
    case "B":
      return "border-cyan-500/40 bg-cyan-500/10 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)]";
    case "C":
      return "border-amber-500/40 bg-amber-500/10 text-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.2)]";
    default:
      return "border-rose-500/40 bg-rose-500/10 text-rose-400 shadow-[0_0_25px_rgba(244,63,94,0.3)]";
  }
}

export function AuditScoreGauges({ report }: AuditScoreGaugesProps) {
  const getCategoryIcon = (category: CategoryScore["category"]) => {
    switch (category) {
      case "performance":
        return <Zap className="w-4 h-4 text-emerald-400" />;
      case "accessibility":
        return <Eye className="w-4 h-4 text-cyan-400" />;
      case "security-privacy":
        return <ShieldCheck className="w-4 h-4 text-violet-400" />;
      case "best-practices":
        return <FileCheck className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Overall Summary Bento Banner */}
      <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5 w-full md:w-auto">
          {/* Grade Badge */}
          <div
            className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border font-mono font-black ${getGradeBadgeColor(
              report.overallGrade
            )}`}
          >
            <span className="text-3xl leading-none">{report.overallGrade}</span>
            <span className="text-[10px] tracking-widest uppercase opacity-80 mt-1">GRADE</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-zinc-100">Vitality Index: {report.overallScore}/100</h3>
              <span className="font-mono text-[11px] rounded-full px-2 py-0.5 border border-zinc-700 bg-zinc-800 text-zinc-300">
                {report.durationMs}ms
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1 max-w-md font-mono">
              Target: <span className="text-zinc-200">{report.targetValue}</span>
            </p>
            <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-zinc-500">
              <span>{report.stats.totalElements} DOM Nodes</span>
              <span>•</span>
              <span>{report.stats.totalImages} Images</span>
              <span>•</span>
              <span>{report.stats.totalScripts} Scripts</span>
            </div>
          </div>
        </div>

        {/* Issue Totals Counters */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-around md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-zinc-800">
          <div className="flex flex-col items-center px-3 py-2 rounded-xl bg-zinc-900/80 border border-rose-500/20">
            <div className="flex items-center gap-1.5 text-rose-400">
              <XCircle className="w-3.5 h-3.5" />
              <span className="text-sm font-bold font-mono">
                {report.issues.filter((i) => i.severity === "critical").length}
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase mt-0.5">Critical</span>
          </div>

          <div className="flex flex-col items-center px-3 py-2 rounded-xl bg-zinc-900/80 border border-amber-500/20">
            <div className="flex items-center gap-1.5 text-amber-400">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="text-sm font-bold font-mono">
                {report.issues.filter((i) => i.severity === "warning").length}
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase mt-0.5">Warnings</span>
          </div>

          <div className="flex flex-col items-center px-3 py-2 rounded-xl bg-zinc-900/80 border border-emerald-500/20">
            <div className="flex items-center gap-1.5 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="text-sm font-bold font-mono">
                {report.issues.filter((i) => i.severity === "pass").length}
              </span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase mt-0.5">Passed</span>
          </div>
        </div>
      </div>

      {/* 4 Category Score Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {report.categoryScores.map((cat, idx) => {
          const colors = getScoreColor(cat.score);
          const circumference = 2 * Math.PI * 26; // radius 26
          const strokeDashoffset = circumference - (cat.score / 100) * circumference;

          return (
            <motion.div
              key={cat.category}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.3 }}
              className="rounded-2xl border border-zinc-800 bg-[#121215] p-4 flex flex-col justify-between hover:border-zinc-700 transition-colors shadow-lg"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800">
                    {getCategoryIcon(cat.category)}
                  </div>
                  <span className="text-xs font-semibold text-zinc-200">{cat.label}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-1">
                {/* Score Number & details */}
                <div>
                  <div className={`text-2xl font-bold font-mono ${colors.text}`}>
                    {cat.score}
                    <span className="text-xs text-zinc-500 font-normal">/100</span>
                  </div>
                  <div className="text-[11px] font-mono text-zinc-400 mt-1">
                    {cat.criticalCount > 0 ? (
                      <span className="text-rose-400 font-semibold">{cat.criticalCount} critical</span>
                    ) : cat.warningCount > 0 ? (
                      <span className="text-amber-400">{cat.warningCount} warnings</span>
                    ) : (
                      <span className="text-emerald-400 font-semibold">Clean / Verified</span>
                    )}
                  </div>
                </div>

                {/* Circular Score Gauge */}
                <div className="relative h-16 w-16 flex items-center justify-center shrink-0">
                  <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 64 64">
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      stroke="#27272a"
                      strokeWidth="5"
                      fill="transparent"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="26"
                      stroke={colors.stroke}
                      strokeWidth="5"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <span className={`absolute font-mono text-xs font-bold ${colors.text}`}>
                    {cat.score}%
                  </span>
                </div>
              </div>

              {/* Progress bar line */}
              <div className="w-full bg-zinc-800/80 rounded-full h-1 mt-3 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{ width: `${cat.score}%`, backgroundColor: colors.stroke }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
