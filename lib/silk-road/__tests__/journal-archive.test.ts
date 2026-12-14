import { describe, it, expect, vi, beforeEach } from 'vitest';

const { getBlogIndexData, notFound } = vi.hoisted(() => {
const art = (i: number) => ({
  id: String(i), slug: `a${i}`, title: `عنوان ${i}`, excerpt: 'خلاصه', content: '<p>x</p>', coverImage: null,
  createdAt: new Date(2026, 0, i + 1), category: { slug: 'canada', name: 'کانادا' }, tags: [],
});

  const getBlogIndexData = vi.fn(async ({ page }: { page: number }) => ({
  categories: [{ id: 'c', slug: 'canada', name: 'کانادا' }],
  totalCount: 80,
  featuredArticle: page === 1 ? art(0) : null,
  gridArticles: [1, 2, 3, 4, 5, 6].map(art),
}));

  const notFound = vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  });
  return { getBlogIndexData, notFound };
});

vi.mock('@/lib/blog', () => ({ getBlogIndexData, isLegacyArticleSchemaError: () => false }));
vi.mock('@/lib/prisma', () => ({ default: { article: { findMany: vi.fn(async () => []) } } }));
vi.mock('next/headers', () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock('next/navigation', () => ({ notFound, redirect: vi.fn(), permanentRedirect: vi.fn(), useRouter: vi.fn() }));
vi.mock('@/navigation', () => ({ Link: () => null }));

describe('/fa/blog v2 archive states (spec 10 §5a)', () => {
  beforeEach(() => {
    notFound.mockClear();
  });

  it('past the last page is a 404, not an empty 200', async () => {
    const { renderJournalV2 } = await import('@/components/silk-road/journal/journalRoute');
    await expect(renderJournalV2('fa', { page: '15' })).rejects.toThrow('NEXT_NOT_FOUND');
    await expect(renderJournalV2('fa', { page: '14' })).resolves.toBeTruthy();
  });

  it('NaN and ≤ 0 pages read as page 1 (the magazine home), no 404', async () => {
    const { renderJournalV2 } = await import('@/components/silk-road/journal/journalRoute');
    for (const page of ['abc', '0', '-3']) await expect(renderJournalV2('fa', { page })).resolves.toBeTruthy();
    expect(notFound).not.toHaveBeenCalled();
    const calls = getBlogIndexData.mock.calls.map((c) => c[0].page);
    expect(calls.every((p) => Number.isInteger(p) && p >= 1)).toBe(true);
  });
});
