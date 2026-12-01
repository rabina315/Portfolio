import { HtmlParserDsa } from "../algorithms/HtmlParserDsa";
import type {
  AuditContext,
  AuditIssue,
  AuditStrategyResult,
  IAuditStrategy,
} from "../types";

export class BestPracticesStrategy implements IAuditStrategy {
  readonly category = "best-practices" as const;
  readonly name = "SEO & Modern Web Standards Engine";

  execute(context: AuditContext): AuditStrategyResult {
    const { allNodes } = HtmlParserDsa.parse(context.htmlRaw);
    const issues: AuditIssue[] = [];

    // 1. Character set declaration
    const metaNodes = allNodes.filter((n) => n.tag === "meta");
    const hasCharset = metaNodes.some(
      (m) =>
        m.attributes["charset"] ||
        m.attributes["http-equiv"]?.toLowerCase() === "content-type"
    );

    if (!hasCharset && allNodes.length > 5) {
      issues.push({
        id: "bp-missing-charset",
        category: "best-practices",
        severity: "critical",
        title: "Missing character encoding declaration",
        description:
          "HTML documents must specify <meta charset='utf-8'> early in the <head> to prevent garbled text and UTF-7 encoding vulnerabilities.",
        impact: "Characters may render as garbled glyphs or trigger security vulnerabilities.",
        suggestedFix: "Add <meta charset='utf-8'> as the first child of <head>.",
        devtoolsReference: "Chrome DevTools > Lighthouse > Best Practices > Missing Charset",
        codeSnippetExample: '<meta charset="utf-8">',
      });
    }

    // 2. Title tag
    const titleNodes = allNodes.filter((n) => n.tag === "title");
    if (titleNodes.length === 0 && allNodes.length > 5) {
      issues.push({
        id: "bp-missing-title",
        category: "best-practices",
        severity: "critical",
        title: "Document is missing a <title> element",
        description:
          "A descriptive <title> is required for search engines, browser tab titles, and bookmark labels.",
        impact: "Severely penalizes search engine indexation and confuses tab navigation.",
        suggestedFix: "Add an informative <title> tag inside <head>.",
        devtoolsReference: "Chrome DevTools > Lighthouse > SEO > Document has a <title> element",
        codeSnippetExample: "<title>Web Vitality & Accessibility Engine — DevTools Audit</title>",
      });
    }

    // 3. Meta description
    const descMeta = metaNodes.find((m) => m.attributes["name"] === "description");
    if (!descMeta && allNodes.length > 5) {
      issues.push({
        id: "bp-missing-meta-description",
        category: "best-practices",
        severity: "warning",
        title: "Missing <meta name='description'> tag",
        description:
          "Search engines display this snippet in search results to explain the page topic to potential visitors.",
        impact: "Lower organic search click-through rate (CTR).",
        suggestedFix:
          'Add <meta name="description" content="Concise summary (120-160 characters)...">',
        devtoolsReference: "Google Search Central: Meta Descriptions",
        codeSnippetExample: '<meta name="description" content="Diagnose Core Web Vitals, WCAG accessibility, and cookie hygiene with real-time actionable fixes." />',
      });
    }

    // 4. Target="_blank" without rel="noopener"
    const targetBlankAnchors = allNodes.filter(
      (n) => n.tag === "a" && n.attributes["target"] === "_blank"
    );
    const unsafeBlankAnchors = targetBlankAnchors.filter((a) => {
      const rel = (a.attributes["rel"] ?? "").toLowerCase();
      return !rel.includes("noopener") && !rel.includes("noreferrer");
    });

    if (unsafeBlankAnchors.length > 0) {
      issues.push({
        id: "bp-target-blank-noreferrer",
        category: "best-practices",
        severity: "warning",
        title: `External links open in new tab without rel='noopener' (${unsafeBlankAnchors.length} found)`,
        description:
          "Opening links with target='_blank' without 'noopener' can expose window.opener references and trigger tab-nabbing vulnerabilities.",
        affectedElementSnippet: unsafeBlankAnchors[0]?.raw,
        impact: "New tab may run on the same thread as your page, causing jank, or redirect the opener window.",
        suggestedFix: "Add rel='noopener noreferrer' to all target='_blank' links.",
        devtoolsReference: "Chrome DevTools > Lighthouse > Links to cross-origin destinations are unsafe",
        codeSnippetExample: '<a href="https://example.com" target="_blank" rel="noopener noreferrer">External Site</a>',
      });
    }

    const criticalDeduction = issues.filter((i) => i.severity === "critical").length * 20;
    const warningDeduction = issues.filter((i) => i.severity === "warning").length * 8;
    const score = Math.max(0, Math.min(100, 100 - criticalDeduction - warningDeduction));

    return {
      category: "best-practices",
      score,
      issues,
    };
  }
}
