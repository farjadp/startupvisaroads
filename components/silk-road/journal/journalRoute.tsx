// ============================================================================
// components/silk-road/journal/journalRoute.tsx
// /fa/blog with website v2 on: the magazine home (template 09) for the bare
// URL and the archive (template 10) for every other state. Called from
// app/[locale]/(public)/blog/page.tsx before the live render; returns null
// for a state v2 does not draw, so the live page renders it unchanged.
// The JSON-LD is the live page's, same builders and inputs.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import { blogJsonLd, collectionPageJsonLd, SITE_URL } from '@/lib/seo';
import { getBlogIndexData } from '@/lib/blog';
import { buildAtlas } from '@/lib/silk-road/atlas';
import { categoryItems, isMagazineHome, parseArchiveState, toJournalArticle, totalPagesFor, JOURNAL_PAGE_SIZE } from '@/lib/silk-road/journal';
import { journalCounts } from '@/lib/silk-road/journal-data';
import SrJournalHome from './SrJournalHome';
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
  const state = parseArchiveState(sp);
  if (!isMagazineHome(state) || !state.pageValid) return null;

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
        grid={gridArticles.map(toJournalArticle)}
        categories={cats}
        totalPages={totalPagesFor(totalCount, false)}
        guides={guides}
      />
    </>
  );
}
