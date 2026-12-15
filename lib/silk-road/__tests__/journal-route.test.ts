import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';

const rows = [
  { slug: 'a', title: 'ENISA در اسپانیا', excerpt: 'گواهی', content: '<p>یک دو</p>' },
  { slug: 'b', title: 'هلند', excerpt: 'ویزای استارتاپ هلند', content: '<p>x</p>' },
];

vi.mock('@/lib/prisma', () => ({ default: { article: { findMany: vi.fn(async () => rows) } } }));

describe('/api/blog/suggest (spec 09 §5b)', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
  });
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });

  it('returns matches from title + excerpt with reading minutes, cached at the edge', async () => {
    const { GET } = await import('@/app/api/blog/suggest/route');
    const res = await GET(new Request('http://x/api/blog/suggest?q=enisa'));
    expect(await res.json()).toEqual({ items: [{ slug: 'a', title: 'ENISA در اسپانیا', minutes: 1 }] });
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=600');
  });

  it('matches normalised words in any order, as the results page does (spec 16 open question 1)', async () => {
    const { GET } = await import('@/app/api/blog/suggest/route');
    const res = await GET(new Request(`http://x/api/blog/suggest?q=${encodeURIComponent('استارتاپ ويزاي')}`));
    expect((await res.json()).items.map((i: { slug: string }) => i.slug)).toEqual(['b']);
  });

  it('needs two characters, and answers 404 with v2 off', async () => {
    const { GET } = await import('@/app/api/blog/suggest/route');
    expect(await (await GET(new Request('http://x/api/blog/suggest?q=a'))).json()).toEqual({ items: [] });
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    expect((await GET(new Request('http://x/api/blog/suggest?q=enisa'))).status).toBe(404);
  });
});

describe('/fa/blog with v2 off renders the live page', () => {
  it('branches only on siteV2For and falls through when v2 draws nothing', () => {
    const src = readFileSync('app/[locale]/(public)/blog/page.tsx', 'utf8');
    expect(src).toContain('if (siteV2For(locale)) {\n    const v2 = await renderJournalV2(locale, resolvedSearchParams);\n    if (v2) return v2;\n  }');
    // The live render (pagination, JSON-LD) is still there, untouched.
    expect(src).toContain("href={page > 1 ? buildBlogPageHref(page - 1, paginationFilters) : '#'}");
    expect(src).toContain('collectionPageJsonLd({ title: t.title, description: pageDescription, url: pageUrl, locale })');
  });
});
