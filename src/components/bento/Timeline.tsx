"use client";

import { motion } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export function Timeline() {
  const { timeline } = portfolioData;

  return (
    <SpotlightCard><motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass h-full flex flex-col rounded-3xl p-6 sm:p-7 space-y-6"
    >
      <div className="space-y-1">
        <span className="font-mono text-xs text-[#34d399]">• 03 · timeline</span>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50">
          chapters so far
        </h2>
      </div>

      <div className="relative pl-6 space-y-6 before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-[#27272a]">
        {timeline.map((event) => (
          <div key={`${event.year}-${event.title}`} className="relative">
            <span className="absolute -left-6 top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#09090b] border border-[#34d399]/60">
              <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] shadow-[0_0_10px_#34d399]" />
            </span>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#34d399]">
                  {event.year}
                </span>
                <h3 className="text-sm sm:text-base font-semibold text-zinc-100">
                  {event.title}
                </h3>
              </div>
              <p className="font-mono text-[11px] text-zinc-500">
                {event.organization}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-zinc-400">
                {event.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.section></SpotlightCard>
  );
}
