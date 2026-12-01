"use client";

import { useState } from "react";
import { Globe, Code2, Play, Sparkles, Loader2, AlertCircle } from "lucide-react";
import { AuditOrchestrator, type PresetSample } from "@/core/auditor/AuditOrchestrator";
import type { AuditReport } from "@/core/auditor/types";

interface AuditInputPanelProps {
  readonly onReportGenerated: (report: AuditReport) => void;
}

export function AuditInputPanel({ onReportGenerated }: AuditInputPanelProps) {
  const [mode, setMode] = useState<"url" | "html">("url");
  const [urlInput, setUrlInput] = useState<string>("https://example.com");
  const [htmlInput, setHtmlInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const presets = AuditOrchestrator.getSamplePresets();

  const handleRunUrlAudit = async () => {
    if (!urlInput.trim()) return;
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "url", url: urlInput.trim() }),
      });

      const data = (await res.json()) as { success?: boolean; report?: AuditReport; error?: string };

      if (!res.ok || !data.success || !data.report) {
        throw new Error(data.error ?? "Failed to complete audit.");
      }

      onReportGenerated(data.report);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Error initiating audit.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRunHtmlAudit = () => {
    if (!htmlInput.trim()) return;
    setLoading(true);
    setErrorMessage(null);

    try {
      const orchestrator = new AuditOrchestrator();
      const report = orchestrator.runAudit({ htmlRaw: htmlInput }, "raw-html");
      onReportGenerated(report);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to parse and audit HTML.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (preset: PresetSample) => {
    setMode("html");
    setHtmlInput(preset.html);
    setErrorMessage(null);

    // Run audit immediately on selected preset
    const orchestrator = new AuditOrchestrator();
    const report = orchestrator.runAudit({ htmlRaw: preset.html }, "raw-html");
    onReportGenerated(report);
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
      {/* Top Header & Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-zinc-100">Live Diagnostic Pipeline</h2>
            <p className="text-xs font-mono text-zinc-400">Zero-latency client-side & network audit</p>
          </div>
        </div>

        {/* Toggle Switch */}
        <div className="inline-flex rounded-xl bg-zinc-900/90 p-1 border border-zinc-800 text-xs font-mono">
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 transition-all ${
              mode === "url"
                ? "bg-[#1f1f24] text-emerald-400 shadow-sm border border-zinc-700/60"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Analyze Live URL
          </button>
          <button
            type="button"
            onClick={() => setMode("html")}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 transition-all ${
              mode === "html"
                ? "bg-[#1f1f24] text-emerald-400 shadow-sm border border-zinc-700/60"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Raw HTML / Component
          </button>
        </div>
      </div>

      {/* Preset Quick Selectors */}
      <div className="py-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] font-mono text-zinc-500 uppercase tracking-wider">Quick Presets:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleSelectPreset(preset)}
              className="group flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs text-zinc-300 hover:border-emerald-500/40 hover:bg-zinc-800/80 transition-all cursor-pointer"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 group-hover:scale-125 transition-transform" />
              <span className="font-medium">{preset.name}</span>
              <span className="font-mono text-[10px] rounded px-1.5 py-0.5 bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="space-y-4 pt-2">
        {mode === "url" ? (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-500">
                <Globe className="w-4 h-4 text-emerald-400/70" />
              </div>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com"
                className="w-full rounded-xl border border-zinc-800 bg-[#09090b] pl-10 pr-4 py-2.5 font-mono text-xs sm:text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
              />
            </div>
            <button
              type="button"
              disabled={loading || !urlInput.trim()}
              onClick={handleRunUrlAudit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 font-mono text-xs font-semibold text-zinc-950 transition-all disabled:opacity-50 cursor-pointer shadow-[0_0_20px_rgba(52,211,153,0.3)] hover:shadow-[0_0_25px_rgba(52,211,153,0.5)]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Auditing...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-zinc-950" />
                  Execute Audit
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              rows={6}
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              placeholder="Paste raw HTML, JSX snippet, or click a preset above..."
              className="w-full rounded-xl border border-zinc-800 bg-[#09090b] p-3.5 font-mono text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 resize-y"
            />
            <div className="flex justify-end">
              <button
                type="button"
                disabled={loading || !htmlInput.trim()}
                onClick={handleRunHtmlAudit}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-5 py-2.5 font-mono text-xs font-semibold text-zinc-950 transition-all disabled:opacity-50 cursor-pointer shadow-[0_0_20px_rgba(52,211,153,0.3)]"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Analyzing DOM...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-zinc-950" />
                    Analyze Code
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Error notification */}
        {errorMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <div className="flex-1">
              <span className="font-semibold">Inspection notice:</span> {errorMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
