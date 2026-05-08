import { supabase } from "./supabase";

// Phase 1 Step 2 fills in the six edge-function clients. Stubs only here so
// imports compile.
async function callEdge<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke<T>(name, { body });
  if (error) throw error;
  return data as T;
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
export const analyzeLink = (input: AnalyzeLinkInput) =>
  callEdge<AnalyzeLinkResult>("analyze-link", input);

export type ProcessThoughtResult = {
  polished: string;
  summary: string;
  category: string;
};
export const processThought = (text: string) =>
  callEdge<ProcessThoughtResult>("process-thought", { text });

export const polishVoice = (transcript: string) =>
  callEdge<{ polished: string }>("polish-voice", { transcript });

export type ProcessIntentionResult = { polished: string; category: string };
export const processIntention = (text: string) =>
  callEdge<ProcessIntentionResult>("process-intention", { text });

export type ProcessReflectionResult = {
  polished: string;
  summary: string;
  category: string;
};
export const processReflection = (text: string) =>
  callEdge<ProcessReflectionResult>("process-reflection", { text });

export type SurfaceCandidate = {
  id: string;
  title: string;
  summary: string;
  note?: string;
  category: string;
  days_ago: number;
};
export type SurfaceResult = { id: string | null; reason: string };
export const surfaceRelevantItem = (
  intention: string,
  candidates: SurfaceCandidate[]
) =>
  callEdge<SurfaceResult>("surface-relevant-item", { intention, candidates });
