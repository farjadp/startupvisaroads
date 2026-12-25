import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  articleFindMany: vi.fn(),
  categoryFindMany: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  default: {
    article: { findMany: mocks.articleFindMany },
    category: { findMany: mocks.categoryFindMany },
  },
}));

import sitemap from '@/app/sitemap';
import { SITE_URL } from '@/lib/seo';
import { contentDateFor, STATIC_FALLBACK_LASTMOD, CONTENT_DATES } from '@/lib/sitemap-dates';
import { EN_INDEXABLE_PATHS } from '@/lib/pageMeta';
import { FA_PATHS } from '@/lib/fa/paths';

describe('sitemap', () => {
  beforeEach(() => {
    mocks.articleFindMany.mockReset();
    mocks.categoryFindMany.mockReset();
    mocks.articleFindMany.mockResolvedValue([]);
    mocks.categoryFindMany.mockResolvedValue([]);
  });

  it('includes only the intended locale-specific static routes', async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain(`${SITE_URL}/en/country`);
    expect(urls).toContain(`${SITE_URL}/en/tools`);
    expect(urls).toContain(`${SITE_URL}/en/tools/express-entry`);
    expect(urls).toContain(`${SITE_URL}/en/book-meeting`);
    expect(urls).not.toContain(`${SITE_URL}/en/webinar`);
    expect(urls).toContain(`${SITE_URL}/fa/webinar`);
    expect(urls).not.toContain(`${SITE_URL}/fa/tools`);
    expect(urls).not.toContain(`${SITE_URL}/en/europe/denmark`);
    expect(urls.some((url) => url.includes('/landing'))).toBe(false);
    expect(urls.some((url) => url.endsWith('/unsubscribe'))).toBe(false);
  });

  it('gives every static route a stable lastModified that does not churn', async () => {
    const first = await sitemap();
    await new Promise((r) => setTimeout(r, 5));
    const second = await sitemap();
    const lastmod = (entries: typeof first, url: string) =>
      entries.find((e) => e.url === url)?.lastModified;

    // Every entry has a lastmod (the audit found 140 without one).
    expect(first.filter((e) => e.lastModified == null).map((e) => e.url)).toEqual([]);
    // And none of them is "now": two renders agree.
    for (const e of first) {
      expect(new Date(lastmod(second, e.url) as Date).getTime()).toBe(new Date(e.lastModified as Date).getTime());
    }
  });

  it('dates a static route from its content file, else the fixed fallback', async () => {
    const entries = await sitemap();
    const at = (url: string) => new Date(entries.find((e) => e.url === url)?.lastModified as Date).toISOString().slice(0, 10);

    expect(at(`${SITE_URL}/en/pnp/ontario`)).toBe(contentDateFor('en', '/pnp/ontario'));
    expect(at(`${SITE_URL}/fa/europe/belgium`)).toBe(contentDateFor('fa', '/europe/belgium'));
    expect(at(`${SITE_URL}/fa/canada-startup-visa`)).toBe(contentDateFor('fa', '/canada-startup-visa'));
    expect(at(`${SITE_URL}/en/country/usa`)).toBe(contentDateFor('en', '/country/usa'));
    expect(at(`${SITE_URL}/en/tools`)).toBe(STATIC_FALLBACK_LASTMOD);
    expect(at(`${SITE_URL}/en`)).toBe(STATIC_FALLBACK_LASTMOD);
  });

  it('dates the blog index by the newest article in its locale', async () => {
    mocks.articleFindMany.mockResolvedValue([
      { slug: 'b', locale: 'fa', updatedAt: new Date('2026-12-20T10:00:00Z') },
      { slug: 'a', locale: 'en', updatedAt: new Date('2026-12-18T10:00:00Z') },
    ]);
    const entries = await sitemap();
    const at = (url: string) => new Date(entries.find((e) => e.url === url)?.lastModified as Date).toISOString();
    expect(at(`${SITE_URL}/fa/blog`)).toBe('2026-12-20T10:00:00.000Z');
    expect(at(`${SITE_URL}/en/blog`)).toBe('2026-12-18T10:00:00.000Z');
  });

  it('publishes category archives only for locales with published articles', async () => {
    const enUpdated = new Date('2026-01-03T00:00:00.000Z');
    const faUpdated = new Date('2026-01-04T00:00:00.000Z');
    // Five per locale: below that a category archive is thin and left out.
    const five = (locale: string, updatedAt: Date) => Array.from({ length: 5 }, () => ({ locale, updatedAt }));
    mocks.categoryFindMany.mockResolvedValue([
      {
        slug: 'startup-guides',
        articles: [...five('en', enUpdated), ...five('fa', faUpdated)],
      },
      {
        slug: 'canada-news',
        articles: [...five('en', enUpdated), { locale: 'fa', updatedAt: faUpdated }],
      },
      {
        slug: 'thin',
        articles: [{ locale: 'en', updatedAt: enUpdated }],
      },
    ]);

    const entries = await sitemap();
    const categories = entries.filter((entry) => entry.url.includes('/blog/category/'));

    expect(categories.map((entry) => entry.url)).toEqual([
      `${SITE_URL}/en/blog/category/startup-guides`,
      `${SITE_URL}/fa/blog/category/startup-guides`,
      `${SITE_URL}/en/blog/category/canada-news`,
    ]);
    expect(categories[0].lastModified).toEqual(enUpdated);
    expect(categories[1].lastModified).toEqual(faUpdated);
    expect(categories[0].alternates?.languages).toEqual({
      en: `${SITE_URL}/en/blog/category/startup-guides`,
      fa: `${SITE_URL}/fa/blog/category/startup-guides`,
    });
    expect(categories[2].alternates?.languages).toEqual({
      en: `${SITE_URL}/en/blog/category/canada-news`,
    });
  });

  it('keys every content date to a real route', () => {
    const en = new Set<string>(EN_INDEXABLE_PATHS);
    const fa = new Set<string>(FA_PATHS);
    expect([...CONTENT_DATES.en.keys()].filter((p) => !en.has(p))).toEqual([]);
    expect([...CONTENT_DATES.fa.keys()].filter((p) => !fa.has(p))).toEqual([]);
    for (const d of [...CONTENT_DATES.en.values(), ...CONTENT_DATES.fa.values()]) {
      expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
