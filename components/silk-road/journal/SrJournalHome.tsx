// ============================================================================
// Component: components/silk-road/journal/SrJournalHome.tsx
// Template 09, the magazine home /fa/blog (spec design/silk-road/specs/
// 09-magazine.md), behind the v2 switch. Server component.
//   1 masthead (white): h1 «مجله» + the ex-libris route mark, the live sub,
//     the search, the category chips (count order);
//   2 lead spread: the newest article over its photo + two briefs (clipped);
//   3 latest stories + the folio pager (every archive page, as live) and the
//     destination guides.
// Every article, category and archive link is a plain <a href> in the HTML.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import SrClip from '@/components/silk-road/SrClip';
import type { AtlasEntry } from '@/lib/silk-road/atlas';
import { archiveHref, homeSlots, type CategoryItem, type JournalArticle } from '@/lib/silk-road/journal';
import SrArticleCard from './SrArticleCard';
import SrBlogSearch from './SrBlogSearch';
import SrCategoryIndex from './SrCategoryIndex';
import SrGuideCard from './SrGuideCard';
import SrPager from './SrPager';
import SrRouteMark from './SrRouteMark';
import { journalWords as w, focusNavy } from './ui';

const wrap = 'mx-auto w-full max-w-sr-desk px-5 md:px-8 min-[1344px]:px-0';

export function JournalMasthead({
  title,
  sub,
  search,
  chips,
  crumbs,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
  search?: React.ReactNode;
  chips?: React.ReactNode;
  crumbs?: React.ReactNode;
}) {
  return (
    <header className="border-b border-sr-line-light bg-white">
      <div className={`${wrap} pt-7`}>
        {crumbs}
        <div className="flex flex-col gap-5 pb-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="min-w-0">
            <div className="flex items-center gap-4">
              <h1 className="text-[32px] font-black leading-[1.3] text-sr-navy md:text-[clamp(34px,3.4vw,44px)]">{title}</h1>
              <SrRouteMark draw className="h-[22px] w-[132px] shrink-0 max-[399px]:hidden" />
            </div>
            {sub && <p className="mt-2 max-w-[62ch] text-[15px] leading-[1.9] text-sr-ink-muted">{sub}</p>}
          </div>
          {search && <div className="w-full md:w-[380px] md:shrink-0">{search}</div>}
        </div>
        {chips}
      </div>
    </header>
  );
}

export default function SrJournalHome({
  featured,
  grid,
  categories,
  totalPages,
  guides,
}: {
  featured: JournalArticle | null;
  grid: JournalArticle[];
  categories: CategoryItem[];
  totalPages: number;
  guides: AtlasEntry[];
}) {
  const { lead, briefs, stories } = homeSlots(featured, grid);
  const chips =
    categories.length > 0 ? (
      <SrCategoryIndex
        layout="bar"
        label={w.categoriesNav}
        all={{ label: w.allArticles, href: '/blog', current: true }}
        items={categories.map((c) => ({ slug: c.slug, label: c.label, href: `/blog/category/${c.slug}` }))}
      />
    ) : null;

  return (
    <div className="w-full bg-sr-blush font-sr text-sr-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]">
      <JournalMasthead title={w.title} sub={w.subtitle} search={<SrBlogSearch size="mast" />} chips={chips} />

      {!lead ? (
        <section className={`${wrap} py-14`}>
          <div className="flex flex-col items-center gap-4 rounded-sr-panel border border-sr-line-light bg-white px-6 py-12 text-center shadow-sr-card">
            <SrRouteMark className="h-[22px] w-[132px]" />
            <h2 className="text-[22px] font-black text-sr-navy">{w.emptyMagazine}</h2>
            <Link href="/destinations" className={`inline-flex min-h-11 items-center rounded-full bg-sr-navy px-6 text-sm font-extrabold text-white hover:bg-sr-deep ${focusNavy}`}>
              {w.guidesHeading}
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section aria-label={w.featuredBadge} className="border-b border-sr-line-light bg-white">
            <div className={`${wrap} grid items-start gap-8 pb-11 pt-8 ${briefs.length ? 'lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]' : ''}`}>
              <SrArticleCard article={lead} variant="lead" headingLevel={2} priority />
              {briefs.length > 0 && (
                <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-1 lg:content-start">
                  <SrClip className="absolute -top-5 end-6 z-10 hidden h-[44px] w-[38px] -rotate-[4deg] motion-safe:animate-sr-fade [animation-duration:250ms] lg:block" />
                  {briefs.map((a, i) => (
                    <Reveal key={a.id} delay={0.07 * i}>
                      <SrArticleCard article={a} variant="brief" headingLevel={3} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section aria-labelledby="journal-latest" className="border-b border-sr-line-light">
            <div className={`${wrap} grid gap-11 pb-14 pt-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.72fr)]`}>
              <div className="min-w-0">
                {stories.length > 0 ? (
                  <>
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-sr-navy pb-3">
                      <h2 id="journal-latest" className="text-[24px] font-black text-sr-navy md:text-[28px]">
                        {w.latest}
                      </h2>
                      {totalPages > 1 && (
                        <Link href={archiveHref({ q: '', category: '', sort: 'newest' }, { page: 2 })} className={`inline-flex min-h-11 items-center text-[14px] font-extrabold text-sr-gold-ink underline-offset-4 hover:underline ${focusNavy}`}>
                          {w.archiveLink} <span aria-hidden="true" className="ms-1">←</span>
                        </Link>
                      )}
                    </div>
                    <div>
                      {stories.map((a, i) => (
                        <Reveal key={a.id} delay={0.06 * Math.min(i, 5)}>
                          <SrArticleCard article={a} variant="row" headingLevel={3} />
                        </Reveal>
                      ))}
                    </div>
                  </>
                ) : (
                  <h2 id="journal-latest" className="sr-only">
                    {w.latest}
                  </h2>
                )}
                <SrPager variant="folio" page={1} totalPages={totalPages} hrefFor={(p) => archiveHref({ q: '', category: '', sort: 'newest' }, { page: p })} />
              </div>

              {guides.length > 0 && (
                <aside aria-labelledby="journal-guides" className="min-w-0">
                  <h2 id="journal-guides" className="mb-4 text-[19px] font-black text-sr-navy">
                    {w.guidesHeading}
                  </h2>
                  <ul className="grid gap-3 md:grid-cols-3 lg:grid-cols-1">
                    {guides.map((g, i) => (
                      <Reveal as="li" key={g.key} delay={0.06 * i}>
                        <SrGuideCard entry={g} />
                      </Reveal>
                    ))}
                  </ul>
                </aside>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
