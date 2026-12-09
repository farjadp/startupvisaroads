// ============================================================================
// lib/linkedin/stats.ts
// Phase 3: how each VisaRoads page post did — impressions, clicks, reactions,
// comments — pulled once a day and summed in Monday's digest.
//
// organizationalEntityShareStatistics needs `rw_organization_admin`, granted
// by the Community Management API product, on a token whose member is an
// ADMINISTRATOR of the page. Without it LinkedIn answers 403; that is
// recorded and said in the digest rather than retried every day in silence.
// ============================================================================
import prisma from '@/lib/prisma';
import { readLinkedinCredentials, tokenHealth } from './token';
import { readQueueSettings, DESTINATION } from './queue';
import type { LinkedinAuth } from './api';
import { torontoDay } from './schedule';

export type PostStats = { urn: string; impressions: number; clicks: number; reactions: number; comments: number };
type Fetch = typeof fetch;

/** Stats for up to 20 posts are fetched in one call; older than this, a post stops being refreshed. */
export const STATS_WINDOW_DAYS = 30;
const BATCH = 20;

export function statsUrl(orgUrn: string, urns: string[]): string {
  const list = (us: string[]) => `List(${us.map(encodeURIComponent).join(',')})`;
  const shares = urns.filter((u) => u.startsWith('urn:li:share:'));
  const ugc = urns.filter((u) => u.startsWith('urn:li:ugcPost:'));
  const parts = [`q=organizationalEntity`, `organizationalEntity=${encodeURIComponent(orgUrn)}`];
  if (shares.length) parts.push(`shares=${list(shares)}`);
  if (ugc.length) parts.push(`ugcPosts=${list(ugc)}`);
  return `https://api.linkedin.com/rest/organizationalEntityShareStatistics?${parts.join('&')}`;
}

type Element = {
  share?: string;
  ugcPost?: string;
  totalShareStatistics?: { impressionCount?: number; clickCount?: number; likeCount?: number; commentCount?: number };
};

export function parseStats(json: { elements?: Element[] }): PostStats[] {
  return (json.elements ?? [])
    .filter((e) => e.share || e.ugcPost)
    .map((e) => {
      const s = e.totalShareStatistics ?? {};
      return {
        urn: (e.share ?? e.ugcPost)!,
        impressions: s.impressionCount ?? 0,
        clicks: s.clickCount ?? 0,
        reactions: s.likeCount ?? 0,
        comments: s.commentCount ?? 0,
      };
    });
}

export type StatsResult = { ok: true; stats: PostStats[] } | { ok: false; status: number; error: string };

export async function fetchStats(a: LinkedinAuth, urns: string[], f: Fetch = fetch): Promise<StatsResult> {
  const res = await f(statsUrl(a.orgUrn, urns), {
    headers: { Authorization: `Bearer ${a.token}`, 'LinkedIn-Version': a.version, 'X-Restli-Protocol-Version': '2.0.0' },
  });
  if (!res.ok) return { ok: false, status: res.status, error: `LinkedIn ${res.status} — ${(await res.text().catch(() => '')).slice(0, 200)}` };
  return { ok: true, stats: parseStats(await res.json()) };
}

/** Refresh stats of recent posts not refreshed in the last 20 hours. Called by the daily digest. */
export async function refreshStats(now: Date, f: Fetch = fetch): Promise<{ updated: number; error?: string }> {
  const creds = await readLinkedinCredentials();
  if (!['ok', 'expiring', 'unknown-expiry'].includes(tokenHealth(creds, now).state)) return { updated: 0, error: 'token not usable' };
  const rows = await prisma.linkedinPost.findMany({
    where: {
      destination: DESTINATION,
      status: 'PUBLISHED',
      postUrn: { not: null },
      publishedAt: { gte: new Date(now.getTime() - STATS_WINDOW_DAYS * 86_400_000) },
      OR: [{ statsAt: null }, { statsAt: { lt: new Date(now.getTime() - 20 * 3_600_000) } }],
    },
    select: { id: true, postUrn: true },
    take: BATCH,
  });
  if (!rows.length) return { updated: 0 };
  const { version } = await readQueueSettings();
  const r = await fetchStats({ token: creds.token!, orgUrn: creds.orgUrn!, version }, rows.map((x) => x.postUrn!), f);
  if (!r.ok) return { updated: 0, error: r.status === 403 ? 'no analytics access (rw_organization_admin missing)' : r.error };
  let updated = 0;
  for (const s of r.stats) {
    const row = rows.find((x) => x.postUrn === s.urn);
    if (!row) continue;
    await prisma.linkedinPost.update({
      where: { id: row.id },
      data: { impressions: s.impressions, clicks: s.clicks, reactions: s.reactions, comments: s.comments, statsAt: now },
    });
    updated++;
  }
  return { updated };
}

type Row = { sourceTitle: string; impressions: number | null; clicks: number | null; reactions: number | null; comments: number | null };

/** Monday's line: the last seven days on the page. Pure. */
export function weeklyLine(rows: Row[]): string | null {
  if (!rows.length) return '📊 LinkedIn, last 7 days: no posts went out.';
  const sum = (k: keyof Omit<Row, 'sourceTitle'>) => rows.reduce((n, r) => n + (r[k] ?? 0), 0);
  const measured = rows.filter((r) => r.impressions != null);
  if (!measured.length) return `📊 LinkedIn, last 7 days: ${rows.length} post(s); no stats yet (analytics access needed).`;
  const best = [...measured].sort((a, b) => (b.impressions ?? 0) - (a.impressions ?? 0))[0];
  return `📊 LinkedIn, last 7 days: ${rows.length} post(s) · ${sum('impressions')} impressions · ${sum('clicks')} clicks · ${sum('reactions')} reactions · ${sum('comments')} comments. Most seen: "${best.sourceTitle}" (${best.impressions}).`;
}

/** The digest's stats lines: always a refresh error; the weekly sum on Mondays (Toronto). */
export async function statsDigestLines(now: Date, f: Fetch = fetch): Promise<string[]> {
  const lines: string[] = [];
  const r = await refreshStats(now, f).catch((e) => ({ updated: 0, error: e instanceof Error ? e.message : String(e) }));
  if (r.error && r.error !== 'token not usable') lines.push(`⚠️ LinkedIn stats: ${r.error}.`);
  const isMonday = new Date(`${torontoDay(now)}T12:00:00Z`).getUTCDay() === 1;
  if (isMonday) {
    const rows = await prisma.linkedinPost.findMany({
      where: { destination: DESTINATION, status: 'PUBLISHED', publishedAt: { gte: new Date(now.getTime() - 7 * 86_400_000) } },
      select: { sourceTitle: true, impressions: true, clicks: true, reactions: true, comments: true },
    });
    const w = weeklyLine(rows);
    if (w) lines.push(w);
  }
  return lines;
}
