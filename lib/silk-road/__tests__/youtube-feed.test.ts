// The v2 home's YouTube band: the RSS parser on a trimmed copy of the real
// feed (fixtures/youtube-feed.xml, read 14 Dec 2026), the two orders, the
// total, and the fallback. No network: loadChannelVideos gets a fake fetch.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import { FEED_REVALIDATE, FEED_URL, latestFirst, loadChannelVideos, mostViewedFirst, parseYoutubeFeed, totalViews } from '@/lib/silk-road/youtube-feed';

const xml = readFileSync(path.join(__dirname, 'fixtures/youtube-feed.xml'), 'utf8');

describe('YouTube RSS parser', () => {
  const all = parseYoutubeFeed(xml);

  it('reads every entry: id, title, date, views, and whether it is a Short', () => {
    expect(all.map((v) => v.id)).toEqual(['DTiKAbBURCs', 'K4Jo0n8MmjY', 'lvQfCxdpVU0', 'K2AK_Ujj0a0', 'AbCdEf12345']);
    expect(all[0]).toMatchObject({ short: true, views: 38, published: '2026-12-14T17:18:06+00:00' });
    expect(all[2]).toMatchObject({ short: false, views: 11899 });
    expect(all[2].title).toContain('اسپانیا');
  });

  it('decodes XML entities and leaves a missing view count as null', () => {
    const last = all[4];
    expect(last.title).toBe('Q&A: "Pitch" فا');
    expect(last.views).toBeNull();
  });

  it('skips entries without a usable id or title', () => {
    expect(parseYoutubeFeed('<feed><entry><title>x</title></entry><entry><yt:videoId>bad id!</yt:videoId><title>y</title></entry></feed>')).toEqual([]);
  });

  it('orders by date and by views, and totals only the listed videos', () => {
    const long = all.filter((v) => !v.short);
    expect(latestFirst(long).map((v) => v.id)).toEqual(['K4Jo0n8MmjY', 'lvQfCxdpVU0', 'K2AK_Ujj0a0', 'AbCdEf12345']);
    expect(mostViewedFirst(long).map((v) => v.id)).toEqual(['lvQfCxdpVU0', 'K2AK_Ujj0a0', 'K4Jo0n8MmjY', 'AbCdEf12345']);
    expect(totalViews(long)).toBe(1494 + 11899 + 3732);
  });
});

describe('loadChannelVideos', () => {
  it('reads the feed with a 6-hour revalidate and drops Shorts', async () => {
    const fetcher = vi.fn(async () => new Response(xml, { status: 200 }));
    const v = await loadChannelVideos(fetcher as unknown as typeof fetch);
    expect(fetcher).toHaveBeenCalledWith(FEED_URL, expect.objectContaining({ next: { revalidate: FEED_REVALIDATE } }));
    expect(FEED_REVALIDATE).toBe(6 * 3600);
    expect(v?.map((x) => x.id)).toEqual(['K4Jo0n8MmjY', 'lvQfCxdpVU0', 'K2AK_Ujj0a0', 'AbCdEf12345']);
  });

  it('returns null (static fallback) on an error status, a network failure or an empty feed', async () => {
    expect(await loadChannelVideos((async () => new Response('', { status: 500 })) as unknown as typeof fetch)).toBeNull();
    expect(await loadChannelVideos((async () => Promise.reject(new Error('offline'))) as unknown as typeof fetch)).toBeNull();
    expect(await loadChannelVideos((async () => new Response('<feed></feed>')) as unknown as typeof fetch)).toBeNull();
  });
});
