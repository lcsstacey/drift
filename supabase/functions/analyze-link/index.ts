// Edge Function: analyze-link
// Input:  { url: string, source: string, title?: string, sparkNote?: string }
// Output: { summary: string, category: string, keyTakeaway?: string }
//
// Uses Anthropic web_search except for Instagram/TikTok where the content
// is locked behind login. Prompt is verbatim from the prototype's
// analyzeLink — do not retune without updating drift-app.tsx in lockstep.

import {
  callClaude,
  extractJson,
  WEB_SEARCH_TOOL,
} from "../_shared/anthropic.ts";
import {
  errorResponse,
  handleCorsPreflight,
  jsonResponse,
} from "../_shared/cors.ts";

type Input = {
  url?: string;
  source?: string;
  title?: string;
  sparkNote?: string;
};

type Output = {
  summary: string;
  category: string;
  keyTakeaway?: string;
};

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

  const url = (body.url ?? "").trim();
  const source = (body.source ?? "").trim();
  if (!url || !source) {
    return errorResponse("url and source are required.", 400);
  }

  const title = body.title?.trim() ?? "";
  const sparkNote = body.sparkNote?.trim() ?? "";
  const isLocked = source === "instagram" || source === "tiktok";

  const prompt = `You're a thoughtful curator helping someone organize content they save while scrolling at night.

What they saved:
- URL: ${url}
- Source: ${source}
- Title (from metadata): ${title || "(no metadata)"}
- Their note about why it caught their eye: ${sparkNote || "(none)"}

${isLocked
      ? `IMPORTANT: ${source} content is private/locked behind login and CANNOT be searched or read. Do NOT attempt web_search — there's nothing to find. Build the summary entirely from their spark note. If the spark note is empty too, write something brief like "An ${source} ${source === "instagram" ? "reel" : "clip"} — open to remember." Do NOT apologize, do NOT mention "couldn't find" or "unable to retrieve". Just be useful with what's there.`
      : `Use the web_search tool to find what this content is about. Search the title, the topic, or the URL.

Cascading fallback for the summary:
1. Search returns useful info → write a specific 2-sentence summary referencing actual content.
2. Search is thin but you have a title → infer from the title alone, confidently, no caveats.
3. Search is empty and no title but you have their spark note → make the spark note the foundation.
4. Nothing useful at all → write a brief friendly placeholder using just the URL/source. e.g. "A YouTube Short — tap to revisit." Don't make a big deal of it.

CRITICAL: Never write phrases like "couldn't find", "couldn't identify", "no indexable metadata", "could not retrieve", "unable to". The user already understands platform limits. Stay calm and useful. Always produce a usable summary.`}

Return ONLY a JSON object, no other text:
{
  "summary": "Two sentences max, 38 words max. Be useful with whatever info exists. Never apologetic.",
  "category": "Short category — 1-3 words, casual, never corporate. e.g. Cooking, Random science, DIY, Philosophy, Music, Tech ideas, Workout, Travel, Funny, Life advice, Art, History.",
  "key_takeaway": "One sentence — the single thing this person might want to remember. Skip with empty string if not enough info."
}`;

  try {
    const text = await callClaude({
      prompt,
      tools: isLocked ? undefined : [WEB_SEARCH_TOOL],
    });
    const parsed = extractJson<{
      summary?: string;
      category?: string;
      key_takeaway?: string;
    }>(text);

    const out: Output = {
      summary: parsed.summary || sparkNote || `Saved ${source} link`,
      category: parsed.category || "Unsorted",
      keyTakeaway: parsed.key_takeaway || undefined,
    };
    return jsonResponse(out);
  } catch (e) {
    // Graceful fallback — same shape the prototype's catch returned.
    const status = (e as { status?: number })?.status ?? 500;
    if (status === 503) return errorResponse((e as Error).message, 503);
    return jsonResponse({
      summary: sparkNote || `Saved ${source} link`,
      category: "Unsorted",
    });
  }
});
