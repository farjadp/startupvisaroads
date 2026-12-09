// The promise that matters most: nothing reaches LinkedIn unless a person
// approved it, the token is valid and the slot has come — and when something
// fails, it says so at once.
import { describe, it, expect, vi, beforeEach } from 'vitest';

type Row = Record<string, any>;
const db = { posts: [] as Row[], settings: new Map<string, string>(), social: [] as Row[], articles: [] as Row[] };

// A small in-memory stand-in for the Prisma calls queue.ts makes.
function match(row: Row, where: Row = {}): boolean {
  return Object.entries(where).every(([k, cond]) => {
    if (k === 'OR') return (cond as Row[]).some((w) => match(row, w));
    const v = row[k];
    if (cond !== null && typeof cond === 'object' && !(cond instanceof Date)) {
      if ('in' in cond && !cond.in.includes(v)) return false;
      if ('not' in cond && (cond.not === null ? v == null : v === cond.not)) return false;
      if ('lt' in cond && !(v != null && v < cond.lt)) return false;
      if ('lte' in cond && !(v != null && v <= cond.lte)) return false;
      if ('gte' in cond && !(v != null && v >= cond.gte)) return false;
      return true;
    }
    return v === cond;
  });
}
const sortBy = (rows: Row[], orderBy?: Row) => {
  if (!orderBy) return rows;
  const [k] = Object.keys(orderBy);
  return [...rows].sort((a, b) => +a[k] - +b[k]);
};
vi.mock('@/lib/prisma', () => ({
  default: {
    setting: { findUnique: async ({ where }: Row) => (db.settings.has(where.key) ? { key: where.key, value: db.settings.get(where.key) } : null) },
    linkedinPost: {
      findMany: async ({ where, orderBy }: Row = {}) => sortBy(db.posts.filter((r) => match(r, where)), orderBy),
      findFirst: async ({ where, orderBy }: Row = {}) => sortBy(db.posts.filter((r) => match(r, where)), orderBy)[0] ?? null,
      count: async ({ where }: Row = {}) => db.posts.filter((r) => match(r, where)).length,
      update: async ({ where, data }: Row) => Object.assign(db.posts.find((r) => r.id === where.id)!, data),
      create: async ({ data }: Row) => (db.posts.push({ id: `p${db.posts.length + 1}`, ...data }), db.posts[db.posts.length - 1]),
    },
    socialPost: { create: async ({ data }: Row) => db.social.push(data) },
    article: { findMany: async () => [], findUnique: async () => null },
    caseStudy: { findMany: async () => [], findUnique: async () => null },
  },
}));
vi.mock('@/lib/autopilot/pipeline', () => ({ chatJson: vi.fn(), WRITER_MODEL: 'test-model' }));
vi.mock('@/lib/agent-reports/telegram', () => ({ sendAdminTelegram: vi.fn() }));

import sharp from 'sharp';
import { runLinkedinQueue, postText, queueDigestLines, BOOKING_URL } from '../queue';

// Thursday 10 Dec 2026, 08:45 Toronto = 13:45 UTC; the 08:30 slot is due.
const NOW = new Date('2026-12-10T13:45:00Z');
const SLOT = new Date('2026-12-10T13:30:00Z');
const BODY = 'Hook line.\n\nText.\n\nA question?\n\n#A #B #C';

const post = (over: Row = {}): Row => ({
  id: 'p0', destination: 'linkedin-visaroads', sourceType: 'article', sourceId: 'a1', sourceUrl: 'https://visaroads.com/en/blog/a1',
  sourceTitle: 'Some Rules Explained', body: BODY, comment: 'Full article, with the official sources: https://visaroads.com/en/blog/a1',
  status: 'DRAFT', scheduledFor: SLOT, issues: '[]', publishedAt: null, commentError: null, updatedAt: NOW, ...over,
});

// A 4×4 PNG stands in for the site share image the post falls back to.
let PNG: Buffer;
const fakeLinkedin = async (url: string): Promise<Response> => {
  if (url.includes('opengraph-image')) return new Response(new Uint8Array(PNG), { status: 200, headers: { 'content-type': 'image/png' } });
  if (url.includes('/rest/images')) return Response.json({ value: { uploadUrl: 'https://upload.example/1', image: 'urn:li:image:7' } });
  if (url.startsWith('https://upload.example')) return new Response(null, { status: 201 });
  return new Response(null, { status: 201, headers: { 'x-restli-id': url.includes('comments') ? 'urn:li:comment:1' : 'urn:li:share:9' } });
};
const okFetch = () => vi.fn(fakeLinkedin);
const calls = (f: ReturnType<typeof vi.fn>) => f.mock.calls.map((c) => String(c[0]));
const postBody = (f: ReturnType<typeof vi.fn>) => {
  const call = f.mock.calls.find((c) => String(c[0]).endsWith('/rest/posts'))!;
  return JSON.parse((call[1] as RequestInit).body as string);
};

beforeEach(async () => {
  PNG ??= await sharp({ create: { width: 4, height: 4, channels: 3, background: '#CCFF00' } }).png().toBuffer();
  db.posts = [];
  db.social = [];
  db.settings = new Map([
    ['LINKEDIN_TOKEN_VISAROADS', 'TEST'],
    ['LINKEDIN_ORG_URN_VISAROADS', 'urn:li:organization:1'],
    ['LINKEDIN_TOKEN_VISAROADS_EXPIRES_AT', '2027-02-01T00:00:00Z'],
  ]);
  delete process.env.OPENAI_API_KEY; // no drafting in these tests
  for (const k of ['LINKEDIN_TOKEN_VISAROADS', 'LINKEDIN_ORG_URN_VISAROADS', 'LINKEDIN_TOKEN_VISAROADS_EXPIRES_AT', 'LINKEDIN_APPROVAL_MODE']) delete process.env[k];
});

describe('approval gate', () => {
  it('does not publish an unapproved draft, even a clean one, by default', async () => {
    db.posts.push(post());
    const f = okFetch();
    const r = await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(f).not.toHaveBeenCalled();
    expect(r.published).toBeUndefined();
    expect(db.posts[0].status).toBe('DRAFT');
  });
  it('publishes an approved post at its slot with its picture, links and hashtags', async () => {
    db.posts.push(post({ status: 'APPROVED' }));
    const f = okFetch();
    const r = await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(r.published).toBe('p0');
    expect(calls(f).filter((u) => u.includes('comments'))).toHaveLength(0); // links in the post by default
    const sent = postBody(f);
    expect(sent.content.media).toEqual({ id: 'urn:li:image:7', altText: 'Some Rules Explained' });
    expect(sent.commentary).toContain('https://visaroads.com/en/blog/a1');
    expect(sent.commentary).toContain(BOOKING_URL);
    expect(sent.commentary.trim().endsWith('{hashtag|\\#|C}')).toBe(true);
    expect(db.posts[0]).toMatchObject({ status: 'PUBLISHED', postUrn: 'urn:li:share:9', imageUrn: 'urn:li:image:7', imageError: null });
    expect(db.social[0]).toMatchObject({ destination: 'linkedin-visaroads', kind: 'native', status: 'posted' });
  });
  it('puts the article link in a comment when that setting is on', async () => {
    db.settings.set('LINKEDIN_LINK_PLACEMENT', 'comment');
    db.posts.push(post({ status: 'APPROVED' }));
    const f = okFetch();
    await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(db.posts[0]).toMatchObject({ status: 'PUBLISHED', commentUrn: 'urn:li:comment:1' });
    expect(postBody(f).commentary).not.toContain('/en/blog/a1');
    expect(postBody(f).commentary).toContain(BOOKING_URL);
  });
  it('still posts, and alerts, when the picture upload fails', async () => {
    db.posts.push(post({ status: 'APPROVED' }));
    const f = vi.fn(async (url: string) => (url.includes('/rest/images') ? new Response('{}', { status: 403 }) : fakeLinkedin(url)));
    const alert = vi.fn(async (_text: string) => null);
    await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert });
    expect(db.posts[0].status).toBe('PUBLISHED');
    expect(postBody(f).content).toBeUndefined();
    expect(db.posts[0].imageError).toMatch(/403/);
    expect(alert.mock.calls[0][0]).toMatch(/WITHOUT its picture/);
  });
  it('does not publish an approved post before its slot', async () => {
    db.posts.push(post({ status: 'APPROVED', scheduledFor: new Date(NOW.getTime() + 3_600_000) }));
    const f = okFetch();
    await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(f).not.toHaveBeenCalled();
  });
  it('in auto mode publishes a clean draft but never one with issues', async () => {
    db.settings.set('LINKEDIN_APPROVAL_MODE', 'auto');
    db.posts.push(post({ issues: '["Too short"]' }));
    const f = okFetch();
    await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(f).not.toHaveBeenCalled();
    db.posts[0].issues = '[]';
    db.posts[0].scheduledFor = SLOT;
    await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(db.posts[0].status).toBe('PUBLISHED');
  });
  it('does not try at all with an expired token', async () => {
    db.settings.set('LINKEDIN_TOKEN_VISAROADS_EXPIRES_AT', '2026-11-05T00:00:00Z');
    db.posts.push(post({ status: 'APPROVED' }));
    const f = okFetch();
    const r = await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(f).not.toHaveBeenCalled();
    expect(r.note).toMatch(/token expired/);
    expect(db.posts[0].status).toBe('APPROVED');
  });
  it('never posts twice within two hours', async () => {
    db.posts.push(post({ id: 'done', status: 'PUBLISHED', publishedAt: new Date('2026-12-10T13:31:00Z'), sourceId: 'a0' }));
    db.posts.push(post({ status: 'APPROVED' }));
    const f = okFetch();
    const r = await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert: vi.fn() });
    expect(f).not.toHaveBeenCalled();
    expect(r.note).toBe('posted less than 2 hours ago');
  });
  it('does post again later the same day', async () => {
    db.posts.push(post({ id: 'done', status: 'PUBLISHED', publishedAt: new Date('2026-12-10T13:31:00Z'), sourceId: 'a0' }));
    db.posts.push(post({ status: 'APPROVED', scheduledFor: new Date('2026-12-10T17:30:00Z') }));
    const r = await runLinkedinQueue(new Date('2026-12-10T17:40:00Z'), { fetch: okFetch() as unknown as typeof fetch, alert: vi.fn() });
    expect(r.published).toBe('p0');
  });
});

describe('loud failures', () => {
  it('marks a rejected post FAILED and alerts at once', async () => {
    db.posts.push(post({ status: 'APPROVED' }));
    const f = vi.fn(async () => new Response(JSON.stringify({ message: 'Not enough permissions' }), { status: 403 }));
    const alert = vi.fn(async (_text: string) => null);
    const r = await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert });
    expect(r.failed).toBe('p0');
    expect(db.posts[0]).toMatchObject({ status: 'FAILED', error: 'LinkedIn 403 — Not enough permissions' });
    expect(alert.mock.calls[0][0]).toMatch(/post FAILED/);
    expect(db.social[0]).toMatchObject({ status: 'failed' });
  });
  it('alerts when the post is live but the link comment failed', async () => {
    db.settings.set('LINKEDIN_LINK_PLACEMENT', 'comment');
    db.posts.push(post({ status: 'APPROVED' }));
    const f = vi.fn(async (url: string) => (url.includes('comments') ? new Response('{}', { status: 403 }) : fakeLinkedin(url)));
    const alert = vi.fn(async (_text: string) => null);
    await runLinkedinQueue(NOW, { fetch: f as unknown as typeof fetch, alert });
    expect(db.posts[0].status).toBe('PUBLISHED');
    expect(db.posts[0].commentError).toMatch(/403/);
    expect(alert.mock.calls[0][0]).toMatch(/link comment failed/);
  });
  it('the digest names drafts waiting and failures', async () => {
    db.posts.push(post({ scheduledFor: new Date(NOW.getTime() + 5 * 3_600_000) }));
    db.posts.push(post({ id: 'f', status: 'FAILED', updatedAt: NOW }));
    const lines = await queueDigestLines(NOW);
    expect(lines.join('\n')).toMatch(/1 post\(s\) waiting for approval/);
    expect(lines.join('\n')).toMatch(/1 post\(s\) failed/);
  });
});

describe('missed slots', () => {
  it('moves an unapproved draft whose slot passed to the next free slot', async () => {
    db.posts.push(post({ scheduledFor: new Date('2026-12-08T13:30:00Z') }));
    const r = await runLinkedinQueue(NOW, { fetch: okFetch() as unknown as typeof fetch, alert: vi.fn() });
    expect(r.moved).toBe(1);
    expect(db.posts[0].scheduledFor.toISOString()).toBe('2026-12-10T17:30:00.000Z'); // 12:30 Toronto today
  });
});

describe('what LinkedIn receives', () => {
  it('ends with the article link, the booking link, then the hashtags', () => {
    expect(postText(BODY, 'https://visaroads.com/x', 'article', 'body')).toBe(
      `Hook line.\n\nText.\n\nA question?\n\n📖 Full article, with the official sources: https://visaroads.com/x\n📅 Book a free online meeting with our team: ${BOOKING_URL}\n\n#A #B #C`,
    );
  });
  it('keeps the booking link when the article link is in the comment', () => {
    const t = postText(BODY, 'https://visaroads.com/x', 'case-study', 'comment');
    expect(t).not.toContain('https://visaroads.com/x');
    expect(t).toContain(BOOKING_URL);
  });
});
