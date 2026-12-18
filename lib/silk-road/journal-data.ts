// ============================================================================
// lib/silk-road/journal-data.ts
// Read-only queries the v2 magazine needs beyond lib/blog.ts, which stays
// untouched (English and the v2-off site run exactly the live queries):
//   · journalCounts: live articles per category under the same filter as
//     getBlogIndexData (PUBLISHED, locale, NOT_WITHDRAWN, title + excerpt
//     search), for the chip order (09), the rail counters (10) and the
//     category page's other shelves (11);
//   · journalArchive: the archive list for every state. Newest-first states
//     without a search are getBlogIndexData itself; `sort=oldest` (spec 10
//     §5a) and every search (spec 16: normalised words, relevance order) run
//     their own query and filter in memory.
// Search matches normalised words (matchesSearch, spec 16 open question 1)
// here and in /api/blog/suggest, so a suggestion is always a result.
// ============================================================================
import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { NOT_WITHDRAWN } from '@/lib/legacy-redirects';
import { getBlogIndexData, isLegacyArticleSchemaError } from '@/lib/blog';
import { JOURNAL_PAGE_SIZE, matchesSearch, orderResults, toJournalArticle, type ArchiveState, type JournalArticle } from './journal';

const live = (locale: string): Prisma.ArticleWhereInput => ({ status: 'PUBLISHED', locale, AND: [NOT_WITHDRAWN] });

/** Live articles per category slug and in total, for the current search (none: all). */
export async function journalCounts(
  locale: string,
  q = '',
): Promise<{ counts: Record<string, number>; total: number; categories: { slug: string; name: string }[]; tags: string[][] }> {
  try {
    const rows = await prisma.article.findMany({
      where: live(locale),
      select: { title: true, excerpt: true, category: { select: { slug: true, name: true } }, tags: { select: { name: true } } },
    });
    const counts: Record<string, number> = {};
    const names = new Map<string, string>();
    const tags: string[][] = [];
    let total = 0;
    for (const r of rows) {
      if (r.category) names.set(r.category.slug, r.category.name);
      if (q && !matchesSearch(r, q)) continue;
      total++;
      tags.push((r.tags ?? []).map((t) => t.name));
      if (r.category) counts[r.category.slug] = (counts[r.category.slug] ?? 0) + 1;
    }
    return { counts, total, categories: [...names].map(([slug, name]) => ({ slug, name })), tags };
  } catch (error) {
    if (!isLegacyArticleSchemaError(error)) throw error;
    return { counts: {}, total: 0, categories: [], tags: [] };
  }
}

export type JournalIndex = Awaited<ReturnType<typeof getBlogIndexData>>;

/** The archive's rows for a state: the live query, or the oldest-first / search variant. */
export async function journalArchive(locale: string, s: ArchiveState): Promise<JournalIndex> {
  const base = { locale, activeCategorySlug: s.category || undefined, page: s.page, pageSize: JOURNAL_PAGE_SIZE };
  if (s.sort !== 'oldest' && !s.q) return getBlogIndexData(base);
  // Oldest first or a search: filtered by definition (no featured split), six a page.
  const index = await getBlogIndexData({ ...base, page: 1 });
  const where: Prisma.ArticleWhereInput = { ...live(locale), ...(s.category ? { category: { slug: s.category } } : {}) };
  const all = await prisma.article
    .findMany({ where, orderBy: { createdAt: s.sort === 'oldest' ? 'asc' : 'desc' }, include: { category: true, tags: true } })
    .catch((error: unknown) => {
      if (!isLegacyArticleSchemaError(error)) throw error;
      return [];
    });
  const rows = s.q ? orderResults(all.filter((a) => matchesSearch(a, s.q)), s.sort, s.q) : all;
  const from = (s.page - 1) * JOURNAL_PAGE_SIZE;
  return { categories: index.categories, totalCount: rows.length, featuredArticle: null, gridArticles: rows.slice(from, from + JOURNAL_PAGE_SIZE) };
}

/**
 * Template 15: the reviewer's articles. Live Persian articles published on or
 * before `before` (reviewedBefore: the same lag that puts the reviewer's name
 * on the article), newest first; `take` rows and the total.
 */
export async function journalReviewed(before: Date, take: number): Promise<{ total: number; rows: JournalArticle[] }> {
  const where: Prisma.ArticleWhereInput = { ...live('fa'), createdAt: { lte: before } };
  try {
    const [total, rows] = await Promise.all([
      prisma.article.count({ where }),
      prisma.article.findMany({ where, orderBy: { createdAt: 'desc' }, take, include: { category: true, tags: true } }),
    ]);
    return { total, rows: rows.map((r) => toJournalArticle(r, 'fa')) };
  } catch (error) {
    if (!isLegacyArticleSchemaError(error)) throw error;
    return { total: 0, rows: [] };
  }
}
