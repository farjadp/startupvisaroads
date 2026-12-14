// ============================================================================
// lib/silk-road/youtube-feed.ts
// The v2 home's YouTube band reads the channel's public RSS feed (the 15 most
// recent uploads, each with its view count in <media:statistics views>), on
// the server, revalidated every 6 hours. Shorts are left out: the band is a
// 16:9 grid and a Short is a vertical clip. If the feed cannot be read the
// band falls back to the hand-kept list in content/fa/videos.ts.
//
// Nothing is invented: view counts are the feed's own, totals are the sum of
// the videos the band lists, and no subscriber count is shown (the feed has
// none).
// ============================================================================

export const CHANNEL_ID = 'UCKwrxko4YPDjWLsRSCTcTMg';
export const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
/** Seconds between feed reads (6 h). */
export const FEED_REVALIDATE = 21_600;

export type FeedVideo = {
  id: string;
  title: string;
  /** ISO date-time from <published>. */
  published: string;
  /** From <media:statistics views>; null when the entry has none. */
  views: number | null;
  short: boolean;
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function decode(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, n: string) => ENTITIES[n]);
}

const tag = (block: string, name: string): string | null => {
  const m = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`).exec(block);
  return m ? decode(m[1].trim()) : null;
};

/** Every <entry> in the feed, in feed order (newest first). Entries without an id or title are skipped. */
export function parseYoutubeFeed(xml: string): FeedVideo[] {
  const out: FeedVideo[] = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const block = m[1];
    const id = tag(block, 'yt:videoId');
    const title = tag(block, 'title');
    if (!id || !/^[\w-]{6,20}$/.test(id) || !title) continue;
    const viewsAttr = /<media:statistics\s[^>]*views="(\d+)"/.exec(block)?.[1];
    const link = /<link\s[^>]*rel="alternate"[^>]*href="([^"]+)"/.exec(block)?.[1] ?? '';
    out.push({
      id,
      title,
      published: tag(block, 'published') ?? '',
      views: viewsAttr === undefined ? null : Number(viewsAttr),
      short: link.includes('/shorts/'),
    });
  }
  return out;
}

/** The band's two orders. Stable: ties keep feed order. */
export function latestFirst(v: FeedVideo[]): FeedVideo[] {
  return [...v].sort((a, b) => b.published.localeCompare(a.published));
}
export function mostViewedFirst(v: FeedVideo[]): FeedVideo[] {
  return [...v].sort((a, b) => (b.views ?? -1) - (a.views ?? -1));
}

/** Sum of the listed videos' views (entries without a count add nothing). */
export function totalViews(v: FeedVideo[]): number {
  return v.reduce((n, x) => n + (x.views ?? 0), 0);
}

/** The channel's recent long-form videos, or null when the feed cannot be read or has none. */
export async function loadChannelVideos(fetcher: typeof fetch = fetch): Promise<FeedVideo[] | null> {
  try {
    const res = await fetcher(FEED_URL, { next: { revalidate: FEED_REVALIDATE }, signal: AbortSignal.timeout(5000) } as RequestInit);
    if (!res.ok) return null;
    const videos = parseYoutubeFeed(await res.text()).filter((v) => !v.short);
    return videos.length > 0 ? videos : null;
  } catch {
    return null;
  }
}
