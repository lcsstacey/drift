// Three-tier metadata fetch ported from drift-app.tsx fetchYouTubeMetadata.
// Each tier fails open: any tier returning useful data short-circuits.
// 1. YouTube oEmbed       — official, sometimes hit by CORS/rate limits
// 2. noembed.com proxy    — CORS-friendly fallback
// 3. img.youtube.com      — derived thumbnail from video id; no title

export function normalizeYouTubeUrl(url: string): string {
  const shortsMatch = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/);
  if (shortsMatch) return `https://www.youtube.com/watch?v=${shortsMatch[1]}`;
  const ytShort = url.match(/youtu\.be\/([a-zA-Z0-9_-]+)/);
  if (ytShort) return `https://www.youtube.com/watch?v=${ytShort[1]}`;
  return url;
}

export type YouTubeMetadata = {
  title?: string;
  thumbnail?: string;
  channel?: string;
};

export async function fetchYouTubeMetadata(
  url: string
): Promise<YouTubeMetadata | null> {
  const normalized = normalizeYouTubeUrl(url);
  const idMatch = normalized.match(/[?&]v=([a-zA-Z0-9_-]+)/);
  const videoId = idMatch?.[1];
  const directThumb = videoId
    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
    : undefined;

  let title: string | undefined;
  let channel: string | undefined;
  let officialThumb: string | undefined;

  // Tier 1: YouTube's own oEmbed
  try {
    const r = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(normalized)}&format=json`
    );
    if (r.ok) {
      const d = await r.json();
      if (d?.title) {
        title = d.title;
        channel = d.author_name;
        officialThumb = d.thumbnail_url;
      }
    }
  } catch {
    // network or CORS; fall through to tier 2
  }

  // Tier 2: noembed.com proxy
  if (!title) {
    try {
      const r = await fetch(
        `https://noembed.com/embed?url=${encodeURIComponent(normalized)}`
      );
      if (r.ok) {
        const d = await r.json();
        if (d?.title && !d.error) {
          title = d.title;
          channel = channel || d.author_name;
          officialThumb = officialThumb || d.thumbnail_url;
        }
      }
    } catch {
      // fall through to tier 3
    }
  }

  const thumbnail = officialThumb || directThumb;
  if (title || channel || thumbnail) {
    return { title, thumbnail, channel };
  }
  return null;
}

export function detectSource(url: string): import("./items").Source {
  if (/youtube\.com|youtu\.be/.test(url)) return "youtube";
  if (/instagram\.com/.test(url)) return "instagram";
  if (/tiktok\.com/.test(url)) return "tiktok";
  if (/twitter\.com|x\.com/.test(url)) return "twitter";
  return "web";
}
