import { CommandHistory } from "@/core/dsa/CommandHistory";
import { Trie } from "@/core/dsa/Trie";
import {
  ProjectFilterContext,
  resolveProjectFilterStrategy,
} from "@/core/lld/ProjectFilterStrategy";
import { RateLimiter } from "@/core/lld/RateLimiter";
import { portfolioData, type Project } from "@/data/portfolioData";

export type CommandOutputType =
  | "text"
  | "list"
  | "code"
  | "error"
  | "clear"
  | "matrix"
  | "ai";

export type CommandOutput = {
  type: CommandOutputType;
  lines: string[];
};

export interface ICommand {
  readonly name: string;
  readonly description: string;
  execute(args: string[]): CommandOutput;
}

/**
 * Strategy Pattern: swap autocomplete algorithms without changing TerminalEngine.
 */
export interface IAutocompleteStrategy {
  complete(partial: string): string | null;
  suggestions(partial: string): string[];
}

export class TrieAutocompleteStrategy implements IAutocompleteStrategy {
  constructor(private readonly trie: Trie<string>) {}

  complete(partial: string): string | null {
    return this.trie.autoComplete(partial);
  }

  suggestions(partial: string): string[] {
    return this.trie.searchPrefix(partial);
  }
}

function text(lines: string[]): CommandOutput {
  return { type: "text", lines };
}

function list(lines: string[]): CommandOutput {
  return { type: "list", lines };
}

function error(lines: string[]): CommandOutput {
  return { type: "error", lines };
}

export class HelpCommand implements ICommand {
  readonly name = "help";
  readonly description = "list available commands";

  constructor(private readonly listCommands: () => readonly ICommand[]) {}

  execute(): CommandOutput {
    const rows = this.listCommands().map((command) => {
      return `  ${command.name.padEnd(16)} ${command.description}`;
    });
    return list([
      "rabina@portfolio — command surface",
      "",
      ...rows,
      "",
      "tip: tab completes via Trie · ↑/↓ walks CommandHistory",
    ]);
  }
}

export class WhoamiCommand implements ICommand {
  readonly name = "whoami";
  readonly description = "print profile, status, and contact";

  execute(): CommandOutput {
    const { profile } = portfolioData;
    const handle = profile.handle.startsWith("@")
      ? profile.handle
      : `@${profile.handle}`;
    return text([
      `${profile.name}  ${handle}`,
      profile.roleTitle,
      "",
      profile.bio,
      "",
      `degree     ${profile.degree}`,
      `university ${profile.university} (${profile.graduationPeriod})`,
      `location   ${profile.location}`,
      `status     ${profile.status}`,
      `email      ${profile.email}`,
      `github     ${profile.github}`,
      `linkedin   ${profile.linkedin}`,
      `leetcode   ${profile.leetcode}`,
    ]);
  }
}

export class ProjectsCommand implements ICommand {
  readonly name = "projects";
  readonly description = "list builds (optional: ai | systems | fullstack)";

  execute(args: string[]): CommandOutput {
    const filterKey = args[0] ?? "all";
    const strategy = resolveProjectFilterStrategy(filterKey);
    if (strategy === null) {
      return error([
        `unknown category "${filterKey}"`,
        "use: projects [all | ai | systems | fullstack]",
      ]);
    }

    const selected: readonly Project[] = new ProjectFilterContext(
      strategy,
    ).apply(portfolioData.projects);

    const lines: string[] = selected.flatMap((project, index) => {
      const block = [
        `${index + 1}. [${project.category}] ${project.title}`,
        `   ${project.summary}`,
        `   tags   ${project.tags.join(" · ")}`,
        `   github ${project.githubUrl}`,
        ...(project.liveUrl ? [`   live   ${project.liveUrl}`] : []),
        `   arch   ${project.architectureNote}`,
      ];
      if (index < selected.length - 1) {
        block.push("");
      }
      return block;
    });

    return list(lines);
  }
}

export class SkillsCommand implements ICommand {
  readonly name = "skills";
  readonly description = "print language, framework, and systems stack";

  execute(): CommandOutput {
    const { skills } = portfolioData;
    return list([
      "engines & languages",
      `  ${skills.enginesAndLanguages.join(" · ")}`,
      "",
      "frameworks & ui",
      `  ${skills.frameworksAndUI.join(" · ")}`,
      "",
      "ai, cloud & systems",
      `  ${skills.aiCloudAndSystems.join(" · ")}`,
    ]);
  }
}

export class ArchitectureCommand implements ICommand {
  readonly name = "architecture";
  readonly description = "explain Trie, Command, Strategy, and Singleton";

  execute(): CommandOutput {
    const remaining = RateLimiter.getInstance().remainingTokens();
    return text([
      "this portfolio is a live LLD demo — core has zero React imports.",
      "",
      "Trie (src/core/dsa/Trie.ts)",
      "  prefix tree: insert / searchPrefix / autoComplete in O(L) along the query.",
      "  command names are indexed at engine boot for Tab completion.",
      "",
      "Command Pattern (Open/Closed)",
      "  ICommand is the contract. New verbs are new classes — TerminalEngine",
      "  never grows a switch. Dispatch is Map<string, ICommand> → O(1).",
      "",
      "Strategy Pattern",
      "  IAutocompleteStrategy is injected into TerminalEngine (Trie today).",
      "  IProjectFilterStrategy swaps project views: all | ai | systems | fullstack",
      "  via ProjectFilterContext — projects command never hard-codes filters.",
      "",
      "Singleton · Token Bucket (src/core/lld/RateLimiter.ts)",
      "  RateLimiter.getInstance() owns process-wide tokens for AI queries.",
      `  remaining tokens right now: ${remaining.toFixed(2)}`,
      "",
      "CommandHistory",
      "  bounded pointer/list. prev() = Up, next() = Down, resetCursor() after run.",
    ]);
  }
}

export class ChiyaCommand implements ICommand {
  readonly name = "chiya";
  readonly description = "brew a cup · ∞ chiya budget";

  execute(): CommandOutput {
    return text([
      "         )  (",
      "        (   ) )",
      "         ) ( (",
      "       _______)_",
      "    .-'---------|",
      "   ( C|=========|",
      "    '-./_/_/_/_/|",
      "      '-------'",
      "",
      "chiya is hot. kathmandu is loud. the compiler is quiet.",
      "stat: ∞ cups of chiya  ·  500+ dsa  ·  10+ builds",
    ]);
  }
}

export class MatrixCommand implements ICommand {
  readonly name = "matrix";
  readonly description = "wake the emerald rain";

  execute(): CommandOutput {
    return {
      type: "matrix",
      lines: [
        "follow the mint rabbit  #34d399",
        "wake up, rabina",
        "the grid has you",
      ],
    };
  }
}

export class ClearCommand implements ICommand {
  readonly name = "clear";
  readonly description = "wipe the terminal buffer";

  execute(): CommandOutput {
    return { type: "clear", lines: [] };
  }
}

export class TreeCommand implements ICommand {
  readonly name = "tree";
  readonly description = "print project directory & LLD layer map";

  execute(): CommandOutput {
    return list([
      "rabina-portfolio/",
      "├── src/",
      "│   ├── app/",
      "│   │   ├── api/chat/route.ts         # Gemini API + TokenBucket + fallback",
      "│   │   ├── layout.tsx                # Plus Jakarta Sans + JetBrains Mono",
      "│   │   └── page.tsx                  # 2-col cyberpunk bento layout",
      "│   ├── core/                         # Zero React/DOM imports",
      "│   │   ├── dsa/",
      "│   │   │   ├── Trie.ts               # O(L) prefix tree autocomplete",
      "│   │   │   └── CommandHistory.ts     # Bounded ↑/↓ cursor buffer",
      "│   │   └── lld/",
      "│   │       ├── CommandPattern.ts     # ICommand + O(1) Map dispatch",
      "│   │       ├── ProjectFilterStrategy.ts",
      "│   │       ├── RateLimiter.ts        # Singleton token bucket",
      "│   │       └── PortfolioFallbackResponder.ts",
      "│   ├── components/",
      "│   │   ├── bento/                    # Decoupled UI cards & modals",
      "│   │   └── terminal/InteractiveTerminal.tsx",
      "│   └── data/portfolioData.ts         # Single source of truth",
    ]);
  }
}

export class NeofetchCommand implements ICommand {
  readonly name = "neofetch";
  readonly description = "print cyberpunk system & engineer specs";

  execute(): CommandOutput {
    const { profile, stats, skills } = portfolioData;
    const handle = profile.handle.startsWith("@")
      ? profile.handle.slice(1)
      : profile.handle;
    return list([
      `   ╭──────╮   ${handle}@jntua-hub`,
      `   │  rb  │   ─────────────────────────`,
      `   ╰──────╯   os       NeuralShell v2.1 (Next.js 16)`,
      `              name     ${profile.name}`,
      `              degree   ${profile.degree} (${profile.graduationPeriod})`,
      `              univ     JNTUA, Anantapur`,
      `              focus    SWE · Fullstack · AI Engineering`,
      `              stack    ${skills.frameworksAndUI.slice(0, 4).join(" · ")}`,
      `              ai/sys   ${skills.aiCloudAndSystems.slice(0, 4).join(" · ")}`,
      `              lld/dsa  Trie(O(L)) · Command · Strategy · Singleton`,
      `              stats    ${stats.map((s) => `${s.value} ${s.label}`).join(" · ")}`,
    ]);
  }
}

export class AuditCommand implements ICommand {
  readonly name = "audit";
  readonly description = "launch PulseAudit Web Vitality & A11y Engine";

  execute(): CommandOutput {
    return list([
      "⚡ PulseAudit — Web Vitality & Accessibility Engine",
      "──────────────────────────────────────────────────",
      "evaluates: Core Web Vitals (LCP, CLS, INP)",
      "           WCAG 2.2 AA / AAA contrast & tree checks",
      "           HTTP security headers & cookie privacy (CHIPS)",
      "",
      "access live dashboard: navigate to /tools/auditor in your browser",
      "command line quick test: try presets on the /tools/auditor page",
    ]);
  }
}

export class AskCommand implements ICommand {
  readonly name = "ask";
  readonly description = "grounded AI Q&A — ask <question>";

  execute(args: string[]): CommandOutput {
    const query = args.join(" ").trim();
    if (query.length === 0) {
      return error(["usage: ask <question>"]);
    }

    return { type: "ai", lines: [query] };
  }
}

function tokenize(rawInput: string): { name: string; args: string[] } | null {
  const parts = rawInput.trim().split(/\s+/u).filter((part) => part.length > 0);
  const name = parts[0];
  if (name === undefined) {
    return null;
  }
  return { name, args: parts.slice(1) };
}

/**
 * Command dispatcher: O(1) Map lookup, Trie autocomplete, bounded history.
 * Open for extension (register another ICommand); closed for modification.
 */
export class TerminalEngine {
  private readonly commands: Map<string, ICommand> = new Map();
  private readonly trie: Trie<string> = new Trie<string>();
  private readonly history: CommandHistory;
  private readonly autocompleteStrategy: IAutocompleteStrategy;

  constructor(
    history: CommandHistory = new CommandHistory(),
    autocompleteStrategy?: IAutocompleteStrategy,
  ) {
    this.history = history;
    this.autocompleteStrategy =
      autocompleteStrategy ?? new TrieAutocompleteStrategy(this.trie);
    this.registerDefaults();
  }

  register(command: ICommand): void {
    this.commands.set(command.name, command);
    this.trie.insert(command.name);
  }

  run(rawInput: string): CommandOutput {
    const parsed = tokenize(rawInput);
    if (parsed === null) {
      return error(["empty input. type `help`."]);
    }

    this.history.push(rawInput);

    const command = this.commands.get(parsed.name);
    if (command === undefined) {
      const hint = this.autocompleteStrategy.complete(parsed.name);
      const extra =
        hint !== null && hint !== parsed.name
          ? [`did you mean \`${hint}\`?`]
          : ["type `help` for the command list."];
      return error([`command not found: ${parsed.name}`, ...extra]);
    }

    return command.execute(parsed.args);
  }

  autocomplete(partial: string): string | null {
    const token = partial.trim().split(/\s+/u)[0] ?? "";
    return this.autocompleteStrategy.complete(token);
  }

  suggestions(partial: string): string[] {
    const token = partial.trim().split(/\s+/u)[0] ?? "";
    return this.autocompleteStrategy.suggestions(token);
  }

  prevHistory(): string | null {
    return this.history.prev();
  }

  nextHistory(): string | null {
    return this.history.next();
  }

  resetHistoryCursor(): void {
    this.history.resetCursor();
  }

  private registerDefaults(): void {
    this.register(new WhoamiCommand());
    this.register(new ProjectsCommand());
    this.register(new SkillsCommand());
    this.register(new ArchitectureCommand());
    this.register(new ChiyaCommand());
    this.register(new MatrixCommand());
    this.register(new TreeCommand());
    this.register(new NeofetchCommand());
    this.register(new AuditCommand());
    this.register(new ClearCommand());
    this.register(new AskCommand());
    this.register(
      new HelpCommand(() => Array.from(this.commands.values())),
    );
  }
}
