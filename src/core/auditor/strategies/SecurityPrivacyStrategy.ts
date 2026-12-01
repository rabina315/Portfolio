import { HtmlParserDsa } from "../algorithms/HtmlParserDsa";
import type {
  AuditContext,
  AuditIssue,
  AuditStrategyResult,
  CookieAudit,
  IAuditStrategy,
  SecurityHeaderAudit,
} from "../types";

export class SecurityPrivacyStrategy implements IAuditStrategy {
  readonly category = "security-privacy" as const;
  readonly name = "Security Headers & Cookie Privacy Engine";

  execute(context: AuditContext): AuditStrategyResult {
    const issues: AuditIssue[] = [];
    const headers = context.headers ?? {};
    const { allNodes } = HtmlParserDsa.parse(context.htmlRaw);

    const securityHeaders: SecurityHeaderAudit[] = [
      {
        headerName: "Content-Security-Policy",
        present: Boolean(headers["content-security-policy"]),
        value: headers["content-security-policy"],
        recommendation: "Prevents Cross-Site Scripting (XSS) and data injection by restricting resource origins.",
        status: headers["content-security-policy"] ? "secure" : "vulnerable",
      },
      {
        headerName: "Strict-Transport-Security",
        present: Boolean(headers["strict-transport-security"]),
        value: headers["strict-transport-security"],
        recommendation: "Enforces SSL/TLS connections and prevents SSL-stripping man-in-the-middle attacks.",
        status: headers["strict-transport-security"] ? "secure" : "vulnerable",
      },
      {
        headerName: "X-Content-Type-Options",
        present: Boolean(headers["x-content-type-options"]),
        value: headers["x-content-type-options"],
        recommendation: "Prevents MIME-type sniffing exploits by setting 'nosniff'.",
        status: headers["x-content-type-options"] === "nosniff" ? "secure" : "missing",
      },
      {
        headerName: "Referrer-Policy",
        present: Boolean(headers["referrer-policy"]),
        value: headers["referrer-policy"],
        recommendation: "Protects sensitive URL query parameters from leaking to third-party referrers.",
        status: headers["referrer-policy"] ? "secure" : "missing",
      },
      {
        headerName: "Permissions-Policy",
        present: Boolean(headers["permissions-policy"]),
        value: headers["permissions-policy"],
        recommendation: "Disables browser features like camera, microphone, and geolocation by default.",
        status: headers["permissions-policy"] ? "secure" : "missing",
      },
    ];

    // Check missing critical security headers
    for (const sh of securityHeaders) {
      if (sh.status === "vulnerable" || sh.status === "missing") {
        issues.push({
          id: `sec-header-missing-${sh.headerName.toLowerCase()}`,
          category: "security-privacy",
          severity: sh.headerName === "Content-Security-Policy" ? "critical" : "warning",
          title: `Missing security header: ${sh.headerName}`,
          description: sh.recommendation,
          impact: "Leaves application vulnerable to eavesdropping, clickjacking, or script injection.",
          suggestedFix: `Configure server or Next.js headers config to return '${sh.headerName}'.`,
          devtoolsReference: "Chrome DevTools > Network Panel > Headers > Response Headers",
          codeSnippetExample: `// next.config.ts\n{\n  key: '${sh.headerName}',\n  value: '${sh.headerName === "X-Content-Type-Options" ? "nosniff" : "default-src self;"}'\n}`,
        });
      }
    }

    // Check mixed content: HTTP resources in HTTPS page
    const mixedContentNodes = allNodes.filter((n) => {
      const src = n.attributes["src"] || n.attributes["href"];
      return src?.startsWith("http://");
    });

    if (mixedContentNodes.length > 0) {
      issues.push({
        id: "sec-mixed-content",
        category: "security-privacy",
        severity: "critical",
        title: `Mixed Content detected (${mixedContentNodes.length} insecure resources)`,
        description:
          "Serving insecure HTTP scripts, styles, or images over an HTTPS page allows active network tampering.",
        affectedElementSnippet: mixedContentNodes[0]?.raw,
        impact: "Browsers may block these resources completely, resulting in broken UI or security warnings.",
        suggestedFix: "Upgrade all resource URLs to https:// or use relative protocols.",
        devtoolsReference: "Chrome DevTools > Security Tab > Insecure Content Warning",
      });
    }

    // Cookie audit
    const setCookieHeader = headers["set-cookie"] || "";
    const cookiesAudited: CookieAudit[] = [];

    if (setCookieHeader) {
      const cookieSegments = setCookieHeader.split(/,(?=\s*[a-zA-Z0-9_-]+=)/);
      for (const seg of cookieSegments) {
        const parts = seg.split(";").map((p) => p.trim());
        const nameVal = parts[0] || "";
        const cookieName = nameVal.split("=")[0] || "unknown";

        const hasSecure = parts.some((p) => p.toLowerCase() === "secure");
        const hasHttpOnly = parts.some((p) => p.toLowerCase() === "httponly");
        const sameSitePart = parts.find((p) => p.toLowerCase().startsWith("samesite="));
        const sameSiteVal = sameSitePart ? sameSitePart.split("=")[1]?.trim() : "Missing";
        const isPartitioned = parts.some((p) => p.toLowerCase() === "partitioned");

        const normalizedSameSite: "Strict" | "Lax" | "None" | "Missing" =
          sameSiteVal?.toLowerCase() === "strict"
            ? "Strict"
            : sameSiteVal?.toLowerCase() === "lax"
            ? "Lax"
            : sameSiteVal?.toLowerCase() === "none"
            ? "None"
            : "Missing";

        const riskLevel: "low" | "medium" | "high" =
          !hasSecure || normalizedSameSite === "Missing"
            ? "high"
            : !hasHttpOnly
            ? "medium"
            : "low";

        cookiesAudited.push({
          cookieName,
          hasSecure,
          hasHttpOnly,
          sameSite: normalizedSameSite,
          isPartitioned,
          riskLevel,
        });

        if (!hasSecure) {
          issues.push({
            id: `sec-cookie-missing-secure-${cookieName}`,
            category: "security-privacy",
            severity: "critical",
            title: `Cookie '${cookieName}' missing 'Secure' attribute`,
            description: "Cookies without the Secure attribute can be transmitted over plain HTTP in plaintext.",
            impact: "Session hijacking or credential interception on unencrypted networks.",
            suggestedFix: `Append '; Secure' to Set-Cookie header for '${cookieName}'.`,
            devtoolsReference: "Chrome DevTools > Application > Storage > Cookies",
          });
        }

        if (normalizedSameSite === "Missing") {
          issues.push({
            id: `sec-cookie-missing-samesite-${cookieName}`,
            category: "security-privacy",
            severity: "warning",
            title: `Cookie '${cookieName}' missing 'SameSite' attribute`,
            description: "Explicitly declaring SameSite=Lax or SameSite=Strict protects against Cross-Site Request Forgery (CSRF).",
            impact: "Cookies could be sent in cross-site requests depending on user agent defaults.",
            suggestedFix: `Set 'SameSite=Lax' or 'SameSite=Strict' for '${cookieName}'.`,
            devtoolsReference: "Chrome DevTools > Issues Tab > Cookie Issues",
          });
        }
      }
    }

    const criticalDeduction = issues.filter((i) => i.severity === "critical").length * 20;
    const warningDeduction = issues.filter((i) => i.severity === "warning").length * 8;
    const score = Math.max(0, Math.min(100, 100 - criticalDeduction - warningDeduction));

    return {
      category: "security-privacy",
      score,
      issues,
    };
  }
}
