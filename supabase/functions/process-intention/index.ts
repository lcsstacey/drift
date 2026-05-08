// Edge Function: process-intention
// Input:  { text: string }
// Output: { polished: string, category: string }
//
// Polishes a morning intention. Explicit "do not abstract" rule —
// "do my taxes" stays "do my taxes," never "tend to financial responsibilities."
// Prompt verbatim from prototype's processIntention.

import { callClaude, extractJson } from "../_shared/anthropic.ts";
import {
  errorResponse,
  handleCorsPreflight,
  jsonResponse,
} from "../_shared/cors.ts";

type Input = { text?: string };
type Output = { polished: string; category: string };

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

  const prompt = `Someone is writing a morning intention — what they want to aim for today. Polish lightly (grammar, filler, run-ons) but keep their voice exactly. Don't make it grander or more abstract than they wrote it. If they wrote "do my taxes" don't change it to "tend to financial responsibilities."

Their intention:
"""
${text}
"""

Return ONLY JSON:
{
  "polished": "Lightly polished. Max 50 words. Their voice.",
  "category": "1-2 word casual tag like Focus, Learn, Build, Rest, Care, Connect, Move, Make, Plan, Ship."
}`;

  try {
    const out = await callClaude({ prompt });
    const parsed = extractJson<{ polished?: string; category?: string }>(out);
    const result: Output = {
      polished: parsed.polished || text,
      category: parsed.category || "Intention",
    };
    return jsonResponse(result);
  } catch (e) {
    const status = (e as { status?: number })?.status ?? 500;
    if (status === 503) return errorResponse((e as Error).message, 503);
    return jsonResponse({ polished: text, category: "Intention" });
  }
});
