export type AuditSeverity = "critical" | "warning" | "info" | "pass";

export type AuditCategory =
  | "performance"
  | "accessibility"
  | "security-privacy"
  | "best-practices";

export interface AuditIssue {
  readonly id: string;
  readonly category: AuditCategory;
  readonly severity: AuditSeverity;
  readonly title: string;
  readonly description: string;
  readonly affectedElementSnippet?: string;
  readonly impact: string;
  readonly suggestedFix: string;
  readonly devtoolsReference: string;
  readonly codeSnippetExample?: string;
}

export interface CategoryScore {
  readonly category: AuditCategory;
  readonly label: string;
  readonly score: number; // 0 to 100
  readonly criticalCount: number;
  readonly warningCount: number;
  readonly passCount: number;
}

export interface MetricDetail {
  readonly name: string;
  readonly value: string;
  readonly status: "good" | "needs-improvement" | "poor";
  readonly threshold: string;
  readonly description: string;
}

export interface ColorContrastResult {
  readonly foregroundHex: string;
  readonly backgroundHex: string;
  readonly contrastRatio: number;
  readonly passesNormalAa: boolean;
  readonly passesNormalAaa: boolean;
  readonly passesLargeAa: boolean;
  readonly passesLargeAaa: boolean;
  readonly suggestedPassForegroundHex?: string;
}

export interface SecurityHeaderAudit {
  readonly headerName: string;
  readonly present: boolean;
  readonly value?: string;
  readonly recommendation: string;
  readonly status: "secure" | "vulnerable" | "missing";
}

export interface CookieAudit {
  readonly cookieName: string;
  readonly hasSecure: boolean;
  readonly hasHttpOnly: boolean;
  readonly sameSite: "Strict" | "Lax" | "None" | "Missing";
  readonly isPartitioned: boolean;
  readonly riskLevel: "low" | "medium" | "high";
}

export interface AuditReport {
  readonly id: string;
  readonly targetType: "url" | "raw-html";
  readonly targetValue: string;
  readonly auditedAt: string;
  readonly durationMs: number;
  readonly overallGrade: "A+" | "A" | "B" | "C" | "D" | "F";
  readonly overallScore: number;
  readonly categoryScores: readonly CategoryScore[];
  readonly coreWebVitals: readonly MetricDetail[];
  readonly issues: readonly AuditIssue[];
  readonly securityHeaders: readonly SecurityHeaderAudit[];
  readonly cookiesAudited: readonly CookieAudit[];
  readonly stats: {
    readonly totalElements: number;
    readonly totalImages: number;
    readonly totalScripts: number;
    readonly totalStylesheets: number;
    readonly totalHeadings: number;
  };
}

export interface IAuditStrategy {
  readonly category: AuditCategory;
  readonly name: string;
  execute(context: AuditContext): AuditStrategyResult;
}

export interface AuditContext {
  readonly htmlRaw: string;
  readonly headers?: Record<string, string>;
  readonly url?: string;
}

export interface AuditStrategyResult {
  readonly category: AuditCategory;
  readonly score: number;
  readonly issues: readonly AuditIssue[];
  readonly metrics?: readonly MetricDetail[];
}
