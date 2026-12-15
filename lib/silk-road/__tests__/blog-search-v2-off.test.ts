// /fa/blog?q=… with the v2 switch off must stay the live page, byte for byte:
// the server HTML and the metadata (spec 16 hard rule). The goldens were
// rendered from ba2d250, before template 16 touched anything; regenerate them
// only on purpose (WRITE_GOLDEN=1). lib/blog.ts runs for real over a fixed
// set of rows, so a change to the live query shows up here too.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';

const { rows, cats } = vi.hoisted(() => {
  const cats = [
    { id: 'c1', slug: 'canada', name: 'Canada' },
    { id: 'c2', slug: 'study-abroad', name: 'Study abroad' },
  ];
  const mk = (i: number, title: string, excerpt: string, cat: number) => ({
    id: `id${i}`,
    slug: `post-${i}`,
    title,
    excerpt,
    content: `<p>${'واژه '.repeat(250 * i)}</p>`,
    coverImage: i % 2 ? `/uploads/cover-${i}.webp` : null,
    createdAt: new Date(Date.UTC(2026, 10, 30 - i)),
    status: 'PUBLISHED',
    locale: 'fa',
    category: cats[cat],
    tags: [],
  });
  const rows = [
    mk(1, 'ویزای استارتاپ کانادا متوقف شد', 'برنامه‌ی فدرال کانادا تا اطلاع بعدی', 0),
    mk(2, 'گواهی ENISA در اسپانیا', 'ENISA و ویزای کارآفرینی اسپانیا', 1),
    mk(3, 'دانشجو در کانادا', 'کار دانشجویی و مسیر اقامت', 1),
    mk(4, 'کارآفرینی استانی کانادا', 'مقایسه‌ی استان‌ها', 0),
    mk(5, 'enisa چیست', 'گواهی نوآوری', 1),
    mk(6, 'ویزای کاری کانادا', 'کانادا برای متخصصان', 0),
    mk(7, 'سرمایه‌گذاری در کانادا', 'کانادا و سرمایه', 0),
  ];
  return { rows, cats };
});

vi.mock('@/lib/prisma', () => ({
  default: {
    category: { findMany: vi.fn(async () => cats) },
    article: {
      findMany: vi.fn(async ({ where }: { where?: { category?: { slug?: string } } }) =>
        rows.filter((r) => !where?.category?.slug || r.category.slug === where.category.slug),
      ),
      count: vi.fn(async () => rows.length),
    },
  },
}));
vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/fa/blog',
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const GOLDEN = (name: string) => join(process.cwd(), `lib/silk-road/__tests__/__golden__/${name}`);

const STATES: [string, Record<string, string>][] = [
  ['q', { q: 'کانادا' }],
  ['q-page2', { q: 'کانادا', page: '2' }],
  ['q-latin', { q: 'ENISA' }],
  ['category-q', { category: 'study-abroad', q: 'دانشجو' }],
  ['q-none', { q: 'زززز' }],
  ['q-sort', { q: 'کانادا', sort: 'oldest' }],
];

describe('/fa/blog?q= with v2 off is the live page', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });

  for (const [name, sp] of STATES) {
    it(`?${new URLSearchParams(sp)} renders the same HTML and metadata as ba2d250`, async () => {
      process.env.NEXT_PUBLIC_SITE_V2 = '';
      const mod = await import('@/app/[locale]/(public)/blog/page');
      const html = renderToStaticMarkup(await mod.default({ params: Promise.resolve({ locale: 'fa' }), searchParams: Promise.resolve(sp) }));
      const meta = JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }), searchParams: Promise.resolve(sp) }), null, 2);
      const out = `${html}\n---\n${meta}`;
      const file = GOLDEN(`blog-search-${name}-v2-off.txt`);
      if (process.env.WRITE_GOLDEN === '1') writeFileSync(file, out);
      expect(out).toBe(readFileSync(file, 'utf8'));
    });
  }
});
