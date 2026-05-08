// Edge Function: surface-relevant-item
// Input:  { intention: string, candidates: { id, title, summary, note?, category, days_ago }[] }
// Output: { id: string | null, reason: string }
//
// Given today's intention and a pre-filtered candidate set, picks the ONE
// most genuinely relevant item — or returns null rather than reach.
// Prompt verbatim from prototype's pickRelevantItem.

import { callClaude, extractJson } from "../_shared/anthropic.ts";
import {
  errorResponse,
  handleCorsPreflight,
  jsonResponse,
} from "../_shared/cors.ts";

type Candidate = {
  id: string;
  title: string;
  summary: string;
  note?: string;
  category: string;
  days_ago: number;
};

type Input = {
  intention?: string;
  candidates?: Candidate[];
};

type Output = { id: string | null; reason: string };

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

  const intention = (body.intention ?? "").trim();
  const candidates = Array.isArray(body.candidates) ? body.candidates : [];

  if (!intention) return errorResponse("intention is required.", 400);
  if (candidates.length === 0) {
    const empty: Output = { id: null, reason: "" };
    return jsonResponse(empty);
  }

  const prompt = `Someone wrote this intention for today: "${intention}"

From their library of saved things below, pick the ONE most relevant item — what they'd actually be grateful to have surfaced today, given what they're aiming at.

Be selective. Don't reach. If nothing genuinely connects, return null id — don't force a match.

Library:
${JSON.stringify(candidates, null, 2)}

Return ONLY JSON:
{
  "id": "chosen item's id, or null",
  "reason": "One sentence — calmly explain the thread between this item and their intention. Speak like a friend, not a librarian. Max 18 words. Empty string if id is null."
}`;

  try {
    const text = await callClaude({ prompt });
    const parsed = extractJson<{ id?: unknown; reason?: string }>(text);

    let id: string | null = null;
    if (typeof parsed.id === "string" && parsed.id) {
      const found = candidates.some((c) => c.id === parsed.id);
      if (found) id = parsed.id;
    }
    const reason = id ? (parsed.reason ?? "") : "";

    const out: Output = { id, reason };
    return jsonResponse(out);
  } catch (e) {
    const status = (e as { status?: number })?.status ?? 500;
    if (status === 503) return errorResponse((e as Error).message, 503);
    // Same fallback as the prototype: a failed surface call returns null.
    const fallback: Output = { id: null, reason: "" };
    return jsonResponse(fallback);
  }
});
