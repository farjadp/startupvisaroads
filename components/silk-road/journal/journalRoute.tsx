// ============================================================================
// components/silk-road/journal/journalRoute.tsx
// /fa/blog with website v2 on: the magazine home (template 09) for the bare
// URL, the search results (template 16) for any ?q=, and the archive
// (template 10) for every other state. Called from
// app/[locale]/(public)/blog/page.tsx before the live render; returns null
// for a state v2 does not draw, so the live page renders it unchanged.
// The JSON-LD is the live page's, same builders and inputs.
// ============================================================================
import React from 'react';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import { blogJsonLd, collectionPageJsonLd, SITE_URL } from '@/lib/seo';
import { getBlogIndexData } from '@/lib/blog';
import { buildAtlas } from '@/lib/silk-road/atlas';
import { faCategoryLabel } from '@/lib/fa/categories';
import { categoryItems, isFilteredState, isMagazineHome, isSearchState, parseArchiveState, quickTopics, toJournalArticle, totalPagesFor, JOURNAL_PAGE_SIZE, type ArchiveState } from '@/lib/silk-road/journal';
import { searchGuides } from '@/lib/silk-road/guide-index';
import { NAV } from '@/lib/nav';
import { v2Nav } from '@/lib/silk-road/nav';
import SrJournalSearch from './SrJournalSearch';
import { journalArchive, journalCounts } from '@/lib/silk-road/journal-data';
import SrJournalHome from './SrJournalHome';
import SrJournalArchive from './SrJournalArchive';
import { VIEW_COOKIE, type JournalView } from './SrViewToggle';
import { journalWords as w } from './ui';

/** The live page's JSON-LD description (blog/page.tsx `pageDescription`, fa). */
const PAGE_DESCRIPTION = 'آخرین تحلیل‌ها، راهنماهای گام‌به‌گام مهاجرت استارتاپی و به‌روزرسانی قوانین مهاجرتی جهان.';
/** Sidebar guides (spec 09 open question 4, caller's decision): Finland, Denmark, Canada → /fa/pnp. */
const GUIDE_KEYS = ['finland', 'denmark', 'canada'];

export function journalJsonLd(locale: string) {
  const url = `${SITE_URL}/${locale}/blog`;
  return (
    <JsonLd
      data={[
        collectionPageJsonLd({ title: w.title, description: PAGE_DESCRIPTION, url, locale }),
        blogJsonLd({ title: w.title, description: PAGE_DESCRIPTION, url, locale }),
      ]}
    />
  );
}

export async function renderJournalV2(locale: string, sp: Record<string, string | string[] | undefined>): Promise<React.ReactElement | null> {
  // NaN, 0 and negative pages read as page 1 (the live page computed NaN); spec 10 §5a.
  const state = parseArchiveState(sp);
  if (isMagazineHome(state)) return renderHome(locale);
  if (isSearchState(state)) return renderSearch(locale, state);

  const [index, { counts, total: allCount }, { total: liveTotal }] = await Promise.all([
    journalArchive(locale, state),
    journalCounts(locale, state.q),
    journalCounts(locale),
  ]);
  const filtered = isFilteredState(state);
  const totalPages = totalPagesFor(index.totalCount, filtered);
  // Past the last page: a 404, not an empty 200 (soft-404 fix, spec 10 §5a / open question 4).
  if (index.totalCount > 0 && state.page > totalPages) notFound();
  if (index.totalCount === 0 && state.page > 1) notFound();

  // Unfiltered archive pages hold the featured slot's continuation (live offset), filtered ones six from the start.
  const rows = [...(index.featuredArticle ? [index.featuredArticle] : []), ...index.gridArticles];
  const cats = categoryItems(index.categories, counts).filter((c) => (counts[c.slug] ?? 0) > 0 || c.slug === state.category || state.q);
  const known = index.categories.find((c) => c.slug === state.category);
  const view: JournalView = (await cookies()).get(VIEW_COOKIE)?.value === 'list' ? 'list' : 'grid';

  return (
    <>
      {journalJsonLd(locale)}
      <SrJournalArchive
        state={state}
        articles={rows.map((r) => toJournalArticle(r))}
        categories={cats}
        categoryLabel={state.category ? (known ? faCategoryLabel(known.slug, known.name) : state.category) : null}
        totalCount={index.totalCount}
        allCount={allCount}
        liveTotal={liveTotal}
        totalPages={totalPages}
        view={view}
      />
    </>
  );
}

/** Template 16 (spec 16 §1): the same three queries as the archive, plus the static guide index. */
async function renderSearch(locale: string, state: ArchiveState): Promise<React.ReactElement> {
  const [index, { counts, total: allCount }, { counts: liveCounts, tags }] = await Promise.all([
    journalArchive(locale, state),
    journalCounts(locale, state.q),
    journalCounts(locale),
  ]);
  const totalPages = totalPagesFor(index.totalCount, true);
  if (index.totalCount > 0 && state.page > totalPages) notFound();
  if (index.totalCount === 0 && state.page > 1) notFound();

  const known = index.categories.find((c) => c.slug === state.category);
  // Guides belong to page 1 and have no category (spec 16 §5d).
  const guides = state.page === 1 && !state.category ? searchGuides(state.q) : { hits: [], total: 0 };
  const cats = categoryItems(index.categories, counts).filter((c) => (liveCounts[c.slug] ?? 0) > 0 || c.slug === state.category);
  // The route box: the v2 header's own which-path copy (lib/silk-road/nav v2Nav), not new words.
  const quiz = v2Nav(NAV.fa).start.quiz;

  return (
    <>
      {journalJsonLd(locale)}
      <SrJournalSearch
        state={state}
        articles={index.gridArticles.map((r) => toJournalArticle(r))}
        guideHits={guides.hits}
        guideTotal={guides.total}
        categories={cats}
        categoryLabel={state.category ? (known ? faCategoryLabel(known.slug, known.name) : state.category) : null}
        categoryKnown={!state.category || Boolean(known)}
        totalCount={index.totalCount}
        allCount={allCount}
        totalPages={totalPages}
        topics={quickTopics(tags, state.q)}
        routeBox={quiz}
      />
    </>
  );
}

async function renderHome(locale: string): Promise<React.ReactElement> {
  const [{ categories, totalCount, featuredArticle, gridArticles }, { counts }] = await Promise.all([
    getBlogIndexData({ locale, page: 1, pageSize: JOURNAL_PAGE_SIZE }),
    journalCounts(locale),
  ]);
  const atlas = buildAtlas();
  const guides = GUIDE_KEYS.map((k) => atlas.find((e) => e.key === k)).filter((e): e is NonNullable<typeof e> => Boolean(e));
  // Chips: categories with at least one live article (the live query ignores withdrawals).
  const cats = categoryItems(categories, counts).filter((c) => c.count > 0);

  return (
    <>
      {journalJsonLd(locale)}
      <SrJournalHome
        featured={featuredArticle ? toJournalArticle(featuredArticle) : null}
        grid={gridArticles.map((r) => toJournalArticle(r))}
        categories={cats}
        totalPages={totalPagesFor(totalCount, false)}
        guides={guides}
      />
    </>
  );
}
