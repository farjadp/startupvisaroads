import { describe, it, expect, vi } from 'vitest';
vi.mock('@/lib/prisma', () => ({ default: {} }));
vi.mock('@/lib/autopilot/pipeline', () => ({ chatJson: vi.fn(), WRITER_MODEL: 'm' }));
vi.mock('@/lib/agent-reports/telegram', () => ({ sendAdminTelegram: vi.fn() }));
import { statsUrl, parseStats, fetchStats, weeklyLine } from '../stats';

const ORG = 'urn:li:organization:1';

describe('stats', () => {
  it('builds the Rest.li 2.0 query with encoded URNs, shares and ugcPosts apart', () => {
    expect(statsUrl(ORG, ['urn:li:share:9', 'urn:li:ugcPost:7'])).toBe(
      'https://api.linkedin.com/rest/organizationalEntityShareStatistics?q=organizationalEntity&organizationalEntity=urn%3Ali%3Aorganization%3A1&shares=List(urn%3Ali%3Ashare%3A9)&ugcPosts=List(urn%3Ali%3AugcPost%3A7)',
    );
  });
  it('reads impressions, clicks, reactions and comments', () => {
    expect(
      parseStats({ elements: [{ share: 'urn:li:share:9', totalShareStatistics: { impressionCount: 420, clickCount: 31, likeCount: 12, commentCount: 4 } }] }),
    ).toEqual([{ urn: 'urn:li:share:9', impressions: 420, clicks: 31, reactions: 12, comments: 4 }]);
  });
  it('reports a 403 instead of throwing', async () => {
    const f = vi.fn(async () => new Response('denied', { status: 403 }));
    const r = await fetchStats({ token: 'T', orgUrn: ORG, version: '202611' }, ['urn:li:share:9'], f as unknown as typeof fetch);
    expect(r).toMatchObject({ ok: false, status: 403 });
  });
  it('sums the week and names the most seen post', () => {
    const line = weeklyLine([
      { sourceTitle: 'A', impressions: 100, clicks: 5, reactions: 3, comments: 1 },
      { sourceTitle: 'B', impressions: 300, clicks: 9, reactions: 6, comments: 2 },
    ]);
    expect(line).toBe('📊 LinkedIn, last 7 days: 2 post(s) · 400 impressions · 14 clicks · 9 reactions · 3 comments. Most seen: "B" (300).');
  });
  it('says plainly when nothing was posted or nothing is measured', () => {
    expect(weeklyLine([])).toMatch(/no posts went out/);
    expect(weeklyLine([{ sourceTitle: 'A', impressions: null, clicks: null, reactions: null, comments: null }])).toMatch(/analytics access needed/);
  });
});
