import { supabase } from "./supabase";

export type Source =
  | "youtube"
  | "instagram"
  | "tiktok"
  | "twitter"
  | "web"
  | "thought"
  | "intention"
  | "reflection";

export type ItemType = "link" | "thought" | "intention" | "reflection";

// Application-shape Item. Mirrors drift-app.tsx exactly so the UI port
// barely has to think about field names. The DB schema (snake_case) is
// converted at the boundary in fromRow / toRow below.
export type Item = {
  id: string;
  type: ItemType;
  url?: string;
  sparkNote: string;
  title?: string;
  thumbnail?: string;
  channel?: string;
  source: Source;
  summary: string;
  keyTakeaway?: string;
  category: string;
  watched: boolean;
  archived: boolean;
  pinned: boolean;
  createdAt: number;
  surfacedItemId?: string;
  surfacedReason?: string;
};

type ItemRow = {
  id: string;
  user_id: string;
  type: ItemType;
  url: string | null;
  spark_note: string | null;
  title: string | null;
  thumbnail: string | null;
  channel: string | null;
  source: Source;
  summary: string;
  key_takeaway: string | null;
  category: string;
  watched: boolean;
  archived: boolean;
  pinned: boolean;
  surfaced_item_id: string | null;
  surfaced_reason: string | null;
  created_at: string;
  updated_at: string;
};

function fromRow(r: ItemRow): Item {
  return {
    id: r.id,
    type: r.type,
    url: r.url ?? undefined,
    sparkNote: r.spark_note ?? "",
    title: r.title ?? undefined,
    thumbnail: r.thumbnail ?? undefined,
    channel: r.channel ?? undefined,
    source: r.source,
    summary: r.summary,
    keyTakeaway: r.key_takeaway ?? undefined,
    category: r.category,
    watched: r.watched,
    archived: r.archived,
    pinned: r.pinned,
    createdAt: new Date(r.created_at).getTime(),
    surfacedItemId: r.surfaced_item_id ?? undefined,
    surfacedReason: r.surfaced_reason ?? undefined,
  };
}

export type NewItem = Omit<Item, "id" | "createdAt"> & {
  id?: string;
  createdAt?: number;
};

function toInsert(i: NewItem, userId: string) {
  return {
    user_id: userId,
    type: i.type,
    url: i.url ?? null,
    spark_note: i.sparkNote,
    title: i.title ?? null,
    thumbnail: i.thumbnail ?? null,
    channel: i.channel ?? null,
    source: i.source,
    summary: i.summary,
    key_takeaway: i.keyTakeaway ?? null,
    category: i.category,
    watched: i.watched,
    archived: i.archived,
    pinned: i.pinned,
    surfaced_item_id: i.surfacedItemId ?? null,
    surfaced_reason: i.surfacedReason ?? null,
    ...(i.id ? { id: i.id } : {}),
    ...(i.createdAt
      ? { created_at: new Date(i.createdAt).toISOString() }
      : {}),
  };
}

async function requireUserId(): Promise<string> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("Not signed in.");
  return data.user.id;
}

export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as ItemRow[]).map(fromRow);
}

export async function createItem(input: NewItem): Promise<Item> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from("items")
    .insert(toInsert(input, userId))
    .select()
    .single();
  if (error) throw error;
  return fromRow(data as ItemRow);
}

export async function upsertItem(input: NewItem): Promise<Item> {
  const userId = await requireUserId();
  const { data, error } = await supabase
    .from("items")
    .upsert(toInsert(input, userId), { onConflict: "id" })
    .select()
    .single();
  if (error) throw error;
  return fromRow(data as ItemRow);
}

export async function updateItem(
  id: string,
  patch: Partial<{
    watched: boolean;
    archived: boolean;
    pinned: boolean;
    surfacedItemId: string | null;
    surfacedReason: string | null;
    sparkNote: string;
    summary: string;
    category: string;
  }>
): Promise<Item> {
  const dbPatch: Record<string, unknown> = {};
  if ("watched" in patch) dbPatch.watched = patch.watched;
  if ("archived" in patch) dbPatch.archived = patch.archived;
  if ("pinned" in patch) dbPatch.pinned = patch.pinned;
  if ("surfacedItemId" in patch)
    dbPatch.surfaced_item_id = patch.surfacedItemId;
  if ("surfacedReason" in patch)
    dbPatch.surfaced_reason = patch.surfacedReason;
  if ("sparkNote" in patch) dbPatch.spark_note = patch.sparkNote;
  if ("summary" in patch) dbPatch.summary = patch.summary;
  if ("category" in patch) dbPatch.category = patch.category;
  dbPatch.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("items")
    .update(dbPatch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return fromRow(data as ItemRow);
}

export async function deleteItem(id: string): Promise<void> {
  const { error } = await supabase.from("items").delete().eq("id", id);
  if (error) throw error;
}
