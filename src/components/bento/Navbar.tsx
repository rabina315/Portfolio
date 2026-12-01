"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { portfolioData } from "@/data/portfolioData";

function formatLocalTime(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export function Navbar() {
  const [clock, setClock] = useState<string>("--:--:--");

  useEffect(() => {
    const updateClock = () => {
      setClock(formatLocalTime(new Date()));
    };
    updateClock();
    const interval = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="sticky top-4 z-40 w-full"
    >
      <nav
        aria-label="Primary navigation"
        className="glass mx-auto flex w-full max-w-6xl min-w-0 items-center justify-between gap-1 rounded-2xl px-2.5 py-3 shadow-[0_8px_30px_rgba(0,0,0,0.45)] sm:gap-4 sm:px-5"
      >
        <Link
          href="/"
          aria-label="Go to homepage"
          className="group inline-flex min-w-0 shrink-0 items-center gap-2 text-left focus:outline-none cursor-pointer sm:gap-3"
        >
          <span className="relative p-[1.5px] rounded-xl bg-gradient-to-tr from-[#34d399] via-cyan-400 to-emerald-500 shadow-[0_0_18px_rgba(52,211,153,0.35)] transition-shadow duration-300 group-hover:shadow-[0_0_24px_rgba(52,211,153,0.6)]">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#09090b] font-mono text-xs font-bold tracking-wider text-[#34d399]">
              rb
            </span>
          </span>
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-bold text-zinc-100 group-hover:text-white transition-colors">
              {portfolioData.profile.name}
            </div>
            <div className="hidden sm:block font-mono text-[11px] text-zinc-400">
              software engineer
            </div>
          </div>
        </Link>

        <div className="flex min-w-0 items-center gap-1 sm:gap-4">
          <div className="flex min-w-0 items-center gap-0 sm:gap-2">
            <Link
              href="/#stack"
              className="cursor-pointer rounded-lg px-1 py-1.5 font-mono text-[10px] text-zinc-400 transition-colors hover:bg-zinc-800/60 hover:text-zinc-100 sm:px-2.5 sm:text-xs"
            >
              stack
            </Link>
            <Link
              href="/#projects"
              className="cursor-pointer rounded-lg px-1 py-1.5 font-mono text-[10px] text-zinc-400 transition-colors hover:bg-zinc-800/60 hover:text-zinc-100 sm:px-2.5 sm:text-xs"
            >
              work
            </Link>
            <Link
              href="/tools/auditor"
              className="cursor-pointer rounded-lg px-1 py-1.5 font-mono text-[10px] text-emerald-400/90 hover:text-emerald-300 transition-colors hover:bg-emerald-500/10 sm:px-2.5 sm:text-xs font-semibold"
            >
              auditor
            </Link>
            <Link
              href="/blog"
              className="cursor-pointer rounded-lg px-1 py-1.5 font-mono text-[10px] text-zinc-400 transition-colors hover:bg-zinc-800/60 hover:text-zinc-100 sm:px-2.5 sm:text-xs"
            >
              blog
            </Link>
            <Link
              href="/#contact"
              className="cursor-pointer rounded-lg px-1 py-1.5 font-mono text-[10px] text-zinc-400 transition-colors hover:bg-zinc-800/60 hover:text-zinc-100 sm:px-2.5 sm:text-xs"
            >
              contact
            </Link>
          </div>

          <div
            aria-label="Local time"
            className="hidden md:inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[#09090b] px-3 py-1 font-mono text-[11px] text-[#34d399]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] animate-pulse" />
            <span suppressHydrationWarning>{clock}</span>
          </div>
        </div>
      </nav>
    </motion.header>
  );
}
