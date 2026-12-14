// ============================================================================
// lib/silk-road/journal-data.ts
// Read-only queries the v2 magazine needs beyond lib/blog.ts, which stays
// untouched (English and the v2-off site run exactly the live queries):
//   · journalCounts: live articles per category under the same filter as
//     getBlogIndexData (PUBLISHED, locale, NOT_WITHDRAWN, title + excerpt
//     search), for the chip order (09), the rail counters (10) and the
//     category page's other shelves (11);
//   · journalArchive: the archive list for every state. Newest-first states
//     are getBlogIndexData itself; only `sort=oldest` (new, spec 10 §5a) runs
//     its own ordered query.
// ============================================================================
import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { NOT_WITHDRAWN } from '@/lib/legacy-redirects';
import { getBlogIndexData, isLegacyArticleSchemaError } from '@/lib/blog';
import { JOURNAL_PAGE_SIZE, matchesLiveSearch, type ArchiveState } from './journal';

const live = (locale: string): Prisma.ArticleWhereInput => ({ status: 'PUBLISHED', locale, AND: [NOT_WITHDRAWN] });

/** Live articles per category slug and in total, for the current search (none: all). */
export async function journalCounts(
  locale: string,
  q = '',
): Promise<{ counts: Record<string, number>; total: number; categories: { slug: string; name: string }[] }> {
  try {
    const rows = await prisma.article.findMany({
      where: live(locale),
      select: { title: true, excerpt: true, category: { select: { slug: true, name: true } } },
    });
    const counts: Record<string, number> = {};
    const names = new Map<string, string>();
    let total = 0;
    for (const r of rows) {
      if (r.category) names.set(r.category.slug, r.category.name);
      if (q && !matchesLiveSearch(r, q)) continue;
      total++;
      if (r.category) counts[r.category.slug] = (counts[r.category.slug] ?? 0) + 1;
    }
    return { counts, total, categories: [...names].map(([slug, name]) => ({ slug, name })) };
  } catch (error) {
    if (!isLegacyArticleSchemaError(error)) throw error;
    return { counts: {}, total: 0, categories: [] };
  }
}

export type JournalIndex = Awaited<ReturnType<typeof getBlogIndexData>>;

/** The archive's rows for a state: the live query, or the oldest-first variant. */
export async function journalArchive(locale: string, s: ArchiveState): Promise<JournalIndex> {
  const base = { locale, activeCategorySlug: s.category || undefined, searchQuery: s.q || undefined, page: s.page, pageSize: JOURNAL_PAGE_SIZE };
  if (s.sort !== 'oldest') return getBlogIndexData(base);
  // Oldest first: filtered by definition (no featured split), six a page.
  const index = await getBlogIndexData({ ...base, page: 1 });
  const where: Prisma.ArticleWhereInput = { ...live(locale), ...(s.category ? { category: { slug: s.category } } : {}) };
  const all = await prisma.article.findMany({ where, orderBy: { createdAt: 'asc' }, include: { category: true, tags: true } });
  const rows = s.q ? all.filter((a) => matchesLiveSearch(a, s.q)) : all;
  const from = (s.page - 1) * JOURNAL_PAGE_SIZE;
  return { categories: index.categories, totalCount: rows.length, featuredArticle: null, gridArticles: rows.slice(from, from + JOURNAL_PAGE_SIZE) };
}
