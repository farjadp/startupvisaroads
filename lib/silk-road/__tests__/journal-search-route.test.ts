// Template 16 on /fa/blog?q=… with v2 on (spec 16): the branch, the server
// HTML (one h1, guide hits, highlighted rows, GET forms not links, empty
// states) and the metadata (noindex, canonical /fa/blog for every q state).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const { rows, cats, notFound } = vi.hoisted(() => {
  const cats = [
    { id: 'c1', slug: 'canada', name: 'Canada' },
    { id: 'c2', slug: 'european-visas', name: 'European visas' },
  ];
  const mk = (i: number, title: string, excerpt: string, cat: number, tags: string[] = []) => ({
    id: `id${i}`,
    slug: `post-${i}`,
    title,
    excerpt,
    content: '<p>x</p>',
    coverImage: null,
    createdAt: new Date(Date.UTC(2026, 10, 30 - i)),
    category: cats[cat],
    tags: tags.map((name) => ({ name })),
  });
  const rows = [
    mk(1, 'ویزای استارتاپ فنلاند', 'گام‌به‌گام تا اقامت', 1, ['Finland']),
    mk(2, 'گواهی ENISA در اسپانیا', 'ENISA و ویزای کارآفرینی', 1, ['Spain']),
    mk(3, 'کارآفرینی استانی کانادا', 'مقایسه‌ی استان‌ها', 0),
    mk(4, 'اقامت فنلاند برای خانواده', 'همسر و فرزندان', 1, ['Finland']),
    mk(5, 'ویزای استارتاپ دانمارک', 'استارتاپ دنمارک', 1, ['Denmark']),
  ];
  const notFound = vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  });
  return { rows, cats, notFound };
});

vi.mock('@/lib/prisma', () => ({
  default: {
    category: { findMany: vi.fn(async () => cats) },
    article: {
      findMany: vi.fn(async ({ where, orderBy }: { where?: { category?: { slug?: string } }; orderBy?: { createdAt?: string } }) => {
        const list = rows.filter((r) => !where?.category?.slug || r.category.slug === where.category.slug);
        return orderBy?.createdAt === 'asc' ? [...list].reverse() : list;
      }),
      count: vi.fn(async () => rows.length),
      // The blog pin lookup (lib/blog-pins): no pinned article among these rows.
      findFirst: vi.fn(async () => null),
    },
  },
}));
vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next/form', () => ({
  default: ({ children, action, ...rest }: { children: React.ReactNode; action: string }) => React.createElement('form', { action, method: 'get', ...rest }, children),
}));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('next/navigation', () => ({ notFound, useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams(), usePathname: () => '/fa/blog' }));
vi.mock('@/lib/analytics', () => ({ trackNav: vi.fn() }));

async function html(sp: Record<string, string>) {
  const { renderJournalV2 } = await import('@/components/silk-road/journal/journalRoute');
  const el = await renderJournalV2('fa', sp);
  return renderToStaticMarkup(el as React.ReactElement);
}

describe('/fa/blog?q= with v2 on renders template 16', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    notFound.mockClear();
  });
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });

  it('results with guide hits: one h1, guides before articles, words marked, plain links', async () => {
    const out = await html({ q: 'فنلاند' });
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out).toContain('نتایج جست‌وجو');
    expect(out).toContain('href="/europe/finland"');
    expect(out.indexOf('id="guides"')).toBeLessThan(out.indexOf('id="results"'));
    expect(out).toContain('href="/blog/post-1"');
    expect(out).toContain('href="/blog/post-4"');
    expect(out).not.toContain('href="/blog/post-2"');
    expect(out).toMatch(/<mark[^>]*>فنلاند<\/mark>/);
    // The query is never in a link except the clear link and the pager (spec 16 §10).
    const qLinks = [...out.matchAll(/<a [^>]*href="([^"]*q=[^"]*)"/g)].map((m) => m[1]);
    expect(qLinks).toEqual([]);
    // Category, sort and topics are GET forms.
    expect(out).toContain('name="category"');
    expect(out).toContain('name="sort"');
    expect(out).toMatch(/<option value=""[^>]*>مرتبط‌ترین<\/option>/);
  });

  it('articles only: Latin query, no guide block, status counts articles', async () => {
    const out = await html({ q: 'ENISA' });
    expect(out).not.toContain('id="guides"');
    expect(out).toContain('href="/blog/post-2"');
    expect(out).toMatch(/۱ مقاله برای «<bdi[^>]*>ENISA<\/bdi>»/);
  });

  it('a typo finds nothing: the no-result state echoes the query with ways out', async () => {
    const out = await html({ q: 'فنلاد' });
    expect(out).toMatch(/برای «<bdi>فنلاد<\/bdi>» نتیجه‌ای پیدا نشد\./);
    expect(out).toContain('href="/faq"');
    expect(out).toContain('href="/destinations"');
    expect(out).toContain('href="/fa/blog"');
    expect(out).not.toContain('id="results"');
  });

  it('word order and Arabic letters no longer miss (open question 1)', async () => {
    const out = await html({ q: 'استارتاپ ويزاي' });
    expect(out).toContain('href="/blog/post-1"');
    expect(out).toContain('href="/blog/post-5"');
  });

  it('past the last page is a 404; a category hides the guides', async () => {
    await expect(html({ q: 'فنلاند', page: '3' })).rejects.toThrow('NEXT_NOT_FOUND');
    const out = await html({ q: 'فنلاند', category: 'european-visas' });
    expect(out).not.toContain('id="guides"');
  });

  it('metadata: noindex, canonical /fa/blog even with a category', async () => {
    const mod = await import('@/app/[locale]/(public)/blog/page');
    const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }), searchParams: Promise.resolve({ category: 'canada', q: 'ویزا' }) });
    expect(String(meta.alternates?.canonical)).toBe('https://visaroads.com/fa/blog');
    expect(JSON.stringify(meta.robots)).toContain('"index":false');
    const cat = await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }), searchParams: Promise.resolve({ category: 'canada' }) });
    expect(String(cat.alternates?.canonical)).toBe('https://visaroads.com/fa/blog/category/canada');
  });
});
