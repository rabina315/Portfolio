"use client";

import { useState } from "react";
import { ContrastEngine } from "@/core/auditor/algorithms/ContrastEngine";
import { Wand2, CheckCircle2, XCircle, Sliders, RefreshCw } from "lucide-react";

export function ColorContrastLaboratory() {
  const [foreground, setForeground] = useState<string>("#34d399"); // emerald-400
  const [background, setBackground] = useState<string>("#09090b"); // dark canvas

  const result = ContrastEngine.evaluateContrast(foreground, background);

  const applySuggested = () => {
    if (result.suggestedPassForegroundHex) {
      setForeground(result.suggestedPassForegroundHex);
    }
  };

  const handleSwap = () => {
    const temp = foreground;
    setForeground(background);
    setBackground(temp);
  };

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#121215] p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.5)] space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              WCAG 2.2 Color Contrast Laboratory
            </h3>
            <p className="text-xs font-mono text-zinc-400">
              Algorithm-driven luminance & APCA compliance verification
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 font-mono text-xs text-zinc-300 hover:text-white transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Invert Colors
        </button>
      </div>

      {/* Inputs & Ratio Metric */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        {/* Controls */}
        <div className="md:col-span-5 space-y-4">
          <div>
            <label htmlFor="fg-color" className="block text-xs font-mono text-zinc-400 mb-1.5">
              Foreground (Text / Icon)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="fg-color"
                type="color"
                value={foreground.length === 7 ? foreground : "#ffffff"}
                onChange={(e) => setForeground(e.target.value)}
                className="h-10 w-12 rounded-lg border border-zinc-700 bg-zinc-900 cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={foreground}
                onChange={(e) => setForeground(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-800 bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="bg-color" className="block text-xs font-mono text-zinc-400 mb-1.5">
              Background (Canvas / Container)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="bg-color"
                type="color"
                value={background.length === 7 ? background : "#000000"}
                onChange={(e) => setBackground(e.target.value)}
                className="h-10 w-12 rounded-lg border border-zinc-700 bg-zinc-900 cursor-pointer p-0.5"
              />
              <input
                type="text"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-800 bg-[#09090b] px-3 py-2 font-mono text-xs text-zinc-100 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Quick preset color chips */}
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-2">
              Accessible Color Palettes
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { fg: "#34d399", bg: "#09090b", label: "Emerald on Black" },
                { fg: "#38bdf8", bg: "#0f172a", label: "Sky on Slate" },
                { fg: "#f43f5e", bg: "#09090b", label: "Rose on Dark" },
                { fg: "#ffffff", bg: "#18181b", label: "White on Zinc" },
                { fg: "#a1a1aa", bg: "#ffffff", label: "Low Contrast Gray" },
              ].map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setForeground(p.fg);
                    setBackground(p.bg);
                  }}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-2 py-1 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Ratio & WCAG Badges */}
        <div className="md:col-span-7 flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
            <div>
              <span className="text-[10px] font-mono uppercase text-zinc-500">Calculated Contrast Ratio</span>
              <div className="text-3xl font-black font-mono text-zinc-100 mt-0.5">
                {result.contrastRatio}:1
              </div>
            </div>

            {/* Smart Fix Button */}
            {!result.passesNormalAa && result.suggestedPassForegroundHex && (
              <button
                type="button"
                onClick={applySuggested}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 px-3 py-2 font-mono text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 transition-all cursor-pointer shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              >
                <Wand2 className="w-3.5 h-3.5" />
                Auto-Fix to {result.suggestedPassForegroundHex}
              </button>
            )}
          </div>

          {/* WCAG Criteria Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 py-3">
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 text-center">
              <span className="text-[10px] font-mono text-zinc-400 block mb-1">Normal Text AA</span>
              <div className="flex items-center justify-center gap-1">
                {result.passesNormalAa ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={`font-mono text-xs font-bold ${result.passesNormalAa ? "text-emerald-400" : "text-rose-400"}`}>
                  {result.passesNormalAa ? "PASS" : "FAIL"}
                </span>
              </div>
              <span className="text-[9px] font-mono text-zinc-500 mt-1 block">≥ 4.5:1</span>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 text-center">
              <span className="text-[10px] font-mono text-zinc-400 block mb-1">Large Text AA</span>
              <div className="flex items-center justify-center gap-1">
                {result.passesLargeAa ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={`font-mono text-xs font-bold ${result.passesLargeAa ? "text-emerald-400" : "text-rose-400"}`}>
                  {result.passesLargeAa ? "PASS" : "FAIL"}
                </span>
              </div>
              <span className="text-[9px] font-mono text-zinc-500 mt-1 block">≥ 3.0:1</span>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 text-center">
              <span className="text-[10px] font-mono text-zinc-400 block mb-1">Normal Text AAA</span>
              <div className="flex items-center justify-center gap-1">
                {result.passesNormalAaa ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={`font-mono text-xs font-bold ${result.passesNormalAaa ? "text-emerald-400" : "text-rose-400"}`}>
                  {result.passesNormalAaa ? "PASS" : "FAIL"}
                </span>
              </div>
              <span className="text-[9px] font-mono text-zinc-500 mt-1 block">≥ 7.0:1</span>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/60 p-2.5 text-center">
              <span className="text-[10px] font-mono text-zinc-400 block mb-1">Large Text AAA</span>
              <div className="flex items-center justify-center gap-1">
                {result.passesLargeAaa ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400" />
                )}
                <span className={`font-mono text-xs font-bold ${result.passesLargeAaa ? "text-emerald-400" : "text-rose-400"}`}>
                  {result.passesLargeAaa ? "PASS" : "FAIL"}
                </span>
              </div>
              <span className="text-[9px] font-mono text-zinc-500 mt-1 block">≥ 4.5:1</span>
            </div>
          </div>

          {/* Live Preview Canvas */}
          <div
            className="rounded-xl p-4 transition-colors border border-zinc-700/50"
            style={{ backgroundColor: background, color: foreground }}
          >
            <h4 className="text-base font-bold mb-1">
              Live Preview Typography Render
            </h4>
            <p className="text-xs opacity-90 leading-relaxed font-sans">
              The quick brown fox jumps over the lazy dog. Clear contrast allows people with low vision or aging eyes to comfortably perceive information without squinting.
            </p>
            <div className="mt-2 text-[11px] font-mono opacity-80">
              Sample button & badge test: [Submit Request]
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
