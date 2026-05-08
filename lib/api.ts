import { supabase } from "./supabase";

// Each Edge Function is wrapped in a graceful fallback so the app stays
// usable before the functions are deployed. The fallbacks mirror the
// prototype's try/catch: AI absent → return the raw text and a generic
// category. Once the Edge Functions exist, the polish kicks in transparently.

async function callEdge<T>(
  name: string,
  body: Record<string, unknown>
): Promise<T | null> {
  try {
    const { data, error } = await supabase.functions.invoke<T>(name, { body });
    if (error) {
      if (__DEV__) console.warn(`[api] ${name} failed:`, error.message);
      return null;
    }
    return data ?? null;
  } catch (e) {
    if (__DEV__) console.warn(`[api] ${name} threw:`, e);
    return null;
  }
}

export type AnalyzeLinkInput = {
  url: string;
  source: string;
  title?: string;
  sparkNote?: string;
};
export type AnalyzeLinkResult = {
  summary: string;
  category: string;
  keyTakeaway?: string;
};

export async function analyzeLink(
  input: AnalyzeLinkInput
): Promise<AnalyzeLinkResult> {
  const r = await callEdge<AnalyzeLinkResult>("analyze-link", input);
  if (r) return r;
  return {
    summary: input.sparkNote || `Saved ${input.source} link`,
    category: "Unsorted",
  };
}

export type ProcessThoughtResult = {
  polished: string;
  summary: string;
  category: string;
};

export async function processThought(
  text: string
): Promise<ProcessThoughtResult> {
  const r = await callEdge<ProcessThoughtResult>("process-thought", { text });
  if (r) return r;
  return { polished: text, summary: text.slice(0, 100), category: "Thought" };
}

export async function polishVoice(transcript: string): Promise<string> {
  const r = await callEdge<{ polished: string }>("polish-voice", {
    transcript,
  });
  return r?.polished || transcript;
}

export type ProcessIntentionResult = { polished: string; category: string };

export async function processIntention(
  text: string
): Promise<ProcessIntentionResult> {
  const r = await callEdge<ProcessIntentionResult>("process-intention", {
    text,
  });
  if (r) return r;
  return { polished: text, category: "Intention" };
}

export type ProcessReflectionResult = {
  polished: string;
  summary: string;
  category: string;
};

export async function processReflection(
  text: string
): Promise<ProcessReflectionResult> {
  const r = await callEdge<ProcessReflectionResult>("process-reflection", {
    text,
  });
  if (r) return r;
  return {
    polished: text,
    summary: text.slice(0, 100),
    category: "Reflection",
  };
}

export type SurfaceCandidate = {
  id: string;
  title: string;
  summary: string;
  note?: string;
  category: string;
  days_ago: number;
};
export type SurfaceResult = { id: string | null; reason: string };

export async function surfaceRelevantItem(
  intention: string,
  candidates: SurfaceCandidate[]
): Promise<SurfaceResult | null> {
  if (candidates.length === 0) return null;
  return callEdge<SurfaceResult>("surface-relevant-item", {
    intention,
    candidates,
  });
}
