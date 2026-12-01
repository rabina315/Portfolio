import { AuditOrchestrator } from "@/core/auditor/AuditOrchestrator";
import { RateLimiter } from "@/core/lld/RateLimiter";

const MAX_HTML_BYTES = 500 * 1024; // 500 KB limit
const FETCH_TIMEOUT_MS = 8000;

interface AuditUrlRequest {
  readonly type: "url";
  readonly url: string;
}

interface AuditHtmlRequest {
  readonly type: "raw-html";
  readonly html: string;
}

type AuditRequestBody = AuditUrlRequest | AuditHtmlRequest;

function parseAuditBody(body: unknown): AuditRequestBody | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const record = body as Record<string, unknown>;

  if (record.type === "url" && typeof record.url === "string") {
    const trimmed = record.url.trim();
    if (trimmed.length > 0 && trimmed.length <= 2048) {
      return { type: "url", url: trimmed };
    }
  }

  if (record.type === "raw-html" && typeof record.html === "string") {
    const trimmed = record.html.trim();
    if (trimmed.length > 0 && trimmed.length <= MAX_HTML_BYTES) {
      return { type: "raw-html", html: trimmed };
    }
  }

  return null;
}

export async function POST(request: Request): Promise<Response> {
  if (!RateLimiter.getInstance().tryConsume(1)) {
    return Response.json(
      { error: "Rate limit exceeded. Please wait a few seconds before initiating another audit." },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseAuditBody(rawBody);
  if (!parsed) {
    return Response.json(
      { error: "Invalid audit request. Must provide valid { type: 'url', url: '...' } or { type: 'raw-html', html: '...' }" },
      { status: 400 }
    );
  }

  const orchestrator = new AuditOrchestrator();

  if (parsed.type === "raw-html") {
    const report = orchestrator.runAudit(
      { htmlRaw: parsed.html },
      "raw-html"
    );
    return Response.json({ success: true, report });
  }

  // Handle URL Fetch
  let normalizedUrl = parsed.url;
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  try {
    const urlObj = new URL(normalizedUrl);
    if (urlObj.protocol !== "http:" && urlObj.protocol !== "https:") {
      return Response.json({ error: "Only HTTP and HTTPS protocols are supported." }, { status: 400 });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    const response = await fetch(normalizedUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 PulseAudit/1.0",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      redirect: "follow",
    });

    clearTimeout(timeout);

    if (!response.ok) {
      return Response.json(
        { error: `Target URL returned HTTP status ${response.status}: ${response.statusText}` },
        { status: 422 }
      );
    }

    const htmlText = await response.text();
    const headersRecord: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headersRecord[key.toLowerCase()] = value;
    });

    const report = orchestrator.runAudit(
      {
        htmlRaw: htmlText.slice(0, MAX_HTML_BYTES),
        headers: headersRecord,
        url: normalizedUrl,
      },
      "url"
    );

    return Response.json({ success: true, report });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch destination URL.";
    return Response.json(
      {
        error: `Could not reach target website: ${message}. If the host blocks automated requests or has strict CORS/bot protection, you can paste its HTML directly in the Raw HTML inspector.`,
      },
      { status: 502 }
    );
  }
}
