import {
  answerFromPortfolio,
  buildGroundedSystemPrompt,
} from "@/core/lld/PortfolioFallbackResponder";
import { RateLimiter } from "@/core/lld/RateLimiter";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
const MAX_REQUEST_BYTES = 8 * 1024;
const MAX_MESSAGE_LENGTH = 1000;

interface ChatRequestBody {
  message: string;
}

interface ChatSuccess {
  reply: string;
  source: "gemini" | "fallback";
}

interface ChatError {
  error: string;
}

function parseChatBody(value: unknown): ChatRequestBody | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }
  if (!("message" in value)) {
    return null;
  }
  const message = value.message;
  if (typeof message !== "string") {
    return null;
  }
  const trimmed = message.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_MESSAGE_LENGTH) {
    return null;
  }
  return { message: trimmed };
}

function json(data: ChatSuccess | ChatError, status: number): Response {
  return Response.json(data, { status });
}

function extractGeminiText(payload: unknown): string | null {
  if (typeof payload !== "object" || payload === null) {
    return null;
  }
  if (!("candidates" in payload)) {
    return null;
  }
  const candidates = payload.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    return null;
  }
  const first: unknown = candidates[0];
  if (typeof first !== "object" || first === null || !("content" in first)) {
    return null;
  }
  const content = first.content;
  if (typeof content !== "object" || content === null || !("parts" in content)) {
    return null;
  }
  const parts = content.parts;
  if (!Array.isArray(parts)) {
    return null;
  }

  const texts: string[] = [];
  for (const part of parts) {
    if (typeof part !== "object" || part === null || !("text" in part)) {
      continue;
    }
    if (typeof part.text === "string" && part.text.trim().length > 0) {
      texts.push(part.text.trim());
    }
  }

  if (texts.length === 0) {
    return null;
  }
  return texts.join("\n");
}

async function askGemini(message: string, apiKey: string): Promise<string | null> {
  const response = await fetch(GEMINI_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: buildGroundedSystemPrompt() }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: message }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 512,
      },
    }),
  });

  if (!response.ok) {
    return null;
  }

  const payload: unknown = await response.json();
  return extractGeminiText(payload);
}

async function readJsonBody(
  request: Request,
): Promise<{ ok: true; value: unknown } | { ok: false; status: 400 | 413 }> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    return { ok: false, status: 413 };
  }

  const reader = request.body?.getReader();
  if (reader === undefined) {
    return { ok: false, status: 400 };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_REQUEST_BYTES) {
        await reader.cancel();
        return { ok: false, status: 413 };
      }
      chunks.push(value);
    }

    const bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { ok: true, value: JSON.parse(new TextDecoder().decode(bytes)) as unknown };
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ error: "content type must be application/json." }, 415);
  }

  const parsed = await readJsonBody(request);
  if (!parsed.ok) {
    const error = parsed.status === 413
      ? "request body exceeds the 8 KB limit."
      : "request body must be valid JSON.";
    return json({ error }, parsed.status);
  }

  const body = parseChatBody(parsed.value);
  if (body === null) {
    return json({ error: `provide a non-empty message of at most ${MAX_MESSAGE_LENGTH} characters.` }, 400);
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey !== undefined && apiKey.trim().length > 0) {
    const limiter = RateLimiter.getInstance();
    if (!limiter.tryConsume(1)) {
      return json(
        { reply: answerFromPortfolio(body.message), source: "fallback" },
        200,
      );
    }
    try {
      const reply = await askGemini(body.message, apiKey.trim());
      if (reply !== null) {
        return json({ reply, source: "gemini" }, 200);
      }
    } catch {
      // fall through to the deterministic responder
    }
  }

  return json(
    { reply: answerFromPortfolio(body.message), source: "fallback" },
    200,
  );
}
