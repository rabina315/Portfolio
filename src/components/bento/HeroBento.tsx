"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import {
  ArrowRight,
  Download,
  FileText,
  GraduationCap,
  Mail,
  MapPin,
  Printer,
  Sparkles,
  X,
} from "lucide-react";
import { portfolioData } from "@/data/portfolioData";

const TYPED_PHRASES: readonly string[] = [
  "scalable web systems",
  "intelligent AI workflows",
  "clean backend architecture",
  "software that performs",
];

function buildResumePlainText(): string {
  const { profile, stats, skills, projects, timeline } = portfolioData;
  const formattedHandle = profile.handle.startsWith("@")
    ? profile.handle
    : `@${profile.handle}`;
  return [
    `${profile.name.toUpperCase()} (${formattedHandle})`,
    `${profile.roleTitle}`,
    `Location: ${profile.location} | Email: ${profile.email}`,
    `GitHub: ${profile.github} | LinkedIn: ${profile.linkedin} | LeetCode: ${profile.leetcode}`,
    "",
    "SUMMARY",
    profile.bio,
    "",
    "HIGHLIGHTS",
    stats.map((s) => `- ${s.value} ${s.label}`).join("\n"),
    "",
    "EDUCATION",
    `${profile.degree} (${profile.graduationPeriod}) — ${profile.university}`,
    "",
    "TECHNICAL SKILLS",
    `Engines & Languages: ${skills.enginesAndLanguages.join(", ")}`,
    `Frameworks & UI: ${skills.frameworksAndUI.join(", ")}`,
    `AI, Cloud & Systems: ${skills.aiCloudAndSystems.join(", ")}`,
    "",
    "SELECTED PROJECTS",
    ...projects.flatMap((project) => [
      `* ${project.title} [${project.category.toUpperCase()}]`,
      `  ${project.summary}`,
      `  Stack: ${project.tags.join(", ")}`,
      `  Architecture: ${project.architectureNote}`,
      `  Repo: ${project.githubUrl}`,
      "",
    ]),
    "TIMELINE",
    ...timeline.map(
      (item) => `${item.year} — ${item.title} (${item.organization}): ${item.description}`,
    ),
  ].join("\n");
}

export function HeroBento() {
  const [resumeOpen, setResumeOpen] = useState<boolean>(false);
  const [hasPdfResume, setHasPdfResume] = useState<boolean>(false);
  const [phraseIndex, setPhraseIndex] = useState<number>(0);
  const [typedText, setTypedText] = useState<string>(TYPED_PHRASES[0]);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const { profile, stats, skills, projects } = portfolioData;

  useEffect(() => {
    const currentPhrase = TYPED_PHRASES[phraseIndex] ?? TYPED_PHRASES[0];

    if (!isDeleting && typedText === currentPhrase) {
      const pauseTimer = window.setTimeout(() => {
        setIsDeleting(true);
      }, 1700);
      return () => window.clearTimeout(pauseTimer);
    }

    if (isDeleting && typedText.length === 0) {
      const switchTimer = window.setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % TYPED_PHRASES.length);
      }, 250);
      return () => window.clearTimeout(switchTimer);
    }

    const stepDelay = isDeleting ? 32 : 58;
    const typeTimer = window.setTimeout(() => {
      if (isDeleting) {
        setTypedText(currentPhrase.slice(0, Math.max(0, typedText.length - 1)));
      } else {
        setTypedText(currentPhrase.slice(0, typedText.length + 1));
      }
    }, stepDelay);

    return () => window.clearTimeout(typeTimer);
  }, [typedText, isDeleting, phraseIndex]);

  useEffect(() => {
    if (!resumeOpen) {
      return;
    }

    let cancelled = false;
    fetch("/resume.pdf", { method: "HEAD" })
      .then((res) => {
        if (!cancelled) {
          setHasPdfResume(res.ok);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasPdfResume(false);
        }
      });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setResumeOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [resumeOpen]);

  const scrollToContact = () => {
    const target = document.getElementById("contact");
    if (target !== null) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleDownloadResume = () => {
    if (hasPdfResume) {
      const link = document.createElement("a");
      link.href = "/resume.pdf";
      link.download = "rabina-resume.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const content = buildResumePlainText();
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rabina-resume.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <SpotlightCard><motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="glass h-full flex flex-col justify-between p-7 sm:p-9 rounded-3xl gap-7"
      >
        <div className="space-y-6">
          {/* Top Row: Status pills + Circular developer avatar */}
          <div className="flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex flex-col items-start gap-2.5">
              <span className="glass-tight inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] text-[#34d399]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#34d399] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#34d399]" />
                </span>
                {profile.status}
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <span className="glass-tight inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] text-zinc-300">
                  <MapPin className="h-3 w-3 text-[#34d399]" />
                  {profile.location}
                </span>

                <span className="glass-tight inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] text-zinc-300">
                  <GraduationCap className="h-3 w-3 text-cyan-400" />
                  B.Tech CSE · JNTUA
                </span>
              </div>
            </div>

            {/* Circular developer avatar frame */}
            <div className="relative shrink-0 self-center sm:self-auto">
              <div className="p-[2.5px] rounded-full bg-gradient-to-tr from-[#34d399] via-cyan-400 to-fuchsia-500 shadow-[0_0_30px_rgba(52,211,153,0.3)]">
                <div className="relative h-36 w-36 sm:h-52 sm:w-52 rounded-full bg-[#09090b] flex items-center justify-center overflow-hidden border border-zinc-900">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/profile.jpeg`}
                    alt="Rabina Dahal"
                    fill
                    sizes="(max-width: 640px) 144px, 208px"
                    className="object-contain object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(52,211,153,0.18),transparent_65%)]" />
                </div>
              </div>

              <span
                title="Online & building"
                className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#121215] ring-2 ring-[#121215]"
              >
                <span className="absolute inline-flex h-3.5 w-3.5 animate-ping rounded-full bg-[#34d399] opacity-75" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-[#34d399]" />
              </span>
            </div>
          </div>

          {/* Headline & Bio */}
          <div className="space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-zinc-50 leading-[1.1]">
              building reliable
              <span className="block mt-1 min-h-[1.2em]">
                <span className="bg-gradient-to-r from-[#34d399] via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  {typedText}
                </span>
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-[0.9em] w-[3px] translate-y-1 bg-[#34d399] animate-pulse"
                />
              </span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-zinc-400">
              {profile.bio}
            </p>
          </div>

          {/* CTA Row */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-[#34d399] px-5 py-2.5 text-sm font-semibold text-[#09090b] shadow-[0_0_24px_rgba(52,211,153,0.35)] transition-all hover:bg-emerald-300 hover:shadow-[0_0_32px_rgba(52,211,153,0.55)] active:scale-[0.98]"
            >
              view resume <span aria-hidden="true">→</span>
            </button>

            <button
              type="button"
              onClick={scrollToContact}
              className="glass-tight cursor-pointer inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-zinc-200 transition-all hover:border-zinc-600 hover:text-white active:scale-[0.98]"
            >
              say hi
            </button>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-zinc-400 hover:text-[#34d399] transition-colors sm:ml-2"
            >
              <Mail className="h-3.5 w-3.5 text-[#34d399]" />
              <span>{profile.email}</span>
            </a>
          </div>
        </div>

        {/* Bottom Row: 3-column Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="glass-tight rounded-2xl p-4 flex sm:flex-col items-center sm:items-start justify-between sm:justify-center gap-1 transition-colors hover:border-[#34d399]/40"
            >
              <span className="font-mono text-2xl font-bold text-[#34d399] tracking-tight">
                {stat.value}
              </span>
              <span className="font-mono text-[11px] text-zinc-400">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </motion.section></SpotlightCard>

      {/* Resume Preview Modal */}
      <AnimatePresence>
        {resumeOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setResumeOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="resume-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="glass w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden"
            >
              <div className="glass-tight flex items-center justify-between border-b border-[#27272a] px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 text-[#34d399]" />
                  <h2
                    id="resume-modal-title"
                    className="font-mono text-xs font-semibold tracking-wider text-zinc-200"
                  >
                    /resume.pdf
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="glass-tight cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-zinc-300 hover:border-zinc-600 hover:text-white transition-colors"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    print
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-[#34d399] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#09090b] hover:bg-emerald-300 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    download
                  </button>
                  <button
                    type="button"
                    onClick={() => setResumeOpen(false)}
                    aria-label="Close resume preview"
                    className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {hasPdfResume ? (
                <iframe
                  src="/resume.pdf"
                  title="Rabina Resume PDF"
                  className="h-[68vh] w-full bg-zinc-950"
                />
              ) : (
                <div className="overflow-y-auto p-6 space-y-5 text-sm text-zinc-300">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#27272a] pb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white">
                        {profile.name}{" "}
                        <span className="font-mono text-xs font-normal text-[#34d399]">
                          {profile.handle.startsWith("@")
                            ? profile.handle
                            : `@${profile.handle}`}
                        </span>
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {profile.roleTitle}
                      </p>
                    </div>
                    <div className="font-mono text-[11px] text-zinc-400 sm:text-right space-y-0.5">
                      <div>{profile.location}</div>
                      <div>{profile.email}</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#34d399] mb-1.5 flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" /> Summary
                    </h4>
                    <p className="text-xs leading-relaxed text-zinc-300">
                      {profile.bio}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#34d399] mb-1.5">
                      Education
                    </h4>
                    <div className="glass-tight rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <div>
                        <div className="font-medium text-zinc-100">
                          {profile.degree}
                        </div>
                        <div className="text-[11px] text-zinc-400">
                          {profile.university}
                        </div>
                      </div>
                      <span className="font-mono text-zinc-400 shrink-0">
                        {profile.graduationPeriod}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#34d399] mb-2">
                      Core Stack
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="glass-tight rounded-xl p-3">
                        <div className="font-mono text-[10px] text-zinc-500 mb-1">
                          LANGUAGES
                        </div>
                        <div className="text-zinc-200">
                          {skills.enginesAndLanguages.join(", ")}
                        </div>
                      </div>
                      <div className="glass-tight rounded-xl p-3">
                        <div className="font-mono text-[10px] text-zinc-500 mb-1">
                          FRAMEWORKS
                        </div>
                        <div className="text-zinc-200">
                          {skills.frameworksAndUI.join(", ")}
                        </div>
                      </div>
                      <div className="glass-tight rounded-xl p-3">
                        <div className="font-mono text-[10px] text-zinc-500 mb-1">
                          AI &amp; SYSTEMS
                        </div>
                        <div className="text-zinc-200">
                          {skills.aiCloudAndSystems.join(", ")}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-mono text-[11px] uppercase tracking-wider text-[#34d399] mb-2">
                      Key Systems &amp; AI Builds
                    </h4>
                    <div className="space-y-2.5">
                      {projects.map((project) => (
                        <div
                          key={project.title}
                          className="glass-tight rounded-xl p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-zinc-100 text-xs">
                              {project.title}
                            </span>
                            <span className="font-mono text-[10px] uppercase text-[#34d399]">
                              {project.category}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400">
                            {project.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="glass-tight border-t border-[#27272a] px-5 py-3 flex items-center justify-between text-xs text-zinc-500 font-mono">
                <span>Press Esc to close</span>
                <button
                  type="button"
                  onClick={() => {
                    setResumeOpen(false);
                    scrollToContact();
                  }}
                  className="cursor-pointer inline-flex items-center gap-1 text-[#34d399] hover:underline"
                >
                  get in touch <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
