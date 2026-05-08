// Minimal Anthropic Messages API client. Direct fetch keeps the bundle
// small and avoids Deno↔npm interop quirks. The ANTHROPIC_API_KEY lives
// in Supabase Edge Function secrets and never leaves the server.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";

// Default model for all six functions. Sonnet 4.6 is the best price/perf
// tradeoff at the time of writing — fast enough for the polish flows, smart
// enough to honour the curator-voice prompts and run web_search well for
// link analysis. Per-function overrides remain easy if we want to push
// process-thought / process-intention / polish-voice down to Haiku later.
export const DEFAULT_MODEL = "claude-sonnet-4-6";

export type AnthropicTool = {
  type: string;
  name: string;
  // Web-search-specific knobs. Keeping the type loose so we don't pin a
  // particular tool definition shape — Anthropic ships new tool flavours
  // and the spec stays compatible by passing through.
  [key: string]: unknown;
};

type CallOptions = {
  prompt: string;
  maxTokens?: number;
  model?: string;
  tools?: AnthropicTool[];
};

export class AnthropicError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

export async function callClaude(opts: CallOptions): Promise<string> {
  const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
  if (!apiKey) {
    throw new AnthropicError(
      "ANTHROPIC_API_KEY is not configured on this Edge Function.",
      503
    );
  }

  const body: Record<string, unknown> = {
    model: opts.model ?? DEFAULT_MODEL,
    max_tokens: opts.maxTokens ?? 2000,
    messages: [{ role: "user", content: opts.prompt }],
  };
  if (opts.tools && opts.tools.length > 0) body.tools = opts.tools;

  const res = await fetch(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "anthropic-version": ANTHROPIC_VERSION,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = `Anthropic returned ${res.status}`;
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) {
        message = `Anthropic: ${errBody.error.message}`;
      }
    } catch {
      // Body wasn't JSON; use the status-only message.
    }
    throw new AnthropicError(message, 502);
  }

  const data = await res.json();
  // The Messages API response is { content: [{ type, text }, ...] }.
  // Concatenate all text blocks; ignore tool-use / tool-result blocks.
  const blocks: Array<{ type: string; text?: string }> = data?.content ?? [];
  return blocks
    .filter((b) => b.type === "text" && typeof b.text === "string")
    .map((b) => b.text as string)
    .join("\n");
}

// The web-search tool definition for analyze-link. Pinned to a specific
// tool version so Anthropic's API treats the request consistently.
export const WEB_SEARCH_TOOL: AnthropicTool = {
  type: "web_search_20250305",
  name: "web_search",
};

// Strip ```json fences and pull the first {...} blob out. Mirrors the
// prototype's extractJson behaviour.
export function extractJson<T = unknown>(text: string): T {
  const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
  const m = cleaned.match(/\{[\s\S]*\}/);
  if (!m) throw new Error("Model did not return JSON.");
  return JSON.parse(m[0]) as T;
}
