import { HtmlParserDsa } from "../algorithms/HtmlParserDsa";
import type {
  AuditContext,
  AuditIssue,
  AuditStrategyResult,
  IAuditStrategy,
  MetricDetail,
} from "../types";

export class PerformanceAuditStrategy implements IAuditStrategy {
  readonly category = "performance" as const;
  readonly name = "Core Web Vitals & Runtime Performance Engine";

  execute(context: AuditContext): AuditStrategyResult {
    const { allNodes } = HtmlParserDsa.parse(context.htmlRaw);
    const issues: AuditIssue[] = [];

    // 1. CLS Check: Images missing width & height
    const imgNodes = allNodes.filter((n) => n.tag === "img");
    const imgsWithoutDimensions = imgNodes.filter(
      (img) => !img.attributes["width"] || !img.attributes["height"]
    );

    if (imgsWithoutDimensions.length > 0) {
      issues.push({
        id: "perf-cls-missing-dimensions",
        category: "performance",
        severity: "critical",
        title: `Images missing explicit width and height (${imgsWithoutDimensions.length} found)`,
        description:
          "Images rendered without width and height attributes cause severe Cumulative Layout Shift (CLS) as content reflows once the image file downloads.",
        affectedElementSnippet: imgsWithoutDimensions[0]?.raw,
        impact: "Causes sudden layout jumps, pushing content down while users are reading or clicking.",
        suggestedFix:
          'Add explicit width and height attributes or CSS aspect-ratio: <img width="800" height="450" ... /> or style="aspect-ratio: 16/9".',
        devtoolsReference: "Chrome DevTools > Performance Panel > Layout Shifts Track > CLS",
        codeSnippetExample: '<img src="/hero.webp" width="1200" height="630" alt="Hero banner" />',
      });
    }

    // 2. LCP Check: Hero image missing fetchpriority="high"
    const firstImg = imgNodes[0];
    if (firstImg) {
      const fetchPriority = firstImg.attributes["fetchpriority"];
      const loading = firstImg.attributes["loading"];

      if (loading === "lazy") {
        issues.push({
          id: "perf-lcp-lazy-hero",
          category: "performance",
          severity: "critical",
          title: "First image (candidate LCP) is explicitly lazy-loaded",
          description:
            "Applying loading='lazy' to the Largest Contentful Paint (LCP) element delays its discovery until after the layout phase.",
          affectedElementSnippet: firstImg.raw,
          impact: "Can increase LCP time by 500ms - 2000ms, directly hurting Core Web Vitals thresholds.",
          suggestedFix:
            'Remove loading="lazy" from the hero image and add fetchpriority="high" and loading="eager".',
          devtoolsReference: "Chrome DevTools > Network Panel > Priority (High vs Low) & LCP Timing",
          codeSnippetExample: '<img src="/hero.webp" fetchpriority="high" loading="eager" alt="Hero" />',
        });
      } else if (fetchPriority !== "high") {
        issues.push({
          id: "perf-lcp-missing-priority",
          category: "performance",
          severity: "warning",
          title: "Above-the-fold hero image lacks fetchpriority='high'",
          description:
            "Browsers queue images with low network priority by default. Explicitly setting fetchpriority='high' signals Chrome's preload scanner to fetch the image immediately.",
          affectedElementSnippet: firstImg.raw,
          impact: "Delays network request initiation for the primary visual element.",
          suggestedFix: 'Add fetchpriority="high" to the primary hero image.',
          devtoolsReference: "Chrome DevTools > Lighthouse > Largest Contentful Paint element",
          codeSnippetExample: '<img src="/banner.webp" fetchpriority="high" alt="Platform dashboard" />',
        });
      }
    }

    // 3. Render-blocking scripts in <head>
    const scriptNodes = allNodes.filter((n) => n.tag === "script");
    const headScripts = scriptNodes.filter((s) => {
      const src = s.attributes["src"];
      const hasDefer = "defer" in s.attributes;
      const hasAsync = "async" in s.attributes;
      const isModule = s.attributes["type"] === "module";
      return Boolean(src) && !hasDefer && !hasAsync && !isModule;
    });

    if (headScripts.length > 0) {
      issues.push({
        id: "perf-render-blocking-scripts",
        category: "performance",
        severity: "critical",
        title: `Render-blocking JavaScript detected (${headScripts.length} script tags)`,
        description:
          "Synchronous external scripts pause the HTML parser and delay DOM construction until the file is fetched and executed.",
        affectedElementSnippet: headScripts[0]?.raw,
        impact: "Blocks First Contentful Paint (FCP) and leads to blank screen delays on slower connections.",
        suggestedFix:
          "Add 'defer' or 'async' to external script tags, or migrate to type='module'.",
        devtoolsReference: "Chrome DevTools > Performance > Main Thread flame chart > Parse HTML pause",
        codeSnippetExample: '<script src="/bundle.js" defer></script>',
      });
    }

    // 4. Heavy stylesheets without preloading or media queries
    const linkNodes = allNodes.filter((n) => n.tag === "link");
    const stylesheets = linkNodes.filter((l) => l.attributes["rel"] === "stylesheet");

    if (stylesheets.length > 3) {
      issues.push({
        id: "perf-excessive-stylesheets",
        category: "performance",
        severity: "warning",
        title: `High number of external stylesheets (${stylesheets.length} found)`,
        description:
          "Each external stylesheet blocks rendering while being resolved and downloaded across the network.",
        impact: "Cascading network round-trips delay First Meaningful Paint.",
        suggestedFix:
          "Bundle critical styles inline and defer non-critical CSS or use modern utility CSS like Tailwind.",
        devtoolsReference: "Chrome DevTools > Coverage Tab (CSS unused bytes)",
      });
    }

    // 5. Total DOM Element count
    const totalElements = allNodes.length;
    if (totalElements > 1200) {
      issues.push({
        id: "perf-excessive-dom-size",
        category: "performance",
        severity: "critical",
        title: `Excessive DOM size (${totalElements} elements)`,
        description:
          "A massive DOM tree requires substantial memory, slows down CSS recalculations, and increases layout costs during user interaction (INP).",
        impact: "Degrades Interaction to Next Paint (INP) and causes frame drops during scrolling.",
        suggestedFix:
          "Implement virtualization/windowing for large lists and remove unnecessary container wrappers.",
        devtoolsReference: "Chrome DevTools > Memory Tab & Lighthouse DOM Size Audit",
      });
    } else if (totalElements > 800) {
      issues.push({
        id: "perf-moderate-dom-size",
        category: "performance",
        severity: "warning",
        title: `Moderate DOM size (${totalElements} elements)`,
        description: "DOM size is approaching recommended limits (< 800 nodes is ideal for mobile performance).",
        impact: "May induce slight latency on lower-end mobile devices.",
        suggestedFix: "Prune deeply nested <div> elements and lazy-load offscreen components.",
        devtoolsReference: "Lighthouse Performance > Avoid an excessive DOM size",
      });
    }

    // Calculate score & metrics
    const criticalDeduction = issues.filter((i) => i.severity === "critical").length * 20;
    const warningDeduction = issues.filter((i) => i.severity === "warning").length * 8;
    const score = Math.max(0, Math.min(100, 100 - criticalDeduction - warningDeduction));

    // Compute estimated Core Web Vitals
    const estimatedLcpSec = (1.1 + (issues.some((i) => i.id.startsWith("perf-lcp")) ? 1.5 : 0) + (headScripts.length * 0.4)).toFixed(1);
    const estimatedCls = (issues.some((i) => i.id === "perf-cls-missing-dimensions") ? 0.22 : 0.02).toFixed(2);
    const estimatedInpMs = (45 + (totalElements > 1000 ? 95 : 15) + (headScripts.length * 30)).toFixed(0);

    const metrics: MetricDetail[] = [
      {
        name: "LCP (Largest Contentful Paint)",
        value: `${estimatedLcpSec}s`,
        status: parseFloat(estimatedLcpSec) <= 2.5 ? "good" : parseFloat(estimatedLcpSec) <= 4.0 ? "needs-improvement" : "poor",
        threshold: "Good: ≤ 2.5s",
        description: "Measures perceived load speed by timing when main content has likely loaded.",
      },
      {
        name: "CLS (Cumulative Layout Shift)",
        value: estimatedCls,
        status: parseFloat(estimatedCls) <= 0.1 ? "good" : parseFloat(estimatedCls) <= 0.25 ? "needs-improvement" : "poor",
        threshold: "Good: ≤ 0.10",
        description: "Measures visual stability by tracking unexpected page layout jumps.",
      },
      {
        name: "INP (Interaction to Next Paint)",
        value: `${estimatedInpMs}ms`,
        status: parseInt(estimatedInpMs, 10) <= 200 ? "good" : parseInt(estimatedInpMs, 10) <= 500 ? "needs-improvement" : "poor",
        threshold: "Good: ≤ 200ms",
        description: "Measures responsiveness by tracking latency on user clicks, taps, and keypresses.",
      },
    ];

    return {
      category: "performance",
      score,
      issues,
      metrics,
    };
  }
}
