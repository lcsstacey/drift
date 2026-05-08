import { Item } from "./items";
import { dayKey } from "./time";

export type LibraryStats = {
  total: number;
  week: number;
  streak: number;
  /** 24-element array of save counts per local hour. */
  hourly: number[];
  /** Top 5 categories with their save counts. */
  topCats: Array<[string, number]>;
  watched: number;
  watchedPct: number;
  peakHour: number | null;
  thoughts: number;
  links: number;
  totalCategories: number;
};

// Derived from drift-app.tsx's stats useMemo. Operates on items the user
// can browse — links + thoughts only (intentions/reflections are part of
// the today loop, not "saves" in the library sense).
export function computeStats(items: Item[]): LibraryStats {
  const driftItems = items.filter(
    (i) => i.type === "link" || i.type === "thought"
  );

  const now = Date.now();
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const week = driftItems.filter((i) => i.createdAt > weekAgo).length;

  const hourly = new Array<number>(24).fill(0);
  for (const item of driftItems) {
    hourly[new Date(item.createdAt).getHours()]++;
  }

  // Walk back through calendar days to count the consecutive streak.
  // dayKey() handles the 4am rollover, and setDate is DST-safe.
  const days = new Set(driftItems.map((i) => dayKey(i.createdAt)));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor.getTime()))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  for (let i = 0; i < 365; i++) {
    if (days.has(dayKey(cursor.getTime()))) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }

  const catCounts = new Map<string, number>();
  for (const item of driftItems) {
    catCounts.set(item.category, (catCounts.get(item.category) ?? 0) + 1);
  }
  const topCats = Array.from(catCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const watched = driftItems.filter((i) => i.watched).length;
  const peakHour =
    driftItems.length > 0 ? hourly.indexOf(Math.max(...hourly)) : null;
  const thoughts = driftItems.filter((i) => i.type === "thought").length;

  return {
    total: driftItems.length,
    week,
    streak,
    hourly,
    topCats,
    watched,
    watchedPct:
      driftItems.length > 0 ? Math.round((watched / driftItems.length) * 100) : 0,
    peakHour,
    thoughts,
    links: driftItems.length - thoughts,
    totalCategories: catCounts.size,
  };
}
