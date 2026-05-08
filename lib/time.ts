// Day rolls over at 4am, not midnight. A user writing their reflection at
// 1am should still find today's intention and add to today's streak.
export const DAY_ROLLOVER_OFFSET_MS = 4 * 60 * 60 * 1000;

export function timeAgo(ts: number): string {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function dayKey(ts: number): string {
  const d = new Date(ts - DAY_ROLLOVER_OFFSET_MS);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function formatDate(ts: number): string {
  const d = new Date(ts - DAY_ROLLOVER_OFFSET_MS);
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}
