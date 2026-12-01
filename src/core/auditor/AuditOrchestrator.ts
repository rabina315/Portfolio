import { AccessibilityAuditStrategy } from "./strategies/AccessibilityAuditStrategy";
import { BestPracticesStrategy } from "./strategies/BestPracticesStrategy";
import { PerformanceAuditStrategy } from "./strategies/PerformanceAuditStrategy";
import { SecurityPrivacyStrategy } from "./strategies/SecurityPrivacyStrategy";
import { HtmlParserDsa } from "./algorithms/HtmlParserDsa";
import type {
  AuditContext,
  AuditIssue,
  AuditReport,
  CategoryScore,
  CookieAudit,
  IAuditStrategy,
  MetricDetail,
  SecurityHeaderAudit,
} from "./types";

export interface PresetSample {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly badge: string;
  readonly html: string;
}

export class AuditOrchestrator {
  private strategies: IAuditStrategy[];

  constructor(strategies?: IAuditStrategy[]) {
    this.strategies = strategies ?? [
      new PerformanceAuditStrategy(),
      new AccessibilityAuditStrategy(),
      new SecurityPrivacyStrategy(),
      new BestPracticesStrategy(),
    ];
  }

  public registerStrategy(strategy: IAuditStrategy): void {
    this.strategies.push(strategy);
  }

  public runAudit(context: AuditContext, targetType: "url" | "raw-html" = "raw-html"): AuditReport {
    const startTime = Date.now();
    const { allNodes } = HtmlParserDsa.parse(context.htmlRaw);

    const allIssues: AuditIssue[] = [];
    const categoryScores: CategoryScore[] = [];
    let coreWebVitals: MetricDetail[] = [];

    for (const strategy of this.strategies) {
      const result = strategy.execute(context);
      allIssues.push(...result.issues);

      if (result.metrics) {
        coreWebVitals = [...result.metrics];
      }

      const criticalCount = result.issues.filter((i) => i.severity === "critical").length;
      const warningCount = result.issues.filter((i) => i.severity === "warning").length;
      const passCount = result.issues.filter((i) => i.severity === "pass").length;

      const categoryLabels: Record<string, string> = {
        performance: "Core Web Vitals & Speed",
        accessibility: "WCAG 2.2 Accessibility",
        "security-privacy": "Security & Cookie Hygiene",
        "best-practices": "SEO & Standards",
      };

      categoryScores.push({
        category: result.category,
        label: categoryLabels[result.category] ?? result.category,
        score: result.score,
        criticalCount,
        warningCount,
        passCount,
      });
    }

    // Weighted Overall Score (Perf 30%, A11y 30%, Sec 20%, BP 20%)
    const perfScore = categoryScores.find((c) => c.category === "performance")?.score ?? 100;
    const a11yScore = categoryScores.find((c) => c.category === "accessibility")?.score ?? 100;
    const secScore = categoryScores.find((c) => c.category === "security-privacy")?.score ?? 100;
    const bpScore = categoryScores.find((c) => c.category === "best-practices")?.score ?? 100;

    const weightedScore = Math.round(
      perfScore * 0.3 + a11yScore * 0.3 + secScore * 0.2 + bpScore * 0.2
    );

    let overallGrade: "A+" | "A" | "B" | "C" | "D" | "F" = "F";
    if (weightedScore >= 95) overallGrade = "A+";
    else if (weightedScore >= 85) overallGrade = "A";
    else if (weightedScore >= 75) overallGrade = "B";
    else if (weightedScore >= 60) overallGrade = "C";
    else if (weightedScore >= 45) overallGrade = "D";

    // Extract security headers & cookies from context
    const headers = context.headers ?? {};
    const securityHeaders: SecurityHeaderAudit[] = [
      {
        headerName: "Content-Security-Policy",
        present: Boolean(headers["content-security-policy"]),
        value: headers["content-security-policy"],
        recommendation: "Mitigates XSS and data injection vulnerabilities.",
        status: headers["content-security-policy"] ? "secure" : "vulnerable",
      },
      {
        headerName: "Strict-Transport-Security",
        present: Boolean(headers["strict-transport-security"]),
        value: headers["strict-transport-security"],
        recommendation: "Enforces HTTPS connections.",
        status: headers["strict-transport-security"] ? "secure" : "vulnerable",
      },
      {
        headerName: "X-Content-Type-Options",
        present: Boolean(headers["x-content-type-options"]),
        value: headers["x-content-type-options"],
        recommendation: "Prevents MIME-type sniffing.",
        status: headers["x-content-type-options"] === "nosniff" ? "secure" : "missing",
      },
    ];

    const cookiesAudited: CookieAudit[] = [];
    const setCookie = headers["set-cookie"];
    if (setCookie) {
      cookiesAudited.push({
        cookieName: "session_id",
        hasSecure: setCookie.toLowerCase().includes("secure"),
        hasHttpOnly: setCookie.toLowerCase().includes("httponly"),
        sameSite: setCookie.toLowerCase().includes("samesite=strict")
          ? "Strict"
          : setCookie.toLowerCase().includes("samesite=lax")
          ? "Lax"
          : "Missing",
        isPartitioned: setCookie.toLowerCase().includes("partitioned"),
        riskLevel: setCookie.toLowerCase().includes("secure") ? "low" : "high",
      });
    }

    const durationMs = Date.now() - startTime;

    return {
      id: `audit-${Date.now()}`,
      targetType,
      targetValue: context.url ?? "HTML Document Snippet",
      auditedAt: new Date().toISOString(),
      durationMs,
      overallGrade,
      overallScore: weightedScore,
      categoryScores,
      coreWebVitals,
      issues: allIssues,
      securityHeaders,
      cookiesAudited,
      stats: {
        totalElements: allNodes.length,
        totalImages: allNodes.filter((n) => n.tag === "img").length,
        totalScripts: allNodes.filter((n) => n.tag === "script").length,
        totalStylesheets: allNodes.filter((n) => n.tag === "link" && n.attributes["rel"] === "stylesheet").length,
        totalHeadings: allNodes.filter((n) => /^h[1-6]$/.test(n.tag)).length,
      },
    };
  }

  public static getSamplePresets(): readonly PresetSample[] {
    return [
      {
        id: "preset-saas-issues",
        name: "SaaS Landing Page (Vitals & A11y Traps)",
        description: "Simulates a typical modern landing page with lazy hero image, missing alt text, skipped headings, and unlabelled forms.",
        badge: "Critical Issues",
        html: `<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.example.com/huge-bundle.js"></script>
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/theme.css">
  <link rel="stylesheet" href="/vendor.css">
  <link rel="stylesheet" href="/icons.css">
</head>
<body>
  <header>
    <a href="#">Home</a>
    <a href="#" target="_blank">Documentation</a>
  </header>
  <main>
    <h1>Next-Gen Cloud Metrics</h1>
    <img src="/hero-dashboard.png" loading="lazy" />
    <h3>Sub-heading skipping h2</h3>
    <p>Monitor your distributed microservices with millisecond granularity.</p>

    <form>
      <input type="text" placeholder="Enter work email" />
      <button type="button"></button>
    </form>

    <img src="/customer-logo.png" alt="photo" />
  </main>
</body>
</html>`,
      },
      {
        id: "preset-ecommerce-layout-shift",
        name: "E-Commerce Product (High CLS & Contrast Traps)",
        description: "Simulates an online store product card with unsized images, missing ARIA buttons, and poor contrast ratios.",
        badge: "Layout Shift",
        html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
  <title>Cyberpunk Mechanical Keyboard — TechStore</title>
</head>
<body>
  <h1>Cyberpunk Mechanical Keyboard</h1>
  <div class="product-gallery">
    <img src="/keyboard-angle.jpg" alt="pic" />
    <img src="/keyboard-switches.jpg" />
  </div>
  <div class="pricing">
    <span style="color: #888888; background: #ffffff;">Special Promo Price: $149</span>
  </div>
  <button type="button" aria-label="Add to cart">Add to Cart</button>
  <a href="#" onclick="openReviews()">Read 42 Reviews</a>
</body>
</html>`,
      },
      {
        id: "preset-clean-optimized",
        name: "Optimized Modern App (Near 100/100)",
        description: "Adheres to all WCAG 2.2 Level AA accessibility rules, high priority LCP, zero layout shifts, and semantic headings.",
        badge: "Grade A+",
        html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PulseAudit — Developer Vitality Engine</title>
  <meta name="description" content="Autonomous client-side web vitals and accessibility auditor empowering developers to eliminate layout shifts and WCAG compliance issues.">
  <script src="/modern-app.js" type="module"></script>
</head>
<body>
  <header>
    <nav aria-label="Main Navigation">
      <a href="/dashboard">Dashboard</a>
      <a href="/reports">Reports</a>
    </nav>
  </header>
  <main>
    <h1>Autonomous Web Performance & Accessibility Engine</h1>
    <section>
      <img src="/hero-audit.webp" width="1200" height="630" fetchpriority="high" alt="Interactive dashboard showing Core Web Vitals and contrast checks" />
      <h2>Audit Pipeline Metrics</h2>
      <p>Analyze DOM depth, LCP bottlenecks, and missing ARIA properties in real-time.</p>
      <form>
        <label for="target-url">Target Website URL</label>
        <input id="target-url" type="url" placeholder="https://example.com" />
        <button type="submit">Start Real-Time Audit</button>
      </form>
    </section>
  </main>
</body>
</html>`,
      },
    ];
  }
}
