"use client";

import { useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Copy,
  Check,
  ChevronDown,
  Terminal,
  Filter,
} from "lucide-react";
import type { AuditCategory, AuditIssue, AuditSeverity } from "@/core/auditor/types";

interface AuditIssuesListProps {
  readonly issues: readonly AuditIssue[];
}

export function AuditIssuesList({ issues }: AuditIssuesListProps) {
  const [severityFilter, setSeverityFilter] = useState<AuditSeverity | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory | "all">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedIssues, setExpandedIssues] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIssues((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copySnippet = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredIssues = issues.filter((issue) => {
    if (severityFilter !== "all" && issue.severity !== severityFilter) {
      return false;
    }
    if (categoryFilter !== "all" && issue.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  const getSeverityBadge = (severity: AuditSeverity) => {
    switch (severity) {
      case "critical":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-400">
            <AlertCircle className="w-3 h-3" />
            CRITICAL
          </span>
        );
      case "warning":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-400">
            <AlertTriangle className="w-3 h-3" />
            WARNING
          </span>
        );
      case "pass":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
            <CheckCircle2 className="w-3 h-3" />
            PASSED
          </span>
        );
      case "info":
        return (
          <span className="inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-400">
            INFO
          </span>
        );
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] space-y-5">
      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-zinc-100">
            Diagnostic Findings ({filteredIssues.length})
          </h3>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Severity Filters */}
          <div className="flex items-center rounded-xl bg-zinc-900 border border-zinc-800 p-1">
            {(["all", "critical", "warning", "pass"] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`rounded-lg px-2.5 py-1 text-[11px] capitalize transition-all cursor-pointer ${
                  severityFilter === sev
                    ? "bg-[#1f1f24] text-zinc-100 border border-zinc-700/80 font-bold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {/* Category Filters */}
          <div className="flex items-center rounded-xl bg-zinc-900 border border-zinc-800 p-1">
            {(
              [
                { key: "all", label: "All Topics" },
                { key: "accessibility", label: "A11y" },
                { key: "performance", label: "Vitals" },
                { key: "security-privacy", label: "Security" },
                { key: "best-practices", label: "SEO" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(cat.key)}
                className={`rounded-lg px-2.5 py-1 text-[11px] transition-all cursor-pointer ${
                  categoryFilter === cat.key
                    ? "bg-[#1f1f24] text-emerald-400 border border-zinc-700/80 font-bold"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Issues Accordion / Cards */}
      {filteredIssues.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-8 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-zinc-200">No issues found matching selected filters</p>
          <p className="text-xs font-mono text-zinc-500 mt-1">All evaluated criteria passed successfully.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredIssues.map((issue) => {
            const isExpanded = expandedIssues[issue.id] ?? true;

            return (
              <div
                key={issue.id}
                className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700/80 transition-all overflow-hidden"
              >
                {/* Header row */}
                <div
                  onClick={() => toggleExpand(issue.id)}
                  className="flex items-start justify-between gap-3 p-4 cursor-pointer select-none"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5">{getSeverityBadge(issue.severity)}</div>
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-semibold text-zinc-100 leading-snug">
                        {issue.title}
                      </h4>
                      <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
                        {issue.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label="Toggle details"
                    className="p-1 rounded-lg text-zinc-500 hover:text-zinc-200 shrink-0 mt-0.5"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 space-y-3 border-t border-zinc-800/60 bg-black/20 text-xs">
                    {/* Full Description & Real-world Impact */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="rounded-lg bg-zinc-900/80 border border-zinc-800/80 p-3">
                        <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block mb-1">
                          Real-World Impact
                        </span>
                        <p className="text-zinc-300 leading-relaxed">{issue.impact}</p>
                      </div>

                      <div className="rounded-lg bg-zinc-900/80 border border-zinc-800/80 p-3">
                        <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block mb-1">
                          DevTools Reference
                        </span>
                        <div className="flex items-center gap-1.5 text-zinc-300 font-mono text-[11px]">
                          <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{issue.devtoolsReference}</span>
                        </div>
                      </div>
                    </div>

                    {/* Affected Element Snippet */}
                    {issue.affectedElementSnippet && (
                      <div>
                        <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
                          Affected Element In DOM
                        </span>
                        <div className="rounded-lg bg-[#09090b] border border-zinc-800 p-2.5 font-mono text-[11px] text-rose-300 overflow-x-auto">
                          <code>{issue.affectedElementSnippet}</code>
                        </div>
                      </div>
                    )}

                    {/* Suggested Fix & Actionable Code Snippet */}
                    <div className="rounded-lg bg-zinc-950 border border-emerald-500/30 p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold">
                          Recommended Action & Remediation
                        </span>
                        {issue.codeSnippetExample && (
                          <button
                            type="button"
                            onClick={() => copySnippet(issue.id, issue.codeSnippetExample ?? "")}
                            className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 hover:text-emerald-300 cursor-pointer"
                          >
                            {copiedId === issue.id ? (
                              <>
                                <Check className="w-3 h-3" />
                                Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy Code Fix
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      <p className="text-zinc-300">{issue.suggestedFix}</p>

                      {issue.codeSnippetExample && (
                        <pre className="rounded bg-[#0c0c0e] border border-zinc-800 p-2 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                          <code>{issue.codeSnippetExample}</code>
                        </pre>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
