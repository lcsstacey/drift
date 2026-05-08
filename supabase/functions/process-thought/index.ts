// Edge Function: process-thought
// Input:  { text: string }
// Output: { polished: string, summary: string, category: string }
//
// Lightly polishes a captured thought (grammar, filler) keeping the user's
// voice. No web search. Prompt verbatim from prototype's processThought.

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

  const prompt = `Someone captured a thought they want to remember. It might be a rambling voice transcript or a quick note. Polish it lightly (fix grammar, remove filler) but keep their voice.

Their thought:
"""
${text}
"""

Return ONLY JSON:
{
  "polished": "Their thought, lightly polished. Keep it personal. Max 80 words.",
  "summary": "One sentence essence — what's the core idea? Max 18 words.",
  "category": "Short casual category like Idea, Random science, Life advice, Reminder, Question, etc."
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
      category: parsed.category || "Thought",
    };
    return jsonResponse(result);
  } catch (e) {
    const status = (e as { status?: number })?.status ?? 500;
    if (status === 503) return errorResponse((e as Error).message, 503);
    return jsonResponse({
      polished: text,
      summary: text.slice(0, 100),
      category: "Thought",
    });
  }
});
