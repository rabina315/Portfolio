"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Code2, Layers, Plus, X } from "lucide-react";
import {
  AiProjectsStrategy,
  AllProjectsStrategy,
  FullstackProjectsStrategy,
  ProjectFilterContext,
  SystemsProjectsStrategy,
  type IProjectFilterStrategy,
  type ProjectFilterKey,
} from "@/core/lld/ProjectFilterStrategy";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { portfolioData, type Project } from "@/data/portfolioData";

interface FilterTab {
  readonly label: string;
  readonly strategy: IProjectFilterStrategy;
}

const FILTER_TABS: readonly FilterTab[] = [
  { label: "All", strategy: new AllProjectsStrategy() },
  { label: "AI", strategy: new AiProjectsStrategy() },
  { label: "Systems", strategy: new SystemsProjectsStrategy() },
  { label: "Fullstack", strategy: new FullstackProjectsStrategy() },
];

function categoryLabel(category: Project["category"]): string {
  switch (category) {
    case "ai":
      return "• AI";
    case "systems":
      return "• Systems";
    case "fullstack":
      return "• Fullstack";
  }
}

function categoryBadgeClass(category: Project["category"]): string {
  switch (category) {
    case "ai":
      return "border-emerald-500/40 bg-emerald-500/15 text-[#34d399]";
    case "systems":
      return "border-cyan-500/40 bg-cyan-500/15 text-cyan-300";
    case "fullstack":
      return "border-violet-500/40 bg-violet-500/15 text-violet-300";
  }
}

function bannerAccentClass(category: Project["category"]): string {
  switch (category) {
    case "ai":
      return "from-emerald-500/20 via-teal-500/5 to-[#09090b]";
    case "systems":
      return "from-cyan-500/20 via-sky-500/5 to-[#09090b]";
    case "fullstack":
      return "from-fuchsia-500/20 via-violet-500/5 to-[#09090b]";
  }
}

function withBasePath(url: string): string {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return url.startsWith("/") ? `${basePath}${url}` : url;
}

export function Projects() {
  const [activeKey, setActiveKey] = useState<ProjectFilterKey>("all");
  const [expandedTitle, setExpandedTitle] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const formattedHandle = portfolioData.profile.handle.startsWith("@")
    ? portfolioData.profile.handle
    : `@${portfolioData.profile.handle}`;

  useEffect(() => {
    if (selectedProject === null) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  const visibleProjects: readonly Project[] = useMemo(() => {
    const activeTab =
      FILTER_TABS.find((tab) => tab.strategy.key === activeKey) ?? FILTER_TABS[0];
    const context = new ProjectFilterContext(activeTab.strategy);
    return context.apply(portfolioData.projects);
  }, [activeKey]);

  const toggleNote = (
    event: React.MouseEvent<HTMLButtonElement>,
    title: string,
  ) => {
    event.stopPropagation();
    setExpandedTitle((current) => (current === title ? null : title));
  };

  return (
    <>
      <motion.section
        id="projects"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="space-y-5"
      >
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 px-1">
          <div className="space-y-1">
            <span className="font-mono text-xs text-[#34d399]">
              • 02 · selected work
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-50">
              things i{" "}
              <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-[#34d399] bg-clip-text text-transparent">
                shipped
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Strategy Pattern Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="glass-tight inline-flex items-center gap-1 rounded-2xl p-1"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = tab.strategy.key === activeKey;
                return (
                  <button
                    key={tab.strategy.key}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => setActiveKey(tab.strategy.key)}
                    className={`cursor-pointer rounded-xl px-3 py-1.5 font-mono text-xs transition-all ${
                      isSelected
                        ? "bg-[#34d399] text-[#09090b] font-semibold shadow-[0_0_16px_rgba(52,211,153,0.3)]"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <a
              href={portfolioData.profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-xs text-zinc-400 hover:text-[#34d399] transition-colors"
            >
              see all on github →
            </a>
          </div>
        </div>

        {/* 3-Column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {visibleProjects.map((project, index) => {
              const isExpanded = expandedTitle === project.title;
              const liveUrl = project.liveUrl
                ? withBasePath(project.liveUrl)
                : null;

              return (
                <SpotlightCard key={project.title}><motion.article
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.25 }}
                  onClick={() => setSelectedProject(project)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedProject(project);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${project.title} details`}
                  className="glass group cursor-pointer flex flex-col rounded-3xl overflow-hidden transition-all hover:border-[#34d399]/50 hover:shadow-[0_0_24px_rgba(52,211,153,0.08)] focus:outline-none focus:border-[#34d399]"
                >
                  {/* Stylized Abstract Header Banner */}
                  <div
                    className={`relative h-40 w-full border-b border-[#27272a] bg-gradient-to-br ${bannerAccentClass(project.category)} p-4 flex flex-col justify-between overflow-hidden`}
                  >
                    {/* Subtle cyberpunk grid lines */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-25 bg-[linear-gradient(to_right,#27272a_1px,transparent_1px),linear-gradient(to_bottom,#27272a_1px,transparent_1px)] bg-[size:22px_22px]"
                    />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider backdrop-blur-sm ${categoryBadgeClass(project.category)}`}
                      >
                        {categoryLabel(project.category)}
                      </span>

                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          aria-label={`${project.title} live demo`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#27272a] bg-[#09090b]/85 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-sm transition-colors hover:border-[#34d399]/60 hover:text-[#34d399]"
                        >
                          <span>live</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="relative z-10 flex items-end justify-between">
                      <span className="font-mono text-[10px] text-zinc-500">
                        0{index + 1} {"//"} module
                      </span>
                      <span className="h-2 w-12 rounded-full bg-gradient-to-r from-[#34d399]/70 to-transparent" />
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-3">
                      <h3 className="text-lg font-bold text-zinc-50 tracking-tight group-hover:text-[#34d399] transition-colors">
                        {project.title}
                      </h3>

                      <p className="text-xs sm:text-sm leading-relaxed text-zinc-400 line-clamp-2">
                        {project.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg border border-[#27272a] bg-[#09090b] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-[#27272a]">
                      <button
                        type="button"
                        onClick={(event) => toggleNote(event, project.title)}
                        aria-expanded={isExpanded}
                        className="cursor-pointer flex w-full items-center justify-between text-left font-mono text-xs text-[#34d399] hover:text-emerald-300 transition-colors"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Layers className="h-3.5 w-3.5" />
                          Architecture &amp; LLD Note
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="rounded-2xl border border-[#27272a] bg-[#09090b] p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
                              {project.architectureNote}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300 hover:text-[#34d399] transition-colors"
                        >
                          <Code2 className="h-3.5 w-3.5" />
                          <span>source on github</span>
                          <ArrowUpRight className="h-3 w-3" />
                        </a>

                        <span className="font-mono text-[11px] text-zinc-500 group-hover:text-zinc-300 transition-colors">
                          details →
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.article></SpotlightCard>
              );
            })}
          </AnimatePresence>

          {/* Dashed "more on github" Card */}
          <a
            href={portfolioData.profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-tight group flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-3xl border-dashed border-zinc-800 p-6 text-center transition-all hover:border-[#34d399]/60"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#27272a] bg-[#09090b] text-zinc-400 transition-all group-hover:border-[#34d399]/60 group-hover:text-[#34d399] group-hover:shadow-[0_0_20px_rgba(52,211,153,0.2)]">
              <Plus className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <div className="text-sm font-semibold text-zinc-200 group-hover:text-white">
                more on github
              </div>
              <div className="font-mono text-xs text-[#34d399]">
                {formattedHandle}
              </div>
            </div>
          </a>
        </div>
      </motion.section>

      {/* Project Detail Modal */}
      <AnimatePresence>
        {selectedProject !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="glass w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
            >
              {/* Modal Header */}
              <div className="glass-tight flex items-center justify-between border-b border-[#27272a] px-6 py-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${categoryBadgeClass(selectedProject.category)}`}
                  >
                    {categoryLabel(selectedProject.category)}
                  </span>
                  <span className="font-mono text-xs text-zinc-500">
                    project.inspect()
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto p-6 space-y-5">
                <div className="space-y-2">
                  <h3
                    id="project-modal-title"
                    className="text-2xl font-bold tracking-tight text-zinc-50"
                  >
                    {selectedProject.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-300">
                    {selectedProject.summary}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#34d399]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Architecture &amp; LLD Notes</span>
                  </div>
                  <div className="rounded-2xl border border-[#27272a] bg-[#09090b] p-4 font-mono text-xs leading-relaxed text-zinc-300">
                    {selectedProject.architectureNote}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                    Tech Stack
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-xl border border-[#27272a] bg-[#09090b] px-3 py-1.5 font-mono text-xs text-zinc-200"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t border-[#27272a] bg-[#09090b] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs text-zinc-500">
                  Press Esc to close
                </span>

                <div className="flex items-center gap-2.5">
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#27272a] bg-[#121215] px-4 py-2 font-mono text-xs text-zinc-200 transition-colors hover:border-[#34d399]/60 hover:text-[#34d399]"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>

                  {selectedProject.liveUrl && (
                    <a
                      href={withBasePath(selectedProject.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#34d399] px-4 py-2 font-mono text-xs font-semibold text-[#09090b] shadow-[0_0_20px_rgba(52,211,153,0.3)] transition-all hover:bg-emerald-300"
                    >
                      <span>Live Demo</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
