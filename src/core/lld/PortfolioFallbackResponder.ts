import { portfolioData, type Project } from "@/data/portfolioData";

function tokenize(query: string): string[] {
  return query
    .toLowerCase()
    .split(/[^a-z0-9+#./]+/u)
    .filter((token) => token.length >= 2);
}

function scoreText(haystack: string, tokens: readonly string[]): number {
  const hay = haystack.toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (hay.includes(token)) {
      score += token.length >= 4 ? 2 : 1;
    }
  }
  return score;
}

function formatProject(project: Project): string[] {
  return [
    `${project.title} [${project.category}]`,
    project.summary,
    `stack: ${project.tags.join(", ")}`,
    `arch: ${project.architectureNote}`,
    `github: ${project.githubUrl}`,
    ...(project.liveUrl ? [`live: ${project.liveUrl}`] : []),
  ];
}

function wants(query: string, needles: readonly string[]): boolean {
  const hay = query.toLowerCase();
  return needles.some((needle) => hay.includes(needle));
}

/**
 * Deterministic, grounded answers from `portfolioData`.
 * Used when GEMINI_API_KEY is missing or the model call fails.
 */
export function answerFromPortfolio(question: string): string {
  const trimmed = question.trim();
  if (trimmed.length === 0) {
    return "ask a question about rabina's profile, skills, projects, education, or architecture.";
  }

  const tokens = tokenize(trimmed);
  const { profile, stats, skills, projects, timeline } = portfolioData;

  if (
    wants(trimmed, [
      "architect",
      "trie",
      "command pattern",
      "design pattern",
      "singleton",
      "lld",
      "rate limit",
      "autocomplete",
    ])
  ) {
    return [
      "this portfolio is a live LLD cut, not a slide deck.",
      "Trie: command names sit in a prefix tree — insert/search/autocomplete along the query in O(L).",
      "Command: ICommand + Map dispatch. new verbs are new classes (open/closed).",
      "Strategy: IAutocompleteStrategy and IProjectFilterStrategy swap behavior at runtime (all | ai | systems | fullstack).",
      "Singleton: RateLimiter.getInstance() is a token bucket that throttles /api/chat.",
      "type `architecture` in the terminal for the operator-level dump.",
    ].join("\n");
  }

  if (
    wants(trimmed, [
      "skill",
      "stack",
      "tech",
      "language",
      "python",
      "typescript",
      "javascript",
      "react",
      "next.js",
      "langchain",
      "docker",
      "fastapi",
    ])
  ) {
    return [
      "engines: " + skills.enginesAndLanguages.join(", "),
      "frameworks: " + skills.frameworksAndUI.join(", "),
      "ai / cloud / systems: " + skills.aiCloudAndSystems.join(", "),
      "she is targeting software engineer, fullstack, and ai engineer roles.",
    ].join("\n");
  }

  if (
    wants(trimmed, [
      "educat",
      "graduat",
      "degree",
      "college",
      "university",
      "jntua",
      "b.tech",
      "2026",
      "timeline",
      "hackathon",
      "computer science",
    ])
  ) {
    const lines = timeline.map((event) => {
      return `${event.year} · ${event.title} — ${event.organization}. ${event.description}`;
    });
    return lines.join("\n");
  }

  if (
    wants(trimmed, [
      "whoami",
      "who is",
      "contact",
      "email",
      "hire",
      "open to",
      "about rabina",
      "about you",
      "linkedin",
      "github",
      "bio",
    ])
  ) {
    const formattedHandle = profile.handle.startsWith("@")
      ? profile.handle
      : `@${profile.handle}`;
    return [
      `${profile.name} (${formattedHandle}) — ${profile.roleTitle}`,
      profile.bio,
      `degree: ${profile.degree} · ${profile.university} (${profile.graduationPeriod})`,
      `location: ${profile.location} · ${profile.status}`,
      `email: ${profile.email}`,
      `github: ${profile.github}`,
      `linkedin: ${profile.linkedin}`,
      `leetcode: ${profile.leetcode}`,
      stats.map((stat) => `${stat.value} ${stat.label}`).join(" · "),
    ].join("\n");
  }

  const ranked = projects
    .map((project) => {
      const blob = [
        project.title,
        project.summary,
        project.tags.join(" "),
        project.category,
        project.architectureNote,
      ].join(" ");
      return { project, score: scoreText(blob, tokens) };
    })
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  if (best !== undefined && best.score > 0) {
    const extras = ranked
      .slice(1)
      .filter((row) => row.score > 0)
      .map((row) => row.project.title);
    const lines = formatProject(best.project);
    if (extras.length > 0) {
      lines.push(`also: ${extras.join(" · ")}`);
    }
    return lines.join("\n");
  }

  if (wants(trimmed, ["project", "build", "work"])) {
    return projects
      .map((project) => {
        return `${project.title} [${project.category}] — ${project.summary}`;
      })
      .join("\n");
  }

  return [
    `${profile.name} is a 2026 computer engineering grad in ${profile.location}, ${profile.status}.`,
    profile.bio,
    `headline stats: ${stats.map((stat) => `${stat.value} ${stat.label}`).join(" · ")}.`,
    "flagship builds: " +
      projects.map((project) => `${project.title} [${project.category}]`).join("; ") +
      ".",
    "ask about skills, a project name, education, or `architecture` for the LLD walkthrough.",
  ].join("\n");
}

export function buildGroundedSystemPrompt(): string {
  const { profile, stats, skills, projects, timeline } = portfolioData;

  const projectBlock = projects
    .map((project) => {
      return [
        `- ${project.title} [${project.category}]`,
        `  summary: ${project.summary}`,
        `  tags: ${project.tags.join(", ")}`,
        `  github: ${project.githubUrl}`,
        ...(project.liveUrl ? [`  live: ${project.liveUrl}`] : []),
        `  architecture: ${project.architectureNote}`,
      ].join("\n");
    })
    .join("\n");

  const timelineBlock = timeline
    .map((event) => {
      return `- ${event.year} | ${event.title} | ${event.organization} | ${event.description}`;
    })
    .join("\n");

  return [
    "You are Rabina's portfolio assistant, speaking in a concise, technical, recruiter-friendly tone.",
    "Answer strictly from the grounded context below. Do not invent employers, GPAs, internships, or metrics.",
    "If the question is outside this portfolio, say so in one sentence and point to profile, projects, skills, or architecture.",
    "Prefer short paragraphs or tight bullets. No fluff, no emojis unless the user used them.",
    "",
    "## Profile",
    `name: ${profile.name}`,
    `handle: ${profile.handle}`,
    `roleTitle: ${profile.roleTitle}`,
    `degree: ${profile.degree}`,
    `university: ${profile.university} (${profile.graduationPeriod})`,
    `bio: ${profile.bio}`,
    `location: ${profile.location}`,
    `status: ${profile.status}`,
    `email: ${profile.email}`,
    `github: ${profile.github}`,
    `linkedin: ${profile.linkedin}`,
    `leetcode: ${profile.leetcode}`,
    "",
    "## Stats",
    ...stats.map((stat) => `- ${stat.value} ${stat.label}`),
    "",
    "## Skills",
    `enginesAndLanguages: ${skills.enginesAndLanguages.join(", ")}`,
    `frameworksAndUI: ${skills.frameworksAndUI.join(", ")}`,
    `aiCloudAndSystems: ${skills.aiCloudAndSystems.join(", ")}`,
    "",
    "## Projects",
    projectBlock,
    "",
    "## Timeline",
    timelineBlock,
    "",
    "## This site's architecture",
    "Trie prefix tree for command autocomplete (O(L)).",
    "Command pattern: ICommand + O(1) Map dispatch in TerminalEngine.",
    "Strategy pattern: IAutocompleteStrategy and IProjectFilterStrategy (all | ai | systems | fullstack).",
    "Singleton token-bucket RateLimiter.getInstance() throttles AI terminal queries.",
  ].join("\n");
}
