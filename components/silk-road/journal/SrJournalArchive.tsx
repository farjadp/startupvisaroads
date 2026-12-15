// ============================================================================
// Component: components/silk-road/journal/SrJournalArchive.tsx
// Template 10, the magazine archive (spec design/silk-road/specs/
// 10-archive.md): /fa/blog?page=N, ?q=, ?category=, ?sort=oldest. Server
// component; the URL is the only state. Masthead (crumbs, h1 «آرشیو مجله»,
// back link), the category rail (sticky from lg, a chip row below), the
// toolbar (search, sort, view), the status row, six cards, the pager.
// Every article, category and page link is a plain <a href> in the HTML;
// search and sort are GET forms, never links.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import { toPersianDigits } from '@/lib/fa/format';
import { archiveHref, archiveStatus, isFilteredState, type ArchiveState, type CategoryItem, type JournalArticle } from '@/lib/silk-road/journal';
import SrArticleCard from './SrArticleCard';
import SrBlogSearch from './SrBlogSearch';
import SrCategoryIndex, { type IndexItem } from './SrCategoryIndex';
import SrPager from './SrPager';
import SrSortSelect from './SrSortSelect';
import SrViewToggle, { type JournalView } from './SrViewToggle';
import SrRouteMark from './SrRouteMark';
import { JournalMasthead } from './SrJournalHome';
import { journalWords as w, focusNavy } from './ui';

const wrap = 'mx-auto w-full max-w-sr-desk px-5 md:px-8 min-[1344px]:px-0';

/** The visible trail (no BreadcrumbList is added: the archive is noindex, spec 10 §10). */
export function JournalCrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="breadcrumb" className="mb-3">
      <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-sr-ink-muted">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {c.href ? (
              <Link href={c.href} className={`inline-flex min-h-11 min-w-11 items-center justify-center hover:text-sr-navy hover:underline ${focusNavy}`}>
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-sr-navy">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function BackPill({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-sr-line-light bg-white px-5 text-[13.5px] font-extrabold text-sr-navy transition-colors duration-150 hover:border-sr-saffron max-md:w-full max-md:justify-center ${focusNavy}`}>
      <span aria-hidden="true">→</span>
      {label}
    </Link>
  );
}

export default function SrJournalArchive({
  state,
  articles,
  categories,
  categoryLabel,
  totalCount,
  allCount,
  totalPages,
  liveTotal,
  view,
}: {
  state: ArchiveState;
  articles: JournalArticle[];
  /** Every category with ≥ 1 live article, counts for the current search. */
  categories: CategoryItem[];
  categoryLabel: string | null;
  /** Articles in this state (search/category applied). */
  totalCount: number;
  /** Live articles for the current search, all categories (the «همه» counter). */
  allCount: number;
  totalPages: number;
  /** Every live Persian article (the search hint's scope). */
  liveTotal: number;
  view: JournalView;
}) {
  const filtered = isFilteredState(state);
  const keep = Boolean(state.q || state.sort === 'oldest');
  const items: IndexItem[] = categories.map((c) => ({
    slug: c.slug,
    label: c.label,
    count: c.count,
    current: state.category === c.slug,
    disabled: c.count === 0 && state.category !== c.slug,
    // No search or sort: the canonical, indexable category page (template 11).
    href: keep ? archiveHref(state, { category: c.slug, page: 1 }) : `/blog/category/${c.slug}`,
  }));
  const all = { label: w.allCategories, href: keep ? archiveHref(state, { category: '', page: 1 }) : '/blog', count: allCount, current: !state.category };
  const clear = filtered ? { label: w.clearFilters, href: '/blog' } : null;
  const pageHref = (p: number) => {
    const h = archiveHref(state, { page: p });
    return h === '/blog' ? h : `${h}#archive-list`;
  };
  const hidden = { category: state.category, sort: state.sort === 'oldest' ? 'oldest' : '' };

  return (
    <div data-sr-journal="" className="w-full bg-sr-blush font-sr text-sr-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]">
      <JournalMasthead
        crumbs={<JournalCrumbs items={[{ label: w.home, href: '/' }, { label: w.title, href: '/blog' }, { label: w.archiveCrumb }]} />}
        title={w.archiveTitle}
        search={<div className="flex md:justify-end"><BackPill href="/blog" label={w.back} /></div>}
      />

      <div className="bg-white">
        <div className={`${wrap} grid gap-8 pb-16 pt-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10`}>
          <div className="min-w-0 lg:hidden">
            <SrCategoryIndex layout="bar" label={w.categoriesNav} items={items} all={{ ...all, label: w.allShort }} clear={clear} />
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-[104px] max-h-[calc(100vh-128px)] overflow-y-auto [@media(max-height:600px)]:static [@media(max-height:600px)]:max-h-none">
              <SrCategoryIndex layout="rail" label={w.categoriesNav} heading={w.railHeading} items={items} all={all} clear={clear} />
            </div>
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-start gap-3 md:gap-4">
              <div className="relative min-w-0 flex-1 basis-full md:basis-[320px]">
                <SrBlogSearch size="toolbar" defaultQuery={state.q} hidden={hidden} hint={w.searchHint(toPersianDigits(liveTotal))} />
                {state.q && (
                  <Link href={archiveHref(state, { q: '', page: 1 })} className={`-mt-1 ms-5 inline-flex min-h-11 items-center gap-1.5 text-[12.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                    <span aria-hidden="true">×</span>
                    {w.clearSearch}
                  </Link>
                )}
              </div>
              <div className="flex items-center gap-3 max-md:w-full max-md:justify-end">
                <SrSortSelect value={state.sort === 'oldest' ? 'oldest' : 'newest'} hidden={{ q: state.q, category: state.category }} />
                <SrViewToggle initial={view} targetId="archive-list" />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-sr-line-light pb-3 text-[13.5px] font-bold">
              <p aria-live="polite" className="text-sr-navy">
                {archiveStatus(state, totalCount, categoryLabel)}
              </p>
              {totalPages > 1 && <p className="text-sr-ink-muted">{w.pageOf(toPersianDigits(state.page), toPersianDigits(totalPages))}</p>}
            </div>

            <h2 className="sr-only">{w.listHeading}</h2>
            {articles.length === 0 ? (
              <div className="mt-8 flex flex-col items-center gap-4 rounded-sr-panel border border-sr-line-light bg-white px-6 py-12 text-center shadow-sr-card">
                <SrRouteMark className="h-[22px] w-[132px]" />
                <h3 className="text-[21px] font-black leading-[1.5] text-sr-navy">{state.category && !state.q ? w.emptyCategory : w.emptyFilter}</h3>
                <p className="max-w-[46ch] text-sm leading-[1.85] text-sr-ink-muted">{w.emptyFilterBody}</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/blog" className={`inline-flex min-h-11 items-center rounded-full bg-sr-navy px-6 text-sm font-extrabold text-white hover:bg-sr-deep ${focusNavy}`}>
                    {w.clearFilters}
                  </Link>
                  <Link href="/destinations" className={`inline-flex min-h-11 items-center px-3 text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
                    {w.guidesHeading}
                  </Link>
                </div>
              </div>
            ) : (
              <ul
                id="archive-list"
                tabIndex={-1}
                data-view={view}
                className="group/view mt-6 grid scroll-mt-[104px] gap-x-6 gap-y-7 outline-none min-[480px]:grid-cols-2 lg:grid-cols-3 data-[view=list]:!grid-cols-1 data-[view=list]:gap-y-0"
              >
                {articles.map((a, i) => (
                  <Reveal as="li" key={a.id} delay={i < 3 ? 0 : 0.04 * (i - 2)}>
                    <SrArticleCard article={a} variant="grid" headingLevel={3} eager={i < 3} />
                  </Reveal>
                ))}
              </ul>
            )}

            {articles.length > 0 && <SrPager variant="full" page={state.page} totalPages={totalPages} hrefFor={pageHref} />}
          </div>
        </div>
      </div>
    </div>
  );
}
