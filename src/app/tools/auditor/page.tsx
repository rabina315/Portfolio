"use client";

import { Suspense, use, useState } from "react";
import { io } from "next/cache";
import { Navbar } from "@/components/bento/Navbar";
import { Footer } from "@/components/bento/Footer";
import { AuditInputPanel } from "@/components/auditor/AuditInputPanel";
import { AuditScoreGauges } from "@/components/auditor/AuditScoreGauges";
import { CoreWebVitalsCard } from "@/components/auditor/CoreWebVitalsCard";
import { AuditIssuesList } from "@/components/auditor/AuditIssuesList";
import { ColorContrastLaboratory } from "@/components/auditor/ColorContrastLaboratory";
import { SecurityHeadersTable } from "@/components/auditor/SecurityHeadersTable";
import { AuditExportReport } from "@/components/auditor/AuditExportReport";
import { AuditOrchestrator } from "@/core/auditor/AuditOrchestrator";
import type { AuditReport } from "@/core/auditor/types";
import { Activity, ShieldCheck, Eye, Terminal } from "lucide-react";

export default function AuditorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] p-8 text-center font-mono text-sm text-zinc-400">
          Loading audit dashboard...
        </div>
      }
    >
      <AuditorDashboard />
    </Suspense>
  );
}

function AuditorDashboard() {
  use(io());

  // Initialize with the SaaS preset sample report so the dashboard opens with rich live data immediately!
  const [report, setReport] = useState<AuditReport>(() => {
    const orchestrator = new AuditOrchestrator();
    const presets = AuditOrchestrator.getSamplePresets();
    const defaultPreset = presets[0];
    return orchestrator.runAudit(
      { htmlRaw: defaultPreset?.html ?? "<html></html>" },
      "raw-html"
    );
  });

  return (
    <div className="min-h-screen bg-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-8">
        <Navbar />

        <main className="space-y-8">
          {/* Hero Header */}
          <section className="relative rounded-3xl border border-zinc-800 bg-[#121215] p-6 sm:p-10 shadow-[0_8px_30px_rgba(0,0,0,0.6)] overflow-hidden">
            {/* Ambient background glow */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-[100px]" />
            <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-cyan-500/10 blur-[100px]" />

            <div className="relative z-10 max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                Autonomous Web Diagnostic Engine · Real-World DevTools
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                PulseAudit: Web Vitality, A11y & Cookie Hygiene
              </h1>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-sans">
                A real-world engineering suite that analyzes websites and DOM snippets for{" "}
                <span className="text-emerald-400 font-semibold">Core Web Vitals (LCP, CLS, INP)</span>,{" "}
                <span className="text-cyan-400 font-semibold">WCAG 2.2 AA Accessibility</span>, and{" "}
                <span className="text-violet-400 font-semibold">Cookie & Security Headers</span>. Features instant 1-click remediation code snippets and an interactive color contrast lab.
              </p>

              {/* Feature Pills */}
              <div className="flex flex-wrap gap-2.5 pt-2 font-mono text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" /> Core Web Vitals
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
                  <Eye className="w-3.5 h-3.5 text-cyan-400" /> WCAG 2.2 AA / AAA
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-violet-400" /> Security Headers & CHIPS
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900/80 px-2.5 py-1">
                  <Terminal className="w-3.5 h-3.5 text-amber-400" /> DevTools Integration
                </span>
              </div>
            </div>
          </section>

          {/* Interactive Input Panel (URL or Raw HTML / Presets) */}
          <section>
            <AuditInputPanel onReportGenerated={(newReport) => setReport(newReport)} />
          </section>

          {/* Score Gauges & Vitality Grade */}
          <section>
            <AuditScoreGauges report={report} />
          </section>

          {/* Core Web Vitals Deep-Dive */}
          <section>
            <CoreWebVitalsCard metrics={report.coreWebVitals} />
          </section>

          {/* WCAG Color Contrast Laboratory */}
          <section>
            <ColorContrastLaboratory />
          </section>

          {/* Detailed Issues & Actionable Fixes */}
          <section>
            <AuditIssuesList issues={report.issues} />
          </section>

          {/* Security Headers & Cookie Privacy */}
          <section>
            <SecurityHeadersTable
              headers={report.securityHeaders}
              cookies={report.cookiesAudited}
            />
          </section>

          {/* Export Report / PR generator */}
          <section>
            <AuditExportReport report={report} />
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}
