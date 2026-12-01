"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { TerminalEngine, type CommandOutputType } from "@/core/lld/CommandPattern";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

interface TerminalEntry {
  readonly id: number;
  readonly prompt?: string;
  readonly type: CommandOutputType | "boot" | "ai-response";
  readonly lines: readonly string[];
  readonly badge?: string;
}

const QUICK_COMMANDS: readonly string[] = [
  "help",
  "projects",
  "whoami",
  "architecture",
  "skills",
  "tree",
  "neofetch",
  "ask",
  "matrix",
  "chiya",
  "clear",
];

const INITIAL_ENTRIES: readonly TerminalEntry[] = [
  {
    id: 1,
    type: "boot",
    lines: [
      "booting neural shell... Trie(O(L)) · CommandMap(O(1)) · TokenBucket ready.",
      "type `help` for commands, `ask <question>` for grounded AI Q&A, or press Tab.",
    ],
  },
];

interface ApiChatSuccess {
  reply: string;
  source: "gemini" | "fallback";
}

interface ApiChatError {
  error: string;
}

function isApiChatSuccess(value: unknown): value is ApiChatSuccess {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return (
    "reply" in value &&
    typeof value.reply === "string" &&
    "source" in value &&
    (value.source === "gemini" || value.source === "fallback")
  );
}

function isApiChatError(value: unknown): value is ApiChatError {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  return "error" in value && typeof value.error === "string";
}

function isEditableElement(target: EventTarget | null): boolean {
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

export function InteractiveTerminal() {
  const engineRef = useRef<TerminalEngine | null>(null);
  if (engineRef.current === null) {
    engineRef.current = new TerminalEngine();
  }

  const nextIdRef = useRef<number>(2);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [entries, setEntries] = useState<readonly TerminalEntry[]>(INITIAL_ENTRIES);
  const [input, setInput] = useState<string>("");
  const [suggestions, setSuggestions] = useState<readonly string[]>([]);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [matrixActive, setMatrixActive] = useState<boolean>(false);

  const allocateId = (): number => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    return id;
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container !== null) {
      container.scrollTop = container.scrollHeight;
    }
  }, [entries, isAiLoading]);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (isEditableElement(event.target)) {
        return;
      }

      event.preventDefault();
      const section = document.getElementById("terminal");
      if (section !== null) {
        section.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      inputRef.current?.focus({ preventScroll: true });
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  const queryAiEndpoint = async (question: string) => {
    setIsAiLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });

      const payload: unknown = await response.json();

      if (!response.ok) {
        const message = isApiChatError(payload)
          ? payload.error
          : `request failed with status ${response.status}`;
        setEntries((prev) => [
          ...prev,
          { id: allocateId(), type: "error", lines: [message] },
        ]);
        return;
      }

      if (isApiChatSuccess(payload)) {
        setEntries((prev) => [
          ...prev,
          {
            id: allocateId(),
            type: "ai-response",
            badge: payload.source === "gemini" ? "gemini-2.5-flash" : "grounded-fallback",
            lines: payload.reply.split("\n"),
          },
        ]);
        return;
      }

      setEntries((prev) => [
        ...prev,
        { id: allocateId(), type: "error", lines: ["unexpected response format from /api/chat"] },
      ]);
    } catch {
      setEntries((prev) => [
        ...prev,
        { id: allocateId(), type: "error", lines: ["network error reaching /api/chat"] },
      ]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const executeCommand = (rawCommand: string) => {
    const engine = engineRef.current;
    if (engine === null) {
      return;
    }

    const trimmed = rawCommand.trim();
    if (trimmed.length === 0) {
      return;
    }

    setSuggestions([]);
    const output = engine.run(trimmed);

    if (output.type === "clear") {
      setEntries([]);
      setMatrixActive(false);
      setInput("");
      return;
    }

    if (output.type === "matrix") {
      setMatrixActive(true);
    }

    if (output.type === "ai") {
      const question = output.lines[0] ?? "";
      setEntries((prev) => [
        ...prev,
        {
          id: allocateId(),
          prompt: trimmed,
          type: "ai",
          lines: [`querying neural context: "${question}"`],
        },
      ]);
      setInput("");
      void queryAiEndpoint(question);
      return;
    }

    setEntries((prev) => [
      ...prev,
      {
        id: allocateId(),
        prompt: trimmed,
        type: output.type,
        lines: output.lines,
      },
    ]);
    setInput("");
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const engine = engineRef.current;
    if (engine === null) {
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (!isAiLoading) {
        executeCommand(input);
      }
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      const completed = engine.autocomplete(input);
      if (completed !== null) {
        setInput(completed === "ask" ? "ask " : completed);
        setSuggestions([]);
        return;
      }

      const matches = engine.suggestions(input);
      setSuggestions(matches);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevCmd = engine.prevHistory();
      if (prevCmd !== null) {
        setInput(prevCmd);
        setSuggestions([]);
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextCmd = engine.nextHistory();
      setInput(nextCmd ?? "");
      setSuggestions([]);
      return;
    }

    if (event.key === "Escape") {
      engine.resetHistoryCursor();
      setSuggestions([]);
    }
  };

  const handleQuickPillClick = (cmd: string) => {
    if (isAiLoading) {
      return;
    }
    if (cmd === "ask") {
      setInput("ask ");
      setSuggestions([]);
      inputRef.current?.focus();
      return;
    }
    executeCommand(cmd);
    inputRef.current?.focus();
  };

  return (
    <SpotlightCard><motion.section
      id="terminal"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="glass rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)]"
    >
      {/* macOS Traffic-Light Header */}
      <div className="glass-tight flex items-center justify-between border-b border-[#27272a] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-rose-500/80" />
          <span className="h-3 w-3 rounded-full bg-amber-400/80" />
          <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
          <span className="ml-2 font-mono text-xs text-zinc-500">
            zsh · neural-shell
          </span>
        </div>

        <div className="glass-tight inline-flex items-center gap-2 rounded-full px-2.5 py-0.5 font-mono text-[11px] text-[#34d399]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#34d399] animate-pulse" />
          rabina@hub
        </div>
      </div>

      {/* Terminal Body */}
      <div
        onClick={() => inputRef.current?.focus()}
        className={`relative p-5 font-mono text-xs sm:text-[13px] transition-colors ${
          matrixActive
            ? "bg-[radial-gradient(circle_at_top,rgba(52,211,153,0.12),#09090b_70%)]"
            : "bg-[#09090b]"
        }`}
      >
        {/* Double-bordered Emerald Banner */}
        <div className="mb-4 rounded-xl border border-[#34d399]/50 p-[3px] shadow-[0_0_24px_rgba(52,211,153,0.12)]">
          <div className="flex items-center justify-between rounded-lg border border-[#34d399]/30 bg-emerald-950/20 px-3.5 py-2 text-[#34d399]">
            <span className="font-semibold tracking-wide">
              rabina · neural shell · v2.1
            </span>
            <span className="text-[11px] text-emerald-300/70 hidden sm:inline">
              [Tab: Trie] [↑↓: History]
            </span>
          </div>
        </div>

        {/* Output Buffer */}
        <div
          ref={scrollContainerRef}
          className="h-64 overflow-y-auto space-y-3 pr-1 leading-relaxed"
        >
          {entries.map((entry) => (
            <div key={entry.id} className="space-y-1">
              {entry.prompt !== undefined && (
                <div className="flex items-center gap-2 text-zinc-200">
                  <span className="text-[#34d399] select-none">❯</span>
                  <span className="font-semibold">{entry.prompt}</span>
                </div>
              )}

              <div
                className={
                  entry.type === "error"
                    ? "text-rose-400 pl-4 whitespace-pre-wrap break-words"
                    : entry.type === "matrix"
                      ? "text-[#34d399] pl-4 whitespace-pre-wrap break-words drop-shadow-[0_0_8px_rgba(52,211,153,0.65)]"
                      : entry.type === "boot"
                        ? "text-zinc-400 whitespace-pre-wrap break-words"
                        : entry.type === "ai-response"
                          ? "text-emerald-100 pl-4 border-l-2 border-[#34d399]/50 whitespace-pre-wrap break-words"
                          : "text-zinc-300 pl-4 whitespace-pre-wrap break-words"
                }
              >
                {entry.badge !== undefined && (
                  <div className="mb-1">
                    <span className="inline-block rounded bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.5 text-[10px] text-[#34d399]">
                      {entry.badge}
                    </span>
                  </div>
                )}
                {entry.lines.map((line, index) => (
                  <div key={`${entry.id}-${index}`}>{line.length > 0 ? line : "\u00A0"}</div>
                ))}
              </div>
            </div>
          ))}

          {isAiLoading && (
            <div className="pl-4 flex items-center gap-2 text-[#34d399] animate-pulse">
              <span>●</span>
              <span>thinking via /api/chat...</span>
            </div>
          )}
        </div>

        {/* Autocomplete Suggestions */}
        {suggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
            <span className="text-zinc-500">matches:</span>
            {suggestions.map((match) => (
              <button
                key={match}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setInput(match === "ask" ? "ask " : match);
                  setSuggestions([]);
                  inputRef.current?.focus();
                }}
                className="glass-tight cursor-pointer rounded px-1.5 py-0.5 text-[#34d399] hover:border-[#34d399]/50"
              >
                {match}
              </button>
            ))}
          </div>
        )}

        {/* Active Prompt Input */}
        <div className="mt-3 flex items-center gap-2 border-t border-[#27272a] pt-3">
          <span className="text-[#34d399] font-bold select-none">rabina@hub:~$</span>
          <input
            ref={inputRef}
            id="neural-terminal-input"
            type="text"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              if (suggestions.length > 0) {
                setSuggestions([]);
              }
            }}
            onKeyDown={handleKeyDown}
            disabled={isAiLoading}
            placeholder="type a command or `ask who is rabina?`"
            aria-label="Neural shell command input"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent text-zinc-100 placeholder:text-zinc-600 focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      {/* Quick-command Pills */}
      <div className="glass-tight flex flex-wrap items-center gap-1.5 border-t border-[#27272a] px-4 py-3">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => handleQuickPillClick(cmd)}
            disabled={isAiLoading}
            className="glass-tight cursor-pointer rounded-lg px-2.5 py-1 font-mono text-[11px] text-zinc-400 transition-all hover:border-[#34d399]/60 hover:text-[#34d399] disabled:opacity-50"
          >
            {cmd}
          </button>
        ))}
      </div>
    </motion.section></SpotlightCard>
  );
}
