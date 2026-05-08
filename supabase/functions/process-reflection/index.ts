// Edge Function: process-reflection
// Input:  { text: string }
// Output: { polished: string, summary: string, category: string }
//
// Polishes an evening reflection — gentler than thought/intention. No
// moralizing, no reframing feelings. Prompt verbatim from prototype's
// processReflection.

import { callClaude, extractJson } from "../_shared/anthropic.ts";
import {
  errorResponse,
  handleCorsPreflight,
  jsonResponse,
} from "../_shared/cors.ts";

type Input = { text?: string };
type Output = { polished: string; summary: string; category: string };

Deno.serve(async (req) => {
  const preflight = handleCorsPreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return errorResponse("Method not allowed.", 405);
  }

  let body: Input;
  try {
    body = await req.json();
  } catch {
    return errorResponse("Invalid JSON body.", 400);
  }

  const text = (body.text ?? "").trim();
  if (!text) return errorResponse("text is required.", 400);

  const prompt = `Someone is writing a brief evening reflection on their day. Polish very lightly — only fix what's clearly broken. Don't add insight or moralize. Don't reframe their feelings. If they wrote "today was rough" keep it as "today was rough."

Their reflection:
"""
${text}
"""

Return ONLY JSON:
{
  "polished": "Lightly polished. Max 80 words. Their voice intact.",
  "summary": "One sentence essence — what was the core of the day. Max 14 words.",
  "category": "Short casual tag — Calm, Hard, Full, Slow, Wins, Mixed, Quiet, etc."
}`;

  try {
    const out = await callClaude({ prompt });
    const parsed = extractJson<{
      polished?: string;
      summary?: string;
      category?: string;
    }>(out);
    const result: Output = {
      polished: parsed.polished || text,
      summary: parsed.summary || text.slice(0, 100),
      category: parsed.category || "Reflection",
    };
    return jsonResponse(result);
  } catch (e) {
    const status = (e as { status?: number })?.status ?? 500;
    if (status === 503) return errorResponse((e as Error).message, 503);
    return jsonResponse({
      polished: text,
      summary: text.slice(0, 100),
      category: "Reflection",
    });
  }
});
