import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import { toLittleText, createPost, createComment } from '../api';
import { generatePost, pageText, firstComment, buildPrompt } from '../generate';

const fx = (n: string) => readFileSync(path.join(__dirname, 'fixtures', n), 'utf8');
const AUTH = { token: 'TEST', orgUrn: 'urn:li:organization:1', version: '202611' };

describe('toLittleText', () => {
  it('turns hashtags into LinkedIn hashtags and escapes reserved characters', () => {
    expect(toLittleText('Codes (21232) → 1.5 times. #ExpressEntry #CRS')).toBe(
      'Codes \\(21232\\) → 1.5 times. {hashtag|\\#|ExpressEntry} {hashtag|\\#|CRS}',
    );
    expect(toLittleText('a_b *c* @d [e] <f> ~g| {h} \\')).toBe('a\\_b \\*c\\* \\@d \\[e\\] \\<f\\> \\~g\\| \\{h\\} \\\\');
  });
});

describe('createPost / createComment', () => {
  it('posts as the organization with versioned headers and returns the URN', async () => {
    const f = vi.fn(async () => new Response(null, { status: 201, headers: { 'x-restli-id': 'urn:li:share:9' } }));
    const r = await createPost(AUTH, 'Hello #Tag', f as unknown as typeof fetch);
    expect(r).toEqual({ ok: true, urn: 'urn:li:share:9' });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.linkedin.com/rest/posts');
    const h = init.headers as Record<string, string>;
    expect(h['LinkedIn-Version']).toBe('202611');
    expect(h['X-Restli-Protocol-Version']).toBe('2.0.0');
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({ author: AUTH.orgUrn, visibility: 'PUBLIC', lifecycleState: 'PUBLISHED' });
    expect(body.commentary).toBe('Hello {hashtag|\\#|Tag}');
  });
  it('reports LinkedIn errors without throwing', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ code: 'EXPIRED_ACCESS_TOKEN', message: 'expired' }), { status: 401 }));
    expect(await createPost(AUTH, 'x', f as unknown as typeof fetch)).toEqual({ ok: false, status: 401, error: 'LinkedIn 401 — EXPIRED_ACCESS_TOKEN: expired' });
  });
  it('comments as the page on its own post', async () => {
    const f = vi.fn(async () => new Response(null, { status: 201, headers: { 'x-restli-id': 'c1' } }));
    await createComment(AUTH, 'urn:li:share:9', 'Full article: https://visaroads.com/x', f as unknown as typeof fetch);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://api.linkedin.com/rest/socialActions/urn%3Ali%3Ashare%3A9/comments');
    expect(JSON.parse(init.body as string)).toEqual({ actor: AUTH.orgUrn, object: 'urn:li:share:9', message: { text: 'Full article: https://visaroads.com/x' } });
  });
});

describe('generatePost', () => {
  const input = { title: 'Express Entry High-Wage Points', url: 'https://visaroads.com/en/blog/x', kind: 'news' as const, text: fx('source-express-entry.txt') };
  it('accepts a clean draft on the first try', async () => {
    const write = vi.fn(async () => ({ post: fx('post-express-entry.txt') }));
    const g = await generatePost(input, write);
    expect(g).toMatchObject({ issues: [], attempts: 1, comment: 'Full article, with the official sources: https://visaroads.com/en/blog/x' });
  });
  it('sends the validator findings back and retries', async () => {
    const bad = fx('post-express-entry.txt').replace('The change took effect on 3 November 2026.', 'The change took effect on 3 November 2026. Cut-offs fell to 480.');
    const write = vi.fn().mockResolvedValueOnce({ post: bad }).mockResolvedValueOnce({ post: fx('post-express-entry.txt') });
    const g = await generatePost(input, write);
    expect(g.attempts).toBe(2);
    expect(g.issues).toEqual([]);
    expect(write.mock.calls[1][0]).toMatch(/Figures not found in the source page: 480/);
  });
  it('queues the draft with its issues after three failed tries', async () => {
    const write = vi.fn(async () => ({ post: 'Too short? #A #B #C' }));
    const g = await generatePost(input, write);
    expect(g.attempts).toBe(3);
    expect(g.issues.join()).toMatch(/Too short/);
  });
  it('the prompt carries the copy rules', () => {
    const p = buildPrompt(input);
    for (const rule of ['140 characters', 'Exactly ONE question', 'three relevant hashtags', 'No link', 'immigration consulting', 'Never promise']) expect(p).toContain(rule);
  });
});

describe('pageText and firstComment', () => {
  it('keeps table cells apart so figures survive', () => {
    expect(pageText('<table><tr><td>Software developers</td><td>21232</td><td>1.5 times</td></tr></table>')).toMatch(/21232 \| 1\.5 times/);
  });
  it('words the comment for a case study', () => {
    expect(firstComment('case-study', 'u')).toMatch(/Court's own paragraphs: u$/);
  });
});

describe('tidy / reflow', () => {
  it('splits a long paragraph into one sentence per line without changing words', async () => {
    const { tidy } = await import('../generate');
    const para = 'Alberta reached its cap on 3 December. The quota was 6,603 for 2026. Nine more were allowed through an overage. The program can no longer issue standard nominations this year, and the 2027 allocation is not out yet.';
    const out = tidy(`Hook.\n\n${para}\n\n#A #B #C`);
    expect(out.split('\n').every((l) => l.length <= 200)).toBe(true);
    expect(out.replace(/\s+/g, ' ')).toBe(`Hook. ${para} #A #B #C`);
  });
  it('leaves decimals and short lines alone', async () => {
    const { tidy } = await import('../generate');
    expect(tidy('Software developers sit at 1.5 times. Web developers at 1.3.')).toBe('Software developers sit at 1.5 times. Web developers at 1.3.');
  });
});
