import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  articleCount: vi.fn(),
  articleFindFirst: vi.fn(),
  articleFindMany: vi.fn(),
  categoryFindMany: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  default: {
    article: { count: mocks.articleCount, findFirst: mocks.articleFindFirst, findMany: mocks.articleFindMany },
    category: { findMany: mocks.categoryFindMany },
  },
}));

import { getBlogIndexData } from '../blog';
import { BLOG_PINS, EVIDENCE_NEWS, activePin, evidenceNewsActive } from '../blog-pins';

const BEFORE = new Date('2027-01-15T12:00:00Z');
const AFTER = new Date('2027-03-01T00:00:00+03:30');
const row = (slug: string) => ({ id: slug, slug, title: slug });

beforeEach(() => {
  for (const m of Object.values(mocks)) m.mockReset();
  mocks.categoryFindMany.mockResolvedValue([]);
  mocks.articleCount.mockResolvedValue(10);
});

describe('activePin', () => {
  it('pins the Evidence news on fa until 1 Mar 2027 Tehran time, and never on en', () => {
    expect(BLOG_PINS).toEqual([{ locale: 'fa', slug: EVIDENCE_NEWS.slug, until: '2027-03-01T00:00:00+03:30' }]);
    expect(activePin('fa', BEFORE)?.slug).toBe(EVIDENCE_NEWS.slug);
    expect(activePin('en', BEFORE)).toBeNull();
    expect(activePin('fa', new Date(AFTER.getTime() - 1))).not.toBeNull();
    expect(activePin('fa', AFTER)).toBeNull();
    expect(evidenceNewsActive(BEFORE)).toBe(true);
    expect(evidenceNewsActive(AFTER)).toBe(false);
  });
});

describe('getBlogIndexData with a pin', () => {
  it('puts the pinned article first on page 1 and keeps it out of the grid', async () => {
    mocks.articleFindFirst.mockResolvedValue(row(EVIDENCE_NEWS.slug));
    mocks.articleFindMany.mockResolvedValue([row('newer'), row('older')]);

    const r = await getBlogIndexData({ locale: 'fa', page: 1, pageSize: 6, now: BEFORE });

    expect(r.featuredArticle?.slug).toBe(EVIDENCE_NEWS.slug);
    expect(r.gridArticles.map((a) => a.slug)).toEqual(['newer', 'older']);
    expect(mocks.articleFindFirst.mock.calls[0][0].where).toMatchObject({ status: 'PUBLISHED', locale: 'fa', slug: EVIDENCE_NEWS.slug });
    const q = mocks.articleFindMany.mock.calls[0][0];
    expect(q.where.slug).toEqual({ not: EVIDENCE_NEWS.slug });
    expect(q).toMatchObject({ skip: 0, take: 6 });
  });

  it('continues without the pinned article on later pages', async () => {
    mocks.articleFindFirst.mockResolvedValue(row(EVIDENCE_NEWS.slug));
    mocks.articleFindMany.mockResolvedValue([row('x')]);

    const r = await getBlogIndexData({ locale: 'fa', page: 2, pageSize: 6, now: BEFORE });

    expect(r.featuredArticle).toBeNull();
    expect(mocks.articleFindMany.mock.calls[0][0]).toMatchObject({ skip: 6, take: 6, where: { slug: { not: EVIDENCE_NEWS.slug } } });
  });

  it('returns to newest first once the pin has expired', async () => {
    mocks.articleFindMany.mockResolvedValue([row('newest'), row('next')]);

    const r = await getBlogIndexData({ locale: 'fa', page: 1, pageSize: 6, now: AFTER });

    expect(mocks.articleFindFirst).not.toHaveBeenCalled();
    expect(r.featuredArticle?.slug).toBe('newest');
    expect(r.gridArticles.map((a) => a.slug)).toEqual(['next']);
    expect(mocks.articleFindMany.mock.calls[0][0]).toMatchObject({ take: 7 });
  });

  it('falls back to newest first when the pinned article is missing or unpublished', async () => {
    mocks.articleFindFirst.mockResolvedValue(null);
    mocks.articleFindMany.mockResolvedValue([row('newest'), row('next')]);

    const r = await getBlogIndexData({ locale: 'fa', page: 1, pageSize: 6, now: BEFORE });

    expect(r.featuredArticle?.slug).toBe('newest');
    expect(r.gridArticles.map((a) => a.slug)).toEqual(['next']);
    expect(mocks.articleFindMany.mock.calls[0][0].where.slug).toBeUndefined();
  });

  it('leaves the English index and category pages alone', async () => {
    mocks.articleFindMany.mockResolvedValue([row('a'), row('b')]);

    const en = await getBlogIndexData({ locale: 'en', page: 1, pageSize: 6, now: BEFORE });
    expect(en.featuredArticle?.slug).toBe('a');

    await getBlogIndexData({ locale: 'fa', activeCategorySlug: 'european-visas', page: 1, pageSize: 6, now: BEFORE });
    expect(mocks.articleFindFirst).not.toHaveBeenCalled();
  });
});
