"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { portfolioData } from "@/data/portfolioData";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }
  const tagName = target.tagName.toLowerCase();
  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    target.isContentEditable
  );
}

export function Footer() {
  const router = useRouter();
  const awaitingGoTargetRef = useRef<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const goToSection = (id: string) => {
      const target = document.getElementById(id);
      if (target !== null) {
        target.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push(`/#${id}`);
      }
    };

    const clearPending = () => {
      awaitingGoTargetRef.current = false;
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isEditableTarget(event.target)) {
        clearPending();
        return;
      }

      const key = event.key.toLowerCase();

      if (awaitingGoTargetRef.current) {
        clearPending();
        if (key === "h") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (key === "w") {
          goToSection("projects");
        } else if (key === "c") {
          goToSection("contact");
        }
        return;
      }

      if (key === "g") {
        awaitingGoTargetRef.current = true;
        timeoutRef.current = window.setTimeout(() => {
          awaitingGoTargetRef.current = false;
          timeoutRef.current = null;
        }, 1000);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      clearPending();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [router]);

  return (
    <footer className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#27272a] pt-6 pb-8 font-mono text-xs text-zinc-500">
      <div>
        made with <span className="text-[#34d399]">♡</span> by{" "}
        {portfolioData.profile.handle}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] text-zinc-500">
        <span>shortcuts:</span>
        <kbd className="glass-tight rounded px-1.5 py-0.5 text-[#34d399]">
          /
        </kbd>
        <span>terminal</span>
        <span>·</span>
        <kbd className="glass-tight rounded px-1.5 py-0.5 text-zinc-300">
          g h
        </kbd>
        <span>home</span>
        <span>·</span>
        <kbd className="glass-tight rounded px-1.5 py-0.5 text-zinc-300">
          g w
        </kbd>
        <span>work</span>
        <span>·</span>
        <kbd className="glass-tight rounded px-1.5 py-0.5 text-zinc-300">
          g c
        </kbd>
        <span>contact</span>
      </div>
    </footer>
  );
}
