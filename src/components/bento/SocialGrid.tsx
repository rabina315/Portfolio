"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Terminal } from "lucide-react";
import { portfolioData } from "@/data/portfolioData";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

export function SocialGrid() {
  const [copied, setCopied] = useState<boolean>(false);
  const { profile } = portfolioData;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const focusTerminal = () => {
    const section = document.getElementById("terminal");
    if (section !== null) {
      section.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const input = document.getElementById("neural-terminal-input");
    if (input instanceof HTMLInputElement) {
      window.setTimeout(() => {
        input.focus({ preventScroll: true });
      }, 250);
    }
  };

  return (
    <SpotlightCard><motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass rounded-3xl p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs text-zinc-300 flex items-center gap-2">
          <span className="text-[#34d399]">•</span> find me
        </span>
        <span className="font-mono text-xs text-zinc-500">/socials</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {portfolioData.socials.map((item) => (
          <a
            key={item.code}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-tight group flex min-w-0 items-center justify-between rounded-2xl p-2.5 transition-all hover:border-[#34d399]/50 hover:shadow-[0_0_20px_rgba(52,211,153,0.08)] sm:p-3.5"
          >
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <div
                className="flex h-7 w-8 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold tracking-wider sm:w-10 sm:text-[11px]"
                style={{
                  color: item.color,
                  backgroundColor: `${item.color}26`,
                  borderColor: `${item.color}4d`,
                }}
              >
                {item.code}
              </div>
              <div className="min-w-0">
                <div className="truncate font-mono text-xs font-semibold text-zinc-100 group-hover:text-white sm:text-sm">
                  {item.title}
                </div>
                <div className="font-mono text-xs text-zinc-400 truncate">
                  {item.subtitle}
                </div>
              </div>
            </div>

            <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#34d399]" />
          </a>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => void handleCopyEmail()}
          className="glass-tight cursor-pointer inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs text-zinc-300 transition-all hover:border-[#34d399]/50 hover:text-[#34d399]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#34d399]" />
              <span className="text-[#34d399]">✓ copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-zinc-400" />
              <span>copy email</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={focusTerminal}
          className="glass-tight cursor-pointer inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs text-zinc-300 transition-all hover:border-[#34d399]/50 hover:text-[#34d399]"
        >
          <Terminal className="h-3.5 w-3.5 text-[#34d399]" />
          <span>press</span>
          <kbd className="glass-tight rounded px-1.5 py-0.5 text-[10px] text-[#34d399]">
            /
          </kbd>
          <span>for terminal</span>
        </button>
      </div>
    </motion.section></SpotlightCard>
  );
}
