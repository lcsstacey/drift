// Edge Function: polish-voice
// Input:  { transcript: string }
// Output: { polished: string }
//
// Cleans a raw voice transcript (filler removal, run-on tightening) without
// making it formal. Prompt verbatim from prototype's polishVoice.

import { callClaude } from "../_shared/anthropic.ts";
import {
  errorResponse,
  handleCorsPreflight,
  jsonResponse,
} from "../_shared/cors.ts";

type Input = { transcript?: string };
type Output = { polished: string };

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

  const transcript = (body.transcript ?? "").trim();
  if (!transcript) return errorResponse("transcript is required.", 400);

  const prompt = `Polish this voice transcript lightly. Fix obvious filler ("um", "like", "you know"), tighten run-ons, but KEEP their voice and meaning. Don't make it formal. Output ONLY the polished text — no quotes, no preamble.

Raw transcript:
"""
${transcript}
"""`;

  try {
    const text = await callClaude({ prompt });
    const polished = text.trim().replace(/^["']|["']$/g, "");
    const result: Output = { polished: polished || transcript };
    return jsonResponse(result);
  } catch (e) {
    const status = (e as { status?: number })?.status ?? 500;
    if (status === 503) return errorResponse((e as Error).message, 503);
    return jsonResponse({ polished: transcript });
  }
});
