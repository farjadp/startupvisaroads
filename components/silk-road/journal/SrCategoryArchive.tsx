// ============================================================================
// Component: components/silk-road/journal/SrCategoryArchive.tsx
// Template 11, a magazine shelf (spec design/silk-road/specs/11-category.md):
// /fa/blog/category/[slug] with website v2 on. Server component. A navy
// masthead (crumbs, the live «آرشیو مجموعه» eyebrow, h1 = the live category
// label, the live description, the live count line, the guide and back links;
// the licensed country photo only on a country shelf), then the library
// island: country tabs from real tags, search and sort over the rendered
// rows, sidebar guides and the other shelves. Every article and category
// link is in the server HTML. JSON-LD is the live page's (renderCategoryV2).
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import { breadcrumbJsonLd, collectionPageJsonLd, SITE_URL } from '@/lib/seo';
import { faCategoryGuide, faCategoryLabel } from '@/lib/fa/categories';
import { toPersianDigits } from '@/lib/fa/format';
import { buildAtlas } from '@/lib/silk-road/atlas';
import {
  categoryGuideKeys,
  categoryItems,
  categoryPhoto,
  countryFacet,
  rowHaystack,
  toJournalArticle,
  type JournalRecord,
} from '@/lib/silk-road/journal';
import { journalCounts } from '@/lib/silk-road/journal-data';
import SrArticleCard from './SrArticleCard';
import SrCategoryIndex from './SrCategoryIndex';
import SrCategoryLibrary from './SrCategoryLibrary';
import SrGuideCard from './SrGuideCard';
import SrRouteMark from './SrRouteMark';
import { journalWords as w, focusGold } from './ui';

const wrap = 'mx-auto w-full max-w-sr-desk px-5 md:px-8 min-[1344px]:px-0';

/** The live page's strings (category/[slug]/page.tsx `t`, fa). */
const LIVE = {
  archiveTitle: 'آرشیو مجموعه',
  backToBlog: 'بازگشت به مجله خبری',
  articleCount: (n: number) => `${toPersianDigits(n)} مقاله پیدا شد.`,
  emptyState: 'هنوز مقاله‌ای در این مجموعه منتشر نشده است.',
};

export async function renderCategoryV2(
  locale: string,
  data: { category: { slug: string; name: string }; articles: JournalRecord[] },
): Promise<React.ReactElement> {
  const { category, articles } = data;
  const label = faCategoryLabel(category.slug, category.name);
  const guide = faCategoryGuide(category.slug);
  const url = `${SITE_URL}/${locale}/blog/category/${category.slug}`;
  const description = guide?.description ?? `جدیدترین راهنماها و تحلیل‌های دسته‌ی «${label}» در راه‌های ویزای استارتاپ.`;

  const rows = articles.map((r) => toJournalArticle(r));
  const facet = countryFacet(rows, category.slug);
  const countryOf = new Map((facet?.countries ?? []).map((c) => [c.key, c]));
  const atlas = buildAtlas();
  const guides = categoryGuideKeys(category.slug, facet)
    .map((k) => atlas.find((e) => e.key === k))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));
  const { counts, categories } = await journalCounts(locale);
  const others = categoryItems(categories, counts).filter((c) => c.slug !== category.slug && c.count > 0);
  const photo = categoryPhoto(category.slug);

  return (
    <div data-sr-journal="" className="w-full bg-sr-blush font-sr text-sr-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]">
      <JsonLd
        data={[
          collectionPageJsonLd({ title: label, description, url, locale }),
          breadcrumbJsonLd([
            { name: 'خانه', url: `${SITE_URL}/${locale}` },
            { name: w.journalCrumb, url: `${SITE_URL}/${locale}/blog` },
            { name: label, url },
          ]),
        ]}
      />

      <header className="relative isolate overflow-hidden bg-sr-navy text-white">
        {photo && (
          <div aria-hidden="true" className="absolute inset-y-0 end-0 -z-10 w-full opacity-45 md:w-[58%] md:opacity-80">
            <Image src={`/fa/img/${photo.key}.webp`} alt="" width={1200} height={675} sizes="(min-width:768px) 58vw, 100vw" priority className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-sr-programme-scrim" />
          </div>
        )}
        <div className={`${wrap} flex min-h-[196px] flex-col gap-5 py-7 md:flex-row md:items-end md:justify-between md:gap-10`}>
          <div className="min-w-0 max-w-[64ch]">
            <nav aria-label="breadcrumb">
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-white/80">
                <li>
                  <Link href="/" className={`inline-flex min-h-11 min-w-11 items-center justify-center hover:text-white hover:underline ${focusGold}`}>
                    {w.home}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/blog" className={`inline-flex min-h-11 items-center hover:text-white hover:underline ${focusGold}`}>
                    {w.title}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">
                  {label}
                </li>
              </ol>
            </nav>
            <p className="mt-3 text-[13px] font-extrabold text-sr-saffron-soft">{LIVE.archiveTitle}</p>
            <div className="mt-1 flex items-center gap-4">
              <h1 className="text-[30px] font-black leading-[1.35] md:text-[clamp(34px,3.4vw,44px)]">{label}</h1>
              <SrRouteMark draw className="h-[22px] w-[132px] shrink-0 max-[399px]:hidden" />
            </div>
            <p className="mt-2 text-[15px] leading-[1.9] text-white/90">{description}</p>
            <p className="mt-2 text-[13.5px] font-bold text-white/80">{LIVE.articleCount(articles.length)}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 max-md:w-full sm:flex-row md:flex-col lg:flex-row">
            {guide && (
              <Link href={guide.path} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-sr-saffron px-5 text-[14px] font-black text-sr-deep transition-colors duration-150 hover:bg-sr-saffron-soft ${focusGold}`}>
                {w.fullGuide(label)} <span aria-hidden="true">←</span>
              </Link>
            )}
            <Link href="/blog" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/40 px-5 text-[14px] font-extrabold text-white transition-colors duration-150 hover:border-sr-saffron ${focusGold}`}>
              <span aria-hidden="true">→</span> {LIVE.backToBlog}
            </Link>
          </div>
        </div>
      </header>

      {articles.length === 0 ? (
        <div className={`${wrap} py-14`}>
          <div className="flex flex-col items-center gap-4 rounded-sr-panel border border-sr-line-light bg-white px-5 py-12 text-center shadow-sr-card">
            <SrRouteMark className="h-[22px] w-[132px]" />
            <p className="text-[19px] font-black text-sr-navy">{LIVE.emptyState}</p>
            <Link href="/blog" className="inline-flex min-h-11 items-center rounded-full bg-sr-navy px-6 text-sm font-extrabold text-white hover:bg-sr-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-navy">
              {w.allInMagazine}
            </Link>
          </div>
        </div>
      ) : (
        <SrCategoryLibrary
          slug={category.slug}
          archiveHref="/blog?page=2"
          facet={facet ? { countries: facet.countries } : null}
          guidesSub={category.slug === 'european-visas' ? w.guidesSubEurope : null}
          rows={rows.map((a, order) => {
            const keys = facet?.bySlug[a.slug] ?? [];
            const names = keys.map((k) => countryOf.get(k)).filter((c): c is NonNullable<typeof c> => Boolean(c));
            return {
              slug: a.slug,
              order,
              minutes: a.minutes,
              countries: keys,
              haystack: rowHaystack(a, names.map((c) => c.name)),
              node: <SrArticleCard article={a} variant="row" size="lg" headingLevel={2} eager={order < 2} countries={facet ? names : undefined} />,
            };
          })}
          guides={guides.map((g) => ({ key: g.key, node: <SrGuideCard entry={g} /> }))}
          shelves={
            others.length > 0 ? (
              <section>
                <h3 className="mb-2 text-[15px] font-black text-sr-navy">{w.otherShelves}</h3>
                <SrCategoryIndex
                  layout="rail"
                  label={w.otherShelves}
                  items={others.map((c) => ({ slug: c.slug, label: c.label, count: c.count, href: `/blog/category/${c.slug}` }))}
                  all={{ label: w.allInMagazine, href: '/blog' }}
                />
              </section>
            ) : null
          }
        />
      )}
    </div>
  );
}
