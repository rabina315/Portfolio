"use client";

import { motion } from "framer-motion";
import { Code2, GraduationCap, Radio } from "lucide-react";
import { portfolioData } from "@/data/portfolioData";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const INTEREST_TAGS: readonly string[] = [
  "systems",
  "lld/dsa",
  "ai/ml",
  "design-curious",
  "open-source",
];

interface SkillCategory {
  readonly label: string;
  readonly items: readonly string[];
}

interface NowRow {
  readonly label: string;
  readonly value: string;
}

const NOW_ROWS: readonly NowRow[] = [
  { label: "BUILDING", value: "LLM-powered ChiyaRAG + n8n workflows" },
  { label: "STUDYING", value: "LLD patterns, DSA & Gemini API" },
  { label: "MOOD", value: "shipping code, sipping chiya, debugging both" },
];

export function TechStack() {
  const { skills, profile } = portfolioData;

  const categories: readonly SkillCategory[] = [
    { label: "ENGINES & LANGUAGES", items: skills.enginesAndLanguages },
    { label: "FRAMEWORKS & UI", items: skills.frameworksAndUI },
    { label: "AI, CLOUD & SYSTEMS", items: skills.aiCloudAndSystems },
  ];

  const scrollToContact = () => {
    const target = document.getElementById("contact");
    if (target !== null) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <motion.section
      id="stack"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="space-y-5"
    >
      {/* Header */}
      <div className="flex items-end justify-between gap-4 px-1">
        <div className="space-y-1">
          <span className="font-mono text-xs text-[#34d399]">• 01 · stack</span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50">
            tools I work with
          </h2>
        </div>
        <span className="font-mono text-xs text-zinc-500">/stack-matrix</span>
      </div>

      {/* Row 1: Manifesto (7 cols) + Education (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SpotlightCard><div className="glass lg:col-span-7 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <span className="font-mono text-xs text-zinc-300 flex items-center gap-2">
              <span className="text-[#34d399]">•</span> manifesto
            </span>
            <p className="text-sm sm:text-base leading-relaxed text-zinc-300">
              I build{" "}
              <span className="text-zinc-50 font-medium">reliable systems</span>,
              ground them in{" "}
              <span className="text-[#34d399] font-medium">
                clean LLD architecture
              </span>
              , and wrap them in{" "}
              <span className="text-zinc-50 font-medium">
                intuitive interfaces
              </span>{" "}
              that stay fast under load. I value clear design choices and code
              that remains easy to understand as a system grows.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {INTEREST_TAGS.map((tag) => (
              <span
                key={tag}
                className="glass-tight rounded-full px-3 py-1 font-mono text-[11px] text-zinc-400 transition-colors hover:border-[#34d399]/50 hover:text-[#34d399]"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div></SpotlightCard>

        <SpotlightCard><div className="glass lg:col-span-5 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-zinc-300 flex items-center gap-2">
              <span className="text-[#34d399]">•</span> education
            </span>
            <GraduationCap className="h-4 w-4 text-[#34d399]" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-zinc-50 tracking-tight">
              {portfolioData.profile.degree}
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {portfolioData.profile.university}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] text-[#34d399]">
                {portfolioData.profile.graduationPeriod}
              </span>
              <span className="glass-tight rounded-lg px-2.5 py-1 font-mono text-[11px] text-zinc-400">
                {portfolioData.profile.location}
              </span>
            </div>
          </div>
        </div></SpotlightCard>
      </div>

      {/* Row 2: Now (4 cols) + Stack Matrix (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <SpotlightCard><div className="glass lg:col-span-4 rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-zinc-300 flex items-center gap-2">
              <span className="text-[#34d399]">•</span> now
            </span>
            <Radio className="h-4 w-4 text-[#34d399] animate-pulse" />
          </div>

          <div className="space-y-3">
            {NOW_ROWS.map((row) => (
              <div
                key={row.label}
                className="flex flex-col gap-0.5 border-b border-[#27272a]/70 pb-2.5 last:border-b-0 last:pb-0"
              >
                <span className="font-mono text-[10px] tracking-wider text-zinc-500">
                  {row.label}
                </span>
                <span className="text-xs text-zinc-200">{row.value}</span>
              </div>
            ))}
          </div>
        </div></SpotlightCard>

        <SpotlightCard><div className="glass lg:col-span-8 rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-zinc-300 flex items-center gap-2">
              <span className="text-[#34d399]">•</span> stack matrix
            </span>
            <span className="font-mono text-xs text-zinc-500">/heat-map</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.label} className="space-y-2.5">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  {category.label}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {category.items.map((item) => (
                    <span
                      key={item}
                      className="glass-tight rounded-xl px-3 py-1.5 font-mono text-xs text-zinc-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#34d399]/60 hover:text-[#34d399] hover:shadow-[0_0_16px_rgba(52,211,153,0.16)]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div></SpotlightCard>
      </div>

      {/* Row 3: Full-width CTA Banner */}
      <SpotlightCard><div className="glass rounded-3xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[radial-gradient(circle_at_right,rgba(52,211,153,0.1),transparent_55%)]">
        <div className="space-y-1">
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-50">
            got a wild idea?
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400">
            open to SWE, Fullstack &amp; AI Engineering roles or weekend systems
            builds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={scrollToContact}
            className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-[#34d399] px-5 py-2.5 text-sm font-semibold text-[#09090b] shadow-[0_0_24px_rgba(52,211,153,0.3)] transition-all hover:bg-emerald-300 hover:shadow-[0_0_32px_rgba(52,211,153,0.5)]"
          >
            let&apos;s talk <span aria-hidden="true">→</span>
          </button>

          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-tight inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs text-zinc-200 transition-colors hover:border-[#34d399]/50 hover:text-[#34d399]"
          >
            <Code2 className="h-3.5 w-3.5" />
            peek my code
          </a>
        </div>
      </div></SpotlightCard>
    </motion.section>
  );
}
