// ============================================================================
// Component: components/silk-road/journal/SrJournalSearch.tsx
// Template 16, the magazine search results and no-result state (spec
// design/silk-road/specs/16-blog-search.md): /fa/blog?q=… with optional
// category, sort and page. Server component; the URL is the only state.
//   1  masthead (pale): crumbs, h1 «نتایج جست‌وجو», the live sub, and the
//      search card (white, gold hairline at its start) with the status line;
//   2  controls: kind switch at the start, category and sort at the end;
//   3  results: guides and tools (page 1, no category), articles (six a
//      page, query words ink-marked), pager; or the few / no-result states;
//   3e rail: refine counts, computed quick topics, all-categories link, the
//      navy route box. Below lg the counts and topics fold into a <details>
//      above the results and the route box moves under the pager.
// Every article and guide link is a plain <a href> in the HTML; search,
// category, sort and topics are GET forms, never links (spec 16 §10).
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import SrEmptyState from '@/components/silk-road/SrEmptyState';
import SrQuizBand from '@/components/silk-road/SrQuizBand';
import { toPersianDigits } from '@/lib/fa/format';
import { archiveHref, searchStatus, type ArchiveState, type CategoryItem, type JournalArticle, type QuickTopic } from '@/lib/silk-road/journal';
import type { GuideHit } from '@/lib/silk-road/guide-index';
import SrArticleCard from './SrArticleCard';
import SrBlogSearch from './SrBlogSearch';
import SrCategorySelect from './SrCategorySelect';
import SrGuideHit from './SrGuideHit';
import SrPager from './SrPager';
import SrRouteMark from './SrRouteMark';
import SrSearchBusy from './SrSearchBusy';
import SrSortSelect, { type SortOption } from './SrSortSelect';
import SrTopicButtons from './SrTopicButtons';
import { JournalCrumbs } from './SrJournalArchive';
import { SrScopeBlock, SrScopeProvider, SrScopeRows, SrScopeSwitch } from './SrScopeSwitch';
import { journalWords as w, focusNavy } from './ui';

const wrap = 'mx-auto w-full max-w-sr-desk px-5 md:px-8 min-[1344px]:px-0';

const SEARCH_SORTS: SortOption[] = [
  { value: '', label: w.sortRelevant },
  { value: 'newest', label: w.sortNewest },
  { value: 'oldest', label: w.sortOldest },
];

export type RouteBox = { title: string; body: string; action: string; href: string };

export default function SrJournalSearch({
  state,
  articles,
  guideHits,
  guideTotal,
  categories,
  categoryLabel,
  categoryKnown,
  totalCount,
  allCount,
  totalPages,
  topics,
  routeBox,
}: {
  state: ArchiveState;
  articles: JournalArticle[];
  /** Page 1 without a category only; at most six. */
  guideHits: GuideHit[];
  /** Every guide match (more than six links to /destinations). */
  guideTotal: number;
  /** Every category with a live article, counts for the current search. */
  categories: CategoryItem[];
  categoryLabel: string | null;
  /** False when ?category= names no category. */
  categoryKnown: boolean;
  /** Articles for this search and category. */
  totalCount: number;
  /** Articles for this search, all categories. */
  allCount: number;
  totalPages: number;
  topics: QuickTopic[];
  routeBox: RouteBox;
}) {
  const guidesShown = guideHits.length > 0;
  const nothing = totalCount === 0 && !guidesShown;
  const hidden = { category: state.category, sort: state.sort === 'relevant' ? '' : state.sort };
  // Guides are counted as listed (spec 16 §6: guideHits.length); more than six end in the /destinations link.
  const [pre, q, post] = searchStatus(state, totalCount, guideHits.length, categoryLabel, totalPages);
  const clearHref = archiveHref(state, { q: '', page: 1 });
  const pageHref = (p: number) => `${archiveHref(state, { page: p })}#results`;
  const counts = { articles: totalCount, guides: guideHits.length };

  const status = (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <p aria-live="polite" className="text-[13px] font-extrabold leading-[1.8] text-sr-navy">
        {pre}
        <bdi className="text-sr-gold-ink">{q}</bdi>
        {post}
      </p>
      <Link href={clearHref} className={`inline-flex min-h-11 items-center gap-1.5 text-[12.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 max-sm:w-full ${focusNavy}`}>
        <span aria-hidden="true" className="grid h-6 w-6 place-items-center text-base no-underline">
          ×
        </span>
        {w.clearSearch}
      </Link>
    </div>
  );

  const refine = (
    <>
      {state.page === 1 ? (
        <SrScopeRows />
      ) : (
        <p className="flex min-h-11 items-center justify-between rounded-lg border border-sr-line-light bg-white px-3 py-2 text-[13px] font-extrabold text-sr-navy">
          {w.scopeArticles}
          <span className="font-sr-num text-sr-gold-ink">{toPersianDigits(totalCount)}</span>
        </p>
      )}
      {topics.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <p className="text-[13px] font-extrabold text-sr-navy">{w.quickTopics}</p>
          <SrTopicButtons topics={topics} hidden={hidden} />
        </div>
      )}
      <Link href="/blog" className={`inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] font-extrabold text-sr-gold-ink underline-offset-4 hover:underline ${focusNavy}`}>
        {w.allJournalCategories} <span aria-hidden="true">←</span>
      </Link>
    </>
  );
  const box = <SrQuizBand size="rail" tone="light" card={{ eyebrow: '', title: routeBox.title, body: routeBox.body, href: routeBox.href }} action={routeBox.action} />;

  const empty = nothing && (
    <SrEmptyState
      headingLevel={2}
      tone="dashed"
      art="route"
      title={
        state.category && !categoryKnown ? (
          w.emptyCategory
        ) : state.category ? (
          <>
            {w.emptySearchIn(categoryLabel ?? state.category)[0]}
            <bdi>{state.q}</bdi>
            {w.emptySearchIn(categoryLabel ?? state.category)[1]}
          </>
        ) : (
          <>
            {w.emptySearch[0]}
            <bdi>{state.q}</bdi>
            {w.emptySearch[1]}
          </>
        )
      }
      body={w.emptySearchBody}
      action={
        state.category && categoryKnown && allCount > 0
          ? { label: w.searchAllCategories, href: `/fa${archiveHref(state, { category: '', page: 1 })}` }
          : state.category
            ? { label: w.clearFilters, href: '/fa/blog' }
            : { label: w.clearSearch, href: '/fa/blog' }
      }
    >
      <div className="mt-2 flex w-full flex-col items-center gap-3">
        {!state.category && <SrTopicButtons topics={topics} hidden={hidden} center />}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 max-sm:flex-col max-sm:items-stretch">
          {state.category && categoryKnown && allCount > 0 && (
            <Link href="/blog" className={`inline-flex min-h-11 items-center justify-center px-2 text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
              {w.clearFilters}
            </Link>
          )}
          {!state.category && (
            <>
              <Link href="/faq" className={`inline-flex min-h-11 items-center justify-center px-2 text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                {w.faqLink}
              </Link>
              <Link href="/destinations" className={`inline-flex min-h-11 items-center justify-center px-2 text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                {w.guidesHeading}
              </Link>
            </>
          )}
        </div>
      </div>
    </SrEmptyState>
  );

  return (
    <div data-sr-journal="" className="w-full bg-sr-blush font-sr text-sr-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]">
      <header className="border-b border-sr-line-light bg-sr-mist">
        <div className={`${wrap} pb-8 pt-7`}>
          <JournalCrumbs items={[{ label: w.home, href: '/' }, { label: w.title, href: '/blog' }, { label: w.searchCrumb }]} />
          <div className="mb-5 flex flex-col gap-2">
            <div className="flex items-center gap-[18px]">
              <h1 className="text-[26px] font-black leading-[1.25] text-sr-navy md:text-[28px] lg:text-[clamp(26px,2.8vw,35px)]">{w.searchTitle}</h1>
              <SrRouteMark draw className="h-[22px] w-[132px] shrink-0 max-[399px]:hidden" />
            </div>
            <p className="max-w-[60ch] text-sm leading-[1.85] text-sr-ink md:text-[15px]">{w.subtitle}</p>
          </div>
          <div className="rounded-sr-panel border border-sr-line-light border-s-2 border-s-sr-gold bg-white px-5 py-[18px] shadow-sr-card">
            <SrBlogSearch key={`${state.q}|${state.category}|${state.sort}|${state.page}`} size="card" defaultQuery={state.q} hidden={hidden} meta={status} />
          </div>
        </div>
      </header>

      <SrScopeProvider counts={counts}>
        <div className="bg-white">
          <div className={wrap}>
            <div className="flex flex-wrap items-center justify-between gap-3.5 border-b border-sr-line-light pb-[18px] pt-5">
              {state.page === 1 ? (
                <SrScopeSwitch />
              ) : (
                <p className="text-[13px] font-extrabold text-sr-navy">
                  {w.scopeArticles} <span className="font-sr-num text-sr-gold-ink">{toPersianDigits(totalCount)}</span>
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 max-md:w-full max-sm:flex-col max-sm:items-stretch md:justify-end">
                <SrCategorySelect value={state.category} options={categories} allCount={allCount} hidden={{ q: state.q, sort: hidden.sort }} />
                <SrSortSelect value={hidden.sort} options={SEARCH_SORTS} hidden={{ q: state.q, category: state.category }} />
              </div>
            </div>

            <div className="grid gap-7 pb-10 pt-[26px] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
              <div className="min-w-0">
                <details className="group mb-6 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint lg:hidden">
                  <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between px-5 py-3 text-[14px] font-black text-sr-navy ${focusNavy}`}>
                    {w.refine}
                    <span aria-hidden="true" className="transition-transform duration-150 group-open:rotate-180">
                      ⌄
                    </span>
                  </summary>
                  <div className="flex flex-col gap-4 px-5 pb-5">{refine}</div>
                </details>

                <SrSearchBusy key={`${state.q}|${state.category}|${state.sort}|${state.page}`}>
                  {nothing ? (
                    empty
                  ) : (
                    <>
                      {guidesShown && (
                        <SrScopeBlock kind="guides" className="mb-8">
                          <section aria-labelledby="guides" className="flex flex-col gap-3">
                            <h2 id="guides" tabIndex={-1} className="scroll-mt-[104px] text-[16.5px] font-black text-sr-navy outline-none">
                              {w.guidesResults}
                            </h2>
                            <ul className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-1">
                              {guideHits.map((h, i) => (
                                <Reveal as="li" key={h.href} delay={0.04 * i}>
                                  <SrGuideHit hit={h} />
                                </Reveal>
                              ))}
                            </ul>
                            {guideTotal > guideHits.length && (
                              <Link href="/destinations" className={`inline-flex min-h-11 items-center gap-1.5 self-start text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                                {w.moreGuides} <span aria-hidden="true">←</span>
                              </Link>
                            )}
                          </section>
                        </SrScopeBlock>
                      )}

                      <SrScopeBlock kind="articles">
                        <section aria-labelledby="results" className="flex flex-col gap-4">
                          <h2 id="results" tabIndex={-1} className="scroll-mt-[104px] text-[16.5px] font-black text-sr-navy outline-none">
                            {w.articlesResults}
                          </h2>
                          {articles.length === 0 ? (
                            <p className="rounded-sr-row border border-dashed border-sr-line-light bg-sr-blush-tint px-4 py-3 text-[13.5px] font-bold leading-[1.8] text-sr-ink-muted">{w.fewArticles}</p>
                          ) : (
                            <ul className="flex flex-col gap-4">
                              {articles.map((a, i) => (
                                <Reveal as="li" key={a.id} delay={i < 2 ? 0 : 0.04 * (i - 1)}>
                                  <SrArticleCard article={a} variant="result" headingLevel={3} eager={i < 2} highlight={state.q} />
                                </Reveal>
                              ))}
                            </ul>
                          )}
                          <SrPager variant="full" page={state.page} totalPages={totalPages} hrefFor={pageHref} label={w.resultsPager} />
                        </section>
                      </SrScopeBlock>
                    </>
                  )}
                </SrSearchBusy>

                <div className="mt-8 lg:hidden">{box}</div>
              </div>

              <aside aria-label={w.refine} className="hidden lg:block">
                <div className="sticky top-[104px] flex max-h-[calc(100vh-128px)] flex-col gap-4 overflow-y-auto [@media(max-height:600px)]:static [@media(max-height:600px)]:max-h-none">
                  <div className="flex flex-col gap-4 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-5">
                    <h2 className="text-[16.5px] font-black text-sr-navy">{w.refine}</h2>
                    {refine}
                  </div>
                  {box}
                </div>
              </aside>
            </div>
          </div>
        </div>
      </SrScopeProvider>
    </div>
  );
}
