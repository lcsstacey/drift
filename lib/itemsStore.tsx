import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "./supabase";
import { useAuth } from "./auth";
import * as repo from "./items";
import { Item, NewItem } from "./items";
import { dayKey } from "./time";
import {
  analyzeLink,
  processIntention,
  processReflection,
  processThought,
  surfaceRelevantItem,
} from "./api";
import { detectSource, fetchYouTubeMetadata } from "./youtube";
import * as haptics from "./haptics";

type ItemsState = {
  items: Item[];
  loading: boolean;
  processing: boolean;
  processStage: string;
  error: string | null;
  refresh: () => Promise<void>;
  saveLink: (input: { url: string; sparkNote?: string }) => Promise<void>;
  saveThought: (text: string) => Promise<void>;
  saveIntention: (text: string) => Promise<void>;
  saveReflection: (text: string) => Promise<void>;
  rerollSurfaced: () => Promise<void>;
  toggleWatched: (id: string) => Promise<void>;
  toggleArchived: (id: string) => Promise<void>;
  togglePinned: (id: string) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  todaysIntention: Item | undefined;
  todaysReflection: Item | undefined;
  surfacedItem: Item | undefined;
};

const ItemsContext = createContext<ItemsState | null>(null);

function normalizeIntention(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, " ").replace(/[.,;:!?]+/g, "");
}

export function ItemsProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [processStage, setProcessStage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!session) {
      setItems([]);
      setLoading(false);
      return;
    }
    try {
      const list = await repo.fetchItems();
      setItems(list);
      setError(null);
    } catch (e: any) {
      setError(e?.message ?? "Could not load your library.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  // Reload whenever the auth session changes (sign-in, sign-out, refresh).
  useEffect(() => {
    setLoading(true);
    refresh();
  }, [refresh]);

  // Live updates from Supabase Realtime so changes from another device or
  // the share-extension surface immediately. Channel scoped per user.
  useEffect(() => {
    if (!session) return;
    const channel = supabase
      .channel(`items:${session.user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "items",
          filter: `user_id=eq.${session.user.id}`,
        },
        () => {
          refresh();
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, refresh]);

  const saveLink = useCallback(
    async ({ url, sparkNote }: { url: string; sparkNote?: string }) => {
      const trimmedUrl = url.trim();
      const trimmedNote = (sparkNote ?? "").trim();
      if (!trimmedUrl || processing) return;

      setProcessing(true);
      setError(null);

      try {
        const source = detectSource(trimmedUrl);

        setProcessStage("reading the link");
        const metadata =
          source === "youtube"
            ? await fetchYouTubeMetadata(trimmedUrl)
            : null;

        const isLocked = source === "instagram" || source === "tiktok";
        setProcessStage(isLocked ? "using your note" : "searching the web");
        const ai = await analyzeLink({
          url: trimmedUrl,
          source,
          title: metadata?.title,
          sparkNote: trimmedNote,
        });
        setProcessStage("shelving it");

        const newItem: NewItem = {
          type: "link",
          url: trimmedUrl,
          sparkNote: trimmedNote,
          title: metadata?.title,
          thumbnail: metadata?.thumbnail,
          channel: metadata?.channel,
          source,
          summary: ai.summary,
          category: ai.category,
          keyTakeaway: ai.keyTakeaway,
          watched: false,
          archived: false,
          pinned: false,
        };

        const saved = await repo.createItem(newItem);
        setItems((prev) => [saved, ...prev]);
        haptics.success();
      } catch (e: any) {
        setError(e?.message ?? "Could not save the link.");
      } finally {
        setProcessing(false);
        setProcessStage("");
      }
    },
    [processing]
  );

  const saveThought = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || processing) return;

      setProcessing(true);
      setError(null);
      setProcessStage("polishing your thought");

      try {
        const ai = await processThought(trimmed);
        setProcessStage("shelving it");

        const newItem: NewItem = {
          type: "thought",
          sparkNote: ai.polished,
          source: "thought",
          summary: ai.summary,
          category: ai.category,
          watched: false,
          archived: false,
          pinned: false,
        };

        const saved = await repo.createItem(newItem);
        setItems((prev) => [saved, ...prev]);
        haptics.success();
      } catch (e: any) {
        setError(e?.message ?? "Could not save your thought.");
      } finally {
        setProcessing(false);
        setProcessStage("");
      }
    },
    [processing]
  );

  const saveIntention = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || processing) return;

      const today = dayKey(Date.now());
      const existing = items.find(
        (i) => i.type === "intention" && dayKey(i.createdAt) === today
      );

      setProcessing(true);
      setError(null);
      setProcessStage("polishing your intention");

      try {
        const polished = await processIntention(trimmed);

        // Only re-pick the surfaced item when the intention has genuinely
        // changed. Minor edits (punctuation/whitespace) preserve whatever
        // the user was already engaging with.
        const sameAsExisting =
          !!existing &&
          normalizeIntention(existing.sparkNote) ===
            normalizeIntention(polished.polished);

        let surfacedItemId: string | undefined;
        let surfacedReason: string | undefined;

        if (sameAsExisting && existing) {
          surfacedItemId = existing.surfacedItemId;
          surfacedReason = existing.surfacedReason;
        } else {
          setProcessStage("finding what threads to this");
          const candidates = items
            .filter(
              (i) =>
                (i.type === "link" || i.type === "thought") && !i.archived
            )
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, 60)
            .map((i) => ({
              id: i.id,
              title: i.title || i.sparkNote.slice(0, 80),
              summary: i.summary,
              note: i.sparkNote || undefined,
              category: i.category,
              days_ago: Math.floor(
                (Date.now() - i.createdAt) / 86_400_000
              ),
            }));
          const picked = await surfaceRelevantItem(polished.polished, candidates);
          if (picked?.id) {
            surfacedItemId = picked.id;
            surfacedReason = picked.reason;
          }
        }

        setProcessStage("settling");

        const newItem: NewItem = {
          id: existing?.id,
          type: "intention",
          sparkNote: polished.polished,
          source: "intention",
          summary: polished.polished,
          category: polished.category,
          watched: false,
          archived: false,
          pinned: false,
          createdAt: existing?.createdAt,
          surfacedItemId,
          surfacedReason,
        };

        const saved = await repo.upsertItem(newItem);
        setItems((prev) =>
          existing
            ? prev.map((i) => (i.id === existing.id ? saved : i))
            : [saved, ...prev]
        );
        haptics.success();
      } catch (e: any) {
        setError(e?.message ?? "Could not save your intention.");
      } finally {
        setProcessing(false);
        setProcessStage("");
      }
    },
    [items, processing]
  );

  // Audit suggestion #10: let the user re-roll the surfaced item if it
  // doesn't feel right. Excludes the currently-surfaced id so we never
  // re-pick the same one. Falls through to a simple status update if AI
  // can't find a better thread — clears the surfaced fields rather than
  // leaving stale state.
  const rerollSurfaced = useCallback(async () => {
    const today = dayKey(Date.now());
    const intention = items.find(
      (i) => i.type === "intention" && dayKey(i.createdAt) === today
    );
    if (!intention || processing) return;

    setProcessing(true);
    setError(null);
    setProcessStage("finding another");

    try {
      const excludeId = intention.surfacedItemId;
      const candidates = items
        .filter(
          (i) =>
            (i.type === "link" || i.type === "thought") &&
            !i.archived &&
            i.id !== excludeId
        )
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 60)
        .map((i) => ({
          id: i.id,
          title: i.title || i.sparkNote.slice(0, 80),
          summary: i.summary,
          note: i.sparkNote || undefined,
          category: i.category,
          days_ago: Math.floor((Date.now() - i.createdAt) / 86_400_000),
        }));
      const picked = await surfaceRelevantItem(intention.sparkNote, candidates);
      const updated = await repo.updateItem(intention.id, {
        surfacedItemId: picked?.id ?? null,
        surfacedReason: picked?.reason ?? null,
      });
      setItems((prev) => prev.map((i) => (i.id === intention.id ? updated : i)));
    } catch (e: any) {
      setError(e?.message ?? "Could not find another thread.");
    } finally {
      setProcessing(false);
      setProcessStage("");
    }
  }, [items, processing]);

  const saveReflection = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || processing) return;

      const today = dayKey(Date.now());
      const existing = items.find(
        (i) => i.type === "reflection" && dayKey(i.createdAt) === today
      );

      setProcessing(true);
      setError(null);
      setProcessStage("settling the day");

      try {
        const r = await processReflection(trimmed);

        const newItem: NewItem = {
          id: existing?.id,
          type: "reflection",
          sparkNote: r.polished,
          source: "reflection",
          summary: r.summary,
          category: r.category,
          watched: false,
          archived: false,
          pinned: false,
          createdAt: existing?.createdAt,
        };

        const saved = await repo.upsertItem(newItem);
        setItems((prev) =>
          existing
            ? prev.map((i) => (i.id === existing.id ? saved : i))
            : [saved, ...prev]
        );
        haptics.success();
      } catch (e: any) {
        setError(e?.message ?? "Could not save your reflection.");
      } finally {
        setProcessing(false);
        setProcessStage("");
      }
    },
    [items, processing]
  );

  const toggleWatched = useCallback(
    async (id: string) => {
      const it = items.find((i) => i.id === id);
      if (!it) return;
      const updated = await repo.updateItem(id, { watched: !it.watched });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    },
    [items]
  );

  const toggleArchived = useCallback(
    async (id: string) => {
      const it = items.find((i) => i.id === id);
      if (!it) return;
      const updated = await repo.updateItem(id, { archived: !it.archived });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    },
    [items]
  );

  const togglePinned = useCallback(
    async (id: string) => {
      const it = items.find((i) => i.id === id);
      if (!it) return;
      const updated = await repo.updateItem(id, { pinned: !it.pinned });
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    },
    [items]
  );

  const deleteItem = useCallback(async (id: string) => {
    await repo.deleteItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const today = dayKey(Date.now());
  const todaysIntention = useMemo(
    () =>
      items.find(
        (i) => i.type === "intention" && dayKey(i.createdAt) === today
      ),
    [items, today]
  );
  const todaysReflection = useMemo(
    () =>
      items.find(
        (i) => i.type === "reflection" && dayKey(i.createdAt) === today
      ),
    [items, today]
  );
  // Surface respects archive — once tucked away, an item should not reappear.
  const surfacedItem = useMemo(() => {
    if (!todaysIntention?.surfacedItemId) return undefined;
    return items.find(
      (i) => i.id === todaysIntention.surfacedItemId && !i.archived
    );
  }, [items, todaysIntention]);

  const value = useMemo<ItemsState>(
    () => ({
      items,
      loading,
      processing,
      processStage,
      error,
      refresh,
      saveLink,
      saveThought,
      saveIntention,
      saveReflection,
      rerollSurfaced,
      toggleWatched,
      toggleArchived,
      togglePinned,
      deleteItem,
      todaysIntention,
      todaysReflection,
      surfacedItem,
    }),
    [
      items,
      loading,
      processing,
      processStage,
      error,
      refresh,
      saveLink,
      saveThought,
      saveIntention,
      saveReflection,
      rerollSurfaced,
      toggleWatched,
      toggleArchived,
      togglePinned,
      deleteItem,
      todaysIntention,
      todaysReflection,
      surfacedItem,
    ]
  );

  return (
    <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>
  );
}

export function useItems(): ItemsState {
  const ctx = useContext(ItemsContext);
  if (!ctx) throw new Error("useItems must be used inside <ItemsProvider>");
  return ctx;
}
