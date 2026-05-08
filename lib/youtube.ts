// Three-tier YouTube metadata fetch (oEmbed → noembed → derived thumbnail).
// Phase 1 Step 2 fills this in. Stub for now.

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
  _url: string
): Promise<YouTubeMetadata | null> {
  return null;
}
