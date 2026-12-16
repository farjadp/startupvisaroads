// ============================================================================
// Component: components/silk-road/journal/SrJournalEn.tsx
// The English v2 magazine index and category pages (/en/blog, /en/blog?…,
// /en/blog/category/[slug]) when siteV2TemplateFor('en', 'blog') is on.
//
// Not the Persian templates 09/10/11: those carry Persian-only parts (the
// guides atlas, country facets, sort, search template 16, 404 past the last
// page). The English pages keep the live English page — same data
// (getBlogIndexData / getCategoryArchiveData), page size, pagination, words,
// heading levels (index: h1, featured h2, "Latest Publications" h3, cards
// h4; category: h1, cards h2), links and JSON-LD — in the Silk Road look.
// Server components; search is a plain GET form (works without JS).
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import { SR_LTR_LEADING } from '@/components/silk-road/ltr-leading';
import SrCover from './SrCover';
import SrRouteMark from './SrRouteMark';
import { focusNavy, journalWordsEn as w, stretched } from './ui';

export type EnCardArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  category: { slug: string; name: string } | null;
  /** The live reading-time label (computeReadingTime(content, 'en')). */
  readingTime: string;
};

/** The live English category page's eyebrow. */
const COLLECTION_ARCHIVE = 'Collection Archive';

const ROOT = `w-full bg-white font-sr text-sr-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)] [--font-serif:var(--font-sr-text)] [--font-space:var(--font-sr-text)] ${SR_LTR_LEADING}`;
const wrap = 'mx-auto w-full max-w-sr-desk px-5 md:px-8 min-[1344px]:px-0';
const titleLink = `${stretched} focus-visible:after:outline-sr-navy transition-colors duration-150 group-hover:text-sr-gold-ink`;

function Chip({ href, current, children }: { href: string; current: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`inline-flex min-h-11 items-center rounded-full border px-4 text-[13px] font-extrabold transition-colors duration-150 ${focusNavy} ${
        current ? 'border-sr-navy bg-sr-navy text-white' : 'border-sr-line-light bg-white text-sr-navy hover:border-sr-saffron hover:bg-sr-blush-tint'
      }`}
    >
      {children}
    </Link>
  );
}

function Meta({ a }: { a: EnCardArticle }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-extrabold text-sr-gold-ink">
      {a.category && <span>{a.category.name}</span>}
      {a.category && <span aria-hidden="true">·</span>}
      <span>{a.readingTime}</span>
    </p>
  );
}

/** One link per card (the title's anchor stretched over it), as the Persian cards. */
export function EnCard({ a, as: H, featured = false, priority = false }: { a: EnCardArticle; as: 'h2' | 'h4'; featured?: boolean; priority?: boolean }) {
  const cover = (
    <SrCover
      src={a.coverImage}
      alt={a.title}
      categorySlug={a.category?.slug}
      categoryLabel={a.category?.name}
      sizes={featured ? '(min-width:1024px) 680px, 100vw' : '(min-width:1280px) 600px, (min-width:768px) 50vw, 100vw'}
      priority={priority}
    />
  );
  if (featured)
    return (
      <article className="group relative grid overflow-hidden rounded-[18px] border border-sr-line-light bg-white md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="aspect-[16/9] overflow-hidden bg-sr-blush">{cover}</div>
        <div className="flex flex-col justify-center gap-3 p-6 md:p-8">
          <Meta a={a} />
          <H className="text-[24px] font-black leading-[1.3] text-sr-navy [text-wrap:balance] md:text-[clamp(24px,2.4vw,32px)]">
            <Link href={`/blog/${a.slug}`} className={titleLink}>
              {a.title}
            </Link>
          </H>
          {a.excerpt && <p className="line-clamp-3 text-[15px] leading-[1.75] text-sr-ink">{a.excerpt}</p>}
          <span aria-hidden="true" className="mt-2 inline-flex min-h-10 w-fit items-center rounded-full border border-sr-navy/40 px-4 text-[13px] font-extrabold text-sr-navy transition-colors duration-150 group-hover:border-sr-saffron group-hover:bg-sr-saffron group-hover:text-sr-deep">
            {w.readArticle} →
          </span>
        </div>
      </article>
    );
  return (
    <article className="group relative flex h-full flex-col gap-2.5 border-b border-sr-line-light pb-6">
      <div className="aspect-[16/9] overflow-hidden rounded-sr-strip border border-sr-line-light bg-sr-blush">{cover}</div>
      <Meta a={a} />
      <H className="text-[19px] font-black leading-[1.4] text-sr-navy">
        <Link href={`/blog/${a.slug}`} className={titleLink}>
          {a.title}
        </Link>
      </H>
      {a.excerpt && <p className="line-clamp-3 text-sm leading-[1.75] text-sr-ink-muted">{a.excerpt}</p>}
      <span aria-hidden="true" className="mt-auto pt-1 text-[13px] font-extrabold text-sr-navy transition-colors duration-150 group-hover:text-sr-gold-ink">
        {w.readArticle} →
      </span>
    </article>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-sr-panel border border-dashed border-sr-line-light bg-sr-blush-tint px-6 py-14 text-center">
      <SrRouteMark className="h-[22px] w-[132px]" />
      <p className="text-[17px] font-bold text-sr-ink-muted">{text}</p>
    </div>
  );
}

/** The live pager: "Page N of M", previous, every page number, next. At the ends previous/next are not links. */
function Pager({ page, totalPages, hrefFor }: { page: number; totalPages: number; hrefFor: (p: number) => string }) {
  if (totalPages <= 1) return null;
  const btn = `inline-flex min-h-11 items-center gap-1.5 rounded-full border px-5 text-[13px] font-extrabold ${focusNavy}`;
  const live = `${btn} border-sr-navy/40 text-sr-navy hover:border-sr-saffron hover:bg-sr-blush-tint`;
  const dead = `${btn} border-sr-line-light text-sr-ink-muted`;
  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-col items-center justify-between gap-5 border-t border-sr-line-light pt-8 sm:flex-row">
      <p className="text-sm font-bold text-sr-ink-muted">{w.pageOf(String(page), String(totalPages))}</p>
      <div className="flex items-center gap-3">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className={live}>
            <span aria-hidden="true">←</span> {w.prev}
          </Link>
        ) : (
          <span aria-disabled="true" className={dead}>
            <span aria-hidden="true">←</span> {w.prev}
          </span>
        )}
        <ol className="hidden items-center gap-1.5 sm:flex">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <li key={p}>
              {p === page ? (
                <span aria-current="page" className="grid h-11 w-11 place-items-center rounded-full bg-sr-navy font-sr-num text-[13px] font-black text-white">
                  {p}
                </span>
              ) : (
                <Link href={hrefFor(p)} className={`grid h-11 w-11 place-items-center rounded-full border border-sr-line-light font-sr-num text-[13px] font-extrabold text-sr-navy hover:border-sr-saffron hover:bg-sr-blush-tint ${focusNavy}`}>
                  {p}
                </Link>
              )}
            </li>
          ))}
        </ol>
        {page < totalPages ? (
          <Link href={hrefFor(page + 1)} className={live}>
            {w.next} <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span aria-disabled="true" className={dead}>
            {w.next} <span aria-hidden="true">→</span>
          </span>
        )}
      </div>
    </nav>
  );
}

/** /en/blog with any of category, q, page (the live English index: same data and pagination). */
export function SrJournalIndexEn({
  jsonLd,
  categories,
  activeCategorySlug,
  searchQuery,
  page,
  totalPages,
  totalCount,
  featured,
  grid,
  pageHref,
}: {
  jsonLd: React.ReactNode;
  categories: { id: string; slug: string; name: string }[];
  activeCategorySlug?: string;
  searchQuery?: string;
  page: number;
  totalPages: number;
  totalCount: number;
  featured: EnCardArticle | null;
  grid: EnCardArticle[];
  pageHref: (p: number) => string;
}) {
  return (
    <div data-sr-journal="" className={ROOT}>
      {jsonLd}
      <section className="border-b border-sr-line-light bg-sr-blush-tint">
        <div className={`${wrap} pb-10 pt-10 md:pb-12 md:pt-14`}>
          <h1 className="text-[clamp(38px,6vw,72px)] font-black leading-[1.05] text-sr-navy">{w.title}</h1>
          <p className="mt-4 max-w-[60ch] text-[17px] leading-[1.7] text-sr-ink md:text-lg">{w.subtitle}</p>
        </div>
      </section>

      <div className="border-b border-sr-line-light bg-white">
        <div className={`${wrap} flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between`}>
          <nav aria-label={w.categoriesNav} className="flex flex-wrap gap-2">
            <Chip href="/blog" current={!activeCategorySlug}>
              {w.allArticles}
            </Chip>
            {categories.map((c) => (
              <Chip key={c.id} href={`/blog/category/${c.slug}`} current={activeCategorySlug === c.slug}>
                {c.name}
              </Chip>
            ))}
          </nav>
          <form role="search" action="/en/blog" method="get" className="relative w-full shrink-0 md:w-[300px]">
            {activeCategorySlug && <input type="hidden" name="category" value={activeCategorySlug} />}
            <label htmlFor="journal-q" className="sr-only">
              {w.searchLabel}
            </label>
            <input
              id="journal-q"
              type="search"
              name="q"
              defaultValue={searchQuery ?? ''}
              placeholder={w.searchPlaceholder}
              className="min-h-11 w-full rounded-full border border-sr-line-light bg-white pe-4 ps-11 text-sm text-sr-ink placeholder:text-sr-ink-muted focus-visible:border-sr-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-navy"
            />
            <button type="submit" aria-label={w.searchButton} className={`absolute start-0.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-sr-navy ${focusNavy}`}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          </form>
        </div>
      </div>

      <div className={`${wrap} pb-20 pt-10`}>
        {totalCount === 0 && <Empty text={w.emptyFilter} />}

        {featured && (
          <section className="mb-16">
            <p className="mb-4 flex items-center gap-2 text-xs font-extrabold text-sr-gold-ink">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-sr-saffron" />
              {w.featuredBadge}
            </p>
            <EnCard a={featured} as="h2" featured priority />
          </section>
        )}

        {grid.length > 0 && (
          <section>
            {featured && <h3 className="mb-8 border-b border-sr-line-light pb-4 text-xs font-extrabold text-sr-ink-muted">{w.latest}</h3>}
            <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2">
              {grid.map((a, i) => (
                <Reveal as="li" key={a.id} delay={i < 2 ? 0 : 0.04 * (i - 1)}>
                  <EnCard a={a} as="h4" />
                </Reveal>
              ))}
            </ul>
          </section>
        )}

        <Pager page={page} totalPages={totalPages} hrefFor={pageHref} />
      </div>
    </div>
  );
}

/** /en/blog/category/[slug] (the live English collection page: every article, no pager). */
export function SrCategoryEn({ jsonLd, name, articles }: { jsonLd: React.ReactNode; name: string; articles: EnCardArticle[] }) {
  return (
    <div data-sr-journal="" className={ROOT}>
      {jsonLd}
      <section className="border-b border-sr-line-light bg-sr-blush-tint">
        <div className={`${wrap} pb-10 pt-8 md:pb-12 md:pt-10`}>
          <Link href="/blog" className={`mb-7 inline-flex min-h-11 items-center gap-2 rounded-full border border-sr-line-light bg-white px-5 text-[13.5px] font-extrabold text-sr-navy transition-colors duration-150 hover:border-sr-saffron ${focusNavy}`}>
            <span aria-hidden="true">←</span>
            {w.back}
          </Link>
          <p className="mb-2 text-xs font-extrabold text-sr-gold-ink">{COLLECTION_ARCHIVE}</p>
          <h1 className="text-[clamp(34px,5vw,64px)] font-black leading-[1.1] text-sr-navy">{name}</h1>
          <p className="mt-3 text-sm font-bold text-sr-ink-muted">{w.countInCategory(String(articles.length))}</p>
        </div>
      </section>
      <div className={`${wrap} pb-20 pt-10`}>
        {articles.length === 0 ? (
          <Empty text={w.emptyCategory} />
        ) : (
          <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2">
            {articles.map((a, i) => (
              <Reveal as="li" key={a.id} delay={i < 2 ? 0 : 0.04 * (i - 1)}>
                <EnCard a={a} as="h2" priority={i === 0} />
              </Reveal>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
