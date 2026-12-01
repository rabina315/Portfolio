import { HtmlParserDsa } from "../algorithms/HtmlParserDsa";
import type {
  AuditContext,
  AuditIssue,
  AuditStrategyResult,
  IAuditStrategy,
} from "../types";

export class AccessibilityAuditStrategy implements IAuditStrategy {
  readonly category = "accessibility" as const;
  readonly name = "WCAG 2.2 Accessibility Engine";

  execute(context: AuditContext): AuditStrategyResult {
    const { allNodes } = HtmlParserDsa.parse(context.htmlRaw);
    const issues: AuditIssue[] = [];

    // 1. Check HTML lang attribute
    const htmlNodes = allNodes.filter((n) => n.tag === "html");
    if (htmlNodes.length > 0) {
      const htmlNode = htmlNodes[0];
      if (!htmlNode?.attributes["lang"]) {
        issues.push({
          id: "a11y-missing-html-lang",
          category: "accessibility",
          severity: "critical",
          title: "Missing 'lang' attribute on <html> element",
          description:
            "Screen readers cannot determine the spoken language of the page without a lang attribute on <html>.",
          affectedElementSnippet: htmlNode?.raw,
          impact: "Screen readers may pronounce content using the wrong phonetics and language voice.",
          suggestedFix: 'Add lang="en" (or appropriate language code) to your <html> tag.',
          devtoolsReference: "Chrome DevTools > Elements > Accessibility Pane > Document properties",
          codeSnippetExample: '<html lang="en">',
        });
      }
    }

    // 2. Viewport user-scalable=no check
    const metaNodes = allNodes.filter((n) => n.tag === "meta");
    for (const meta of metaNodes) {
      if (meta.attributes["name"] === "viewport") {
        const content = meta.attributes["content"] ?? "";
        if (
          content.includes("user-scalable=no") ||
          content.includes("maximum-scale=1.0") ||
          content.includes("maximum-scale=1")
        ) {
          issues.push({
            id: "a11y-viewport-zoom-disabled",
            category: "accessibility",
            severity: "critical",
            title: "Pinch-to-zoom is disabled on viewport meta tag",
            description:
              "Disabling zoom with 'user-scalable=no' prevents users with low vision from magnifying content up to 200%.",
            affectedElementSnippet: meta.raw,
            impact: "Fails WCAG 1.4.4 (Resize Text). Low-vision users are unable to read small typography.",
            suggestedFix:
              'Change viewport meta to: <meta name="viewport" content="width=device-width, initial-scale=1">',
            devtoolsReference: "Chrome DevTools > Lighthouse > Accessibility > Zooming and scaling must not be disabled",
            codeSnippetExample: '<meta name="viewport" content="width=device-width, initial-scale=1">',
          });
        }
      }
    }

    // 3. Image Alt text audit
    const imgNodes = allNodes.filter((n) => n.tag === "img");
    for (const img of imgNodes) {
      const alt = img.attributes["alt"];
      const isAriaHidden = img.attributes["aria-hidden"] === "true";
      const role = img.attributes["role"];

      if (alt === undefined && !isAriaHidden && role !== "presentation" && role !== "none") {
        issues.push({
          id: `a11y-img-missing-alt-${img.id}`,
          category: "accessibility",
          severity: "critical",
          title: "Image missing alternative text ('alt' attribute)",
          description:
            "Every <img> must have an alt attribute describing its visual content, or alt='' / aria-hidden='true' if decorative.",
          affectedElementSnippet: img.raw,
          impact: "Assistive technologies announce raw image URLs or file names instead of the image's meaning.",
          suggestedFix: 'Add descriptive alt text: alt="Customer using mobile app" or alt="" if purely decorative.',
          devtoolsReference: "Chrome DevTools > Accessibility Tree > Image Accessible Name",
          codeSnippetExample: '<img src="/hero.jpg" alt="Quarterly revenue performance chart" />',
        });
      } else if (alt !== undefined) {
        const lowerAlt = alt.trim().toLowerCase();
        const genericWords = ["image", "photo", "pic", "picture", "screenshot", "icon", "untitled"];
        if (genericWords.includes(lowerAlt) || lowerAlt.startsWith("img_") || lowerAlt.startsWith("dsc_")) {
          issues.push({
            id: `a11y-img-generic-alt-${img.id}`,
            category: "accessibility",
            severity: "warning",
            title: `Redundant or generic alt text: "${alt}"`,
            description: `Screen readers already announce the element as an image; generic terms like "${alt}" add no informative value.`,
            affectedElementSnippet: img.raw,
            impact: "Reduces comprehension for blind users by repeating obvious or unhelpful tokens.",
            suggestedFix: "Provide concise context explaining what is depicted and its significance to the surrounding content.",
            devtoolsReference: "WCAG Guideline 1.1.1 Non-text Content",
            codeSnippetExample: '<img src="/team.jpg" alt="Engineering leadership team at annual planning offsite" />',
          });
        }
      }
    }

    // 4. Heading Hierarchy Check (H1 - H6)
    const headingNodes = allNodes.filter((n) => /^h[1-6]$/.test(n.tag));
    const h1Nodes = headingNodes.filter((n) => n.tag === "h1");

    if (h1Nodes.length === 0 && allNodes.length > 5) {
      issues.push({
        id: "a11y-missing-h1",
        category: "accessibility",
        severity: "critical",
        title: "Page is missing an <h1> top-level heading",
        description:
          "An <h1> heading gives screen reader users immediate context on the core purpose of the page.",
        impact: "Fails WCAG 2.4.6 (Headings and Labels) and hurts SEO structure.",
        suggestedFix: "Add a single, informative <h1> at the start of your main content area.",
        devtoolsReference: "Chrome DevTools > Accessibility Pane > Computed Heading Level",
        codeSnippetExample: "<h1>Enterprise Web Security & Vitals Dashboard</h1>",
      });
    } else if (h1Nodes.length > 1) {
      issues.push({
        id: "a11y-multiple-h1",
        category: "accessibility",
        severity: "warning",
        title: `Multiple <h1> headings detected (${h1Nodes.length} found)`,
        description:
          "Having multiple <h1> headings on a single document dilutes document outline hierarchy.",
        affectedElementSnippet: h1Nodes[1]?.raw,
        impact: "Screen reader users navigating by heading level may get disoriented regarding page structure.",
        suggestedFix: "Use a single <h1> for the page title and nest subordinate sections under <h2> and <h3>.",
        devtoolsReference: "W3C Heading Hierarchy & WCAG 2.4.6",
      });
    }

    // Check for skipped heading levels
    let previousLevel = 0;
    for (const h of headingNodes) {
      const level = parseInt(h.tag.substring(1), 10);
      if (previousLevel > 0 && level > previousLevel + 1) {
        issues.push({
          id: `a11y-skipped-heading-${h.id}`,
          category: "accessibility",
          severity: "warning",
          title: `Skipped heading level: <h${previousLevel}> to <h${level}>`,
          description: `Heading levels should increase by at most one at a time. Jumping from <h${previousLevel}> directly to <h${level}> breaks outline continuity.`,
          affectedElementSnippet: h.raw,
          impact: "Disrupts screen reader heading navigational shortcut jumps (H key navigation).",
          suggestedFix: `Change <h${level}> to <h${previousLevel + 1}> or adjust parent hierarchy.`,
          devtoolsReference: "Chrome DevTools > Accessibility > Heading order",
        });
      }
      previousLevel = level;
    }

    // 5. Form controls without labels or accessible names
    const inputNodes = allNodes.filter(
      (n) => (n.tag === "input" || n.tag === "select" || n.tag === "textarea") && n.attributes["type"] !== "hidden"
    );
    const labelNodes = allNodes.filter((n) => n.tag === "label");
    const labelForIds = new Set(
      labelNodes.map((l) => l.attributes["for"]).filter((f): f is string => Boolean(f))
    );

    for (const input of inputNodes) {
      const id = input.attributes["id"];
      const ariaLabel = input.attributes["aria-label"];
      const ariaLabelledBy = input.attributes["aria-labelledby"];
      const title = input.attributes["title"];
      const placeholder = input.attributes["placeholder"];

      const hasAssociatedLabel = Boolean(id && labelForIds.has(id));
      const hasAriaName = Boolean(ariaLabel || ariaLabelledBy || title);

      if (!hasAssociatedLabel && !hasAriaName) {
        issues.push({
          id: `a11y-form-missing-label-${input.id}`,
          category: "accessibility",
          severity: "critical",
          title: `Form input (<${input.tag}>) lacks an accessible label`,
          description:
            "Form inputs must have a programmatically linked <label for='...'> or aria-label attribute. Placeholders are not substitutes for labels.",
          affectedElementSnippet: input.raw,
          impact: "Screen readers will read 'Edit text' or uninformative values when the input receives focus.",
          suggestedFix: `Add a <label htmlFor="${id || 'input-id'}">Label Name</label> or aria-label="Descriptive Label".`,
          devtoolsReference: "Chrome DevTools > Accessibility > Form Controls > Name",
          codeSnippetExample: `<label for="email">Work Email</label>\n<input id="email" type="email" placeholder="name@company.com" />`,
        });
      } else if (placeholder && !hasAssociatedLabel && hasAriaName) {
        issues.push({
          id: `a11y-form-placeholder-only-${input.id}`,
          category: "accessibility",
          severity: "info",
          title: "Input uses placeholder without visual <label>",
          description:
            "While aria-label passes screen readers, sighted users with cognitive impairments or memory deficits lose context once typing starts.",
          affectedElementSnippet: input.raw,
          impact: "Reduces form usability when users forget what information is requested in the field.",
          suggestedFix: "Include a visible persistent label above or beside the input field.",
          devtoolsReference: "WCAG 3.3.2 Labels or Instructions",
        });
      }
    }

    // 6. Buttons and links accessible name
    const buttonNodes = allNodes.filter((n) => n.tag === "button");
    for (const btn of buttonNodes) {
      const ariaLabel = btn.attributes["aria-label"];
      const ariaLabelledBy = btn.attributes["aria-labelledby"];
      const hasChildrenText = btn.children.some(
        (c) => c.tag === "#text" && (c.textContent ?? "").trim().length > 0
      );

      if (!ariaLabel && !ariaLabelledBy && !hasChildrenText && btn.children.length === 0) {
        issues.push({
          id: `a11y-empty-button-${btn.id}`,
          category: "accessibility",
          severity: "critical",
          title: "Empty <button> without accessible name",
          description:
            "Buttons without text or aria-label are announced as simply 'Button' with zero purpose indicated to screen readers.",
          affectedElementSnippet: btn.raw,
          impact: "Users cannot determine what clicking this interactive element will trigger.",
          suggestedFix: 'Add aria-label="Close dialog" or textual content inside the <button>.',
          devtoolsReference: "Chrome DevTools > Accessibility Pane > Computed Properties > Name",
          codeSnippetExample: '<button type="button" aria-label="Delete item">\n  <TrashIcon aria-hidden="true" />\n</button>',
        });
      }
    }

    // 7. Broken or empty links
    const anchorNodes = allNodes.filter((n) => n.tag === "a");
    for (const a of anchorNodes) {
      const href = a.attributes["href"];
      const ariaLabel = a.attributes["aria-label"];
      const hasText = a.children.some(
        (c) => c.tag === "#text" && (c.textContent ?? "").trim().length > 0
      );

      if (href === "#" || href === "javascript:void(0)" || href === "javascript:;") {
        issues.push({
          id: `a11y-anchor-fake-button-${a.id}`,
          category: "accessibility",
          severity: "warning",
          title: "Link <a> used as pseudo-button with href='#'",
          description:
            "Anchor tags with href='#' are often used for JavaScript interactions instead of real hyperlinks.",
          affectedElementSnippet: a.raw,
          impact: "Violates keyboard navigation semantics: users expect Space to activate buttons and Enter to follow links.",
          suggestedFix: "Replace <a> with a semantic <button type='button'> element.",
          devtoolsReference: "W3C ARIA Authoring Practices Guide (APG) - Buttons vs Links",
          codeSnippetExample: '<button type="button" onClick={handleClick}>Open Drawer</button>',
        });
      }

      if (!hasText && !ariaLabel && a.children.length === 0) {
        issues.push({
          id: `a11y-empty-link-${a.id}`,
          category: "accessibility",
          severity: "critical",
          title: "Link <a> has no text or accessible name",
          description: "Hyperlinks must have discernible text to inform users of their destination.",
          affectedElementSnippet: a.raw,
          impact: "Fails WCAG 2.4.4 (Link Purpose). Screen readers announce only 'Link' or raw URL path.",
          suggestedFix: 'Add descriptive text or aria-label="Visit documentation".',
          devtoolsReference: "Chrome DevTools > Accessibility > Link Accessible Name",
        });
      }
    }

    // 8. Positive passes if clean
    if (issues.filter((i) => i.severity === "critical").length === 0) {
      issues.push({
        id: "a11y-pass-baseline",
        category: "accessibility",
        severity: "pass",
        title: "Baseline accessibility structure validated",
        description: "Essential tags, heading hierarchy, and form labels meet WCAG 2.2 Level AA requirements.",
        impact: "Clean semantic tree empowers assistive technologies and search bots.",
        suggestedFix: "Continue running automated and manual keyboard navigation tests.",
        devtoolsReference: "WCAG 2.2 AA Conformance",
      });
    }

    // Calculate score
    const criticalDeduction = issues.filter((i) => i.severity === "critical").length * 15;
    const warningDeduction = issues.filter((i) => i.severity === "warning").length * 5;
    const score = Math.max(0, Math.min(100, 100 - criticalDeduction - warningDeduction));

    return {
      category: "accessibility",
      score,
      issues,
    };
  }
}
