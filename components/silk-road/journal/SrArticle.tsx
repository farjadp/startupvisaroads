// ============================================================================
// Component: components/silk-road/journal/SrArticle.tsx
// Template 12, the article (spec design/silk-road/specs/12-article.md) with
// website v2 on. Server component; the page passes the live data, the live
// JSON-LD array (unchanged) and the body after the live extraction,
// related-box injection and sanitizeHtml; normaliseBody restyles it without
// changing a word. Every live block survives: breadcrumb, h1, byline with
// reviewer and both dates, cover, short answer, quick facts, SUV notice,
// body with the related box, the app card, FAQ, recommended service, the
// contact card, tags and sharing. Added: reading line, contents, text size,
// a Telegram share link, the sources after the FAQ, two related cards.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import Faq from '@/components/fa/motion/Faq';
import ArticleAppCard from '@/components/blog/ArticleAppCard';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import SrToolClicks from '@/components/silk-road/tools/SrToolClicks';
import type { AppCardCopy } from '@/content/app-card';
import { suvPillarStatus } from '@/content/fa/suv-status';
import SuvStatusNotice from '@/components/SuvStatusNotice';
import { SR_LTR_LEADING } from '@/components/silk-road/ltr-leading';
import { isDataImageUrl } from '@/lib/seo';
import type { AtlasEntry } from '@/lib/silk-road/atlas';
import type { JournalArticle } from '@/lib/silk-road/journal';
import type { NormalisedBody } from '@/lib/silk-road/article-body';
import VideoCard from '@/components/fa/VideoCard';
import { splitVideos } from '@/lib/silk-road/article-videos';
import SrArticleNextStep from './SrArticleNextStep';
import SrArticleCard from './SrArticleCard';
import SrArticleToc from './SrArticleToc';
import SrReadingProgress from './SrReadingProgress';
import SrReadingTools, { type ShareLink } from './SrReadingTools';
import SrRouteMark from './SrRouteMark';
import { journalWordsFor, backArrow, forwardArrow, focusNavy, focusGold, type JournalLocale } from './ui';

export const ARTICLE_BODY_ID = 'article-body';
const READING_ID = 'sr-reading';

/** The live page's strings (blog/[slug]/page.tsx `t`, fa). */
const LIVE = {
  back: 'بازگشت به مجله',
  byline: 'نویسنده',
  publishedOn: 'تاریخ انتشار',
  updatedOn: 'آخرین به‌روزرسانی',
  readingTime: 'زمان مطالعه',
  cardTitle: 'شناسنامه و اطلاعات سریع مقاله',
};

/** The live English page's strings (blog/[slug]/page.tsx `t`, en). */
const LIVE_EN: typeof LIVE = {
  back: 'Back to Journal',
  byline: 'By',
  publishedOn: 'Published',
  updatedOn: 'Updated',
  readingTime: 'Reading Time',
  cardTitle: 'Article Quick Facts',
};

/** English root: Latin faces on the shell's text stack and English line spacing (as the English guide). */
const ROOT_EN = ` [--font-serif:var(--font-sr-text)] [--font-space:var(--font-sr-text)] ${SR_LTR_LEADING}`;

/** Text size: eight rem steps on the reading column (spec 12 §5d); default 3 from sm, 2 below. */
const TEXT_STEP =
  'text-[1.125rem] sm:text-[1.1875rem] data-[text-step="0"]:!text-[1rem] data-[text-step="1"]:!text-[1.0625rem] data-[text-step="2"]:!text-[1.125rem] data-[text-step="3"]:!text-[1.1875rem] data-[text-step="4"]:!text-[1.25rem] data-[text-step="5"]:!text-[1.3125rem] data-[text-step="6"]:!text-[1.375rem] data-[text-step="7"]:!text-[1.4375rem]';

/** The body's look (spec 12 §5h): one class string, descendant variants, sizes in em so the text step scales them. */
const proseParts = (en: boolean) => [
  'leading-[2] text-sr-ink [overflow-wrap:anywhere] sm:[overflow-wrap:normal]',
  '[&>*+*]:mt-[1.1em]',
  '[&_h2]:mt-[2em] [&_h2]:text-[1.35em] [&_h2]:font-black [&_h2]:leading-[1.5] [&_h2]:text-sr-navy',
  '[&_h3]:mt-[1.6em] [&_h3]:text-[1.12em] [&_h3]:font-black [&_h3]:leading-[1.6] [&_h3]:text-sr-navy',
  '[&_strong]:font-extrabold [&_strong]:text-sr-navy [&_em]:not-italic [&_em]:font-bold',
  '[&_a]:font-bold [&_a]:text-sr-gold-ink [&_a]:underline [&_a]:decoration-1 [&_a]:underline-offset-4 hover:[&_a]:text-sr-navy [&_a:focus-visible]:rounded-sm [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-sr-navy',
  '[&_sup_a]:no-underline [&_sup]:text-[0.7em]',
  en ? '[&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-6 [&_ol]:ps-6 [&_li]:mt-[0.5em] [&_li::marker]:text-sr-gold-ink' : '[&_ul]:list-disc [&_ol]:[list-style-type:persian] [&_ul]:ps-6 [&_ol]:ps-6 [&_li]:mt-[0.5em] [&_li::marker]:text-sr-gold-ink',
  '[&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-sr-strip',
  '[&_[data-sr=note]]:rounded-sr-strip [&_[data-sr=note]]:border-s-4 [&_[data-sr=note]]:border-sr-saffron [&_[data-sr=note]]:bg-sr-blush-tint [&_[data-sr=note]]:p-5',
  '[&_[data-sr=table]]:overflow-x-auto [&_[data-sr=table]]:rounded-sr-strip [&_[data-sr=table]]:border [&_[data-sr=table]]:border-sr-line-light [&_[data-sr=table]:focus-visible]:outline [&_[data-sr=table]:focus-visible]:outline-2 [&_[data-sr=table]:focus-visible]:outline-sr-navy',
  '[&_table]:w-full [&_table]:border-collapse [&_table]:text-[0.88em] [&_th]:bg-sr-blush-tint [&_th]:p-3 [&_th]:text-start [&_th]:font-black [&_th]:text-sr-navy [&_td]:border-t [&_td]:border-sr-line-light [&_td]:p-3 [&_td]:align-top [&_td:first-child]:font-bold [&_td:first-child]:text-sr-navy',
  '[&_[data-sr=figure]]:my-[1.6em] [&_[data-sr=figure]]:overflow-hidden [&_[data-sr=figure]]:rounded-sr-strip [&_[data-sr=figure]]:border [&_[data-sr=figure]]:border-sr-line-light [&_[data-sr=figure]]:bg-white',
  '[&_[data-sr=figure-scroll]]:flex [&_[data-sr=figure-scroll]]:justify-center [&_[data-sr=figure-scroll]]:overflow-x-auto [&_[data-sr=figure-scroll]]:p-5',
  '[&_figcaption]:px-5 [&_figcaption]:py-3 [&_figcaption]:text-center [&_figcaption]:text-[0.78em] [&_figcaption]:leading-[1.8] [&_figcaption]:text-sr-ink-muted',
  '[&_[data-number-figure]]:my-[1.6em] [&_[data-number-figure]]:overflow-hidden [&_[data-number-figure]]:rounded-sr-strip',
  '[&_[data-sr=related]]:rounded-sr-strip [&_[data-sr=related]]:border-s-4 [&_[data-sr=related]]:border-sr-saffron [&_[data-sr=related]]:bg-sr-blush-tint [&_[data-sr=related]]:p-5',
  '[&_[data-sr=related-label]]:mb-1.5 [&_[data-sr=related-label]]:block [&_[data-sr=related-label]]:text-[12px] [&_[data-sr=related-label]]:font-extrabold [&_[data-sr=related-label]]:text-sr-gold-ink',
  '[&_[data-sr=related]_a]:block [&_[data-sr=related]_a]:text-[1.0em] [&_[data-sr=related]_a]:font-black [&_[data-sr=related]_a]:text-sr-navy [&_[data-sr=related]_a]:no-underline hover:[&_[data-sr=related]_a]:text-sr-gold-ink',
  // Link cards (<ul class="link-cards">, marked data-sr=links by lib/silk-road/article-body).
  '[&_[data-sr=links]]:my-[1.6em] [&_[data-sr=links]]:grid [&_[data-sr=links]]:list-none [&_[data-sr=links]]:gap-3 [&_[data-sr=links]]:p-0 sm:[&_[data-sr=links]]:grid-cols-2 [&_[data-sr=links]>li]:m-0 [&_[data-sr=links]>li]:p-0 [&_[data-sr=links]>li]:before:hidden',
  '[&_[data-sr=links]_a]:relative [&_[data-sr=links]_a]:flex [&_[data-sr=links]_a]:h-full [&_[data-sr=links]_a]:flex-col [&_[data-sr=links]_a]:gap-1 [&_[data-sr=links]_a]:rounded-sr-panel [&_[data-sr=links]_a]:border [&_[data-sr=links]_a]:border-sr-line-light [&_[data-sr=links]_a]:bg-white [&_[data-sr=links]_a]:p-5 [&_[data-sr=links]_a]:pe-10 [&_[data-sr=links]_a]:no-underline [&_[data-sr=links]_a]:shadow-sm [&_[data-sr=links]_a]:transition-colors hover:[&_[data-sr=links]_a]:border-sr-saffron hover:[&_[data-sr=links]_a]:bg-sr-blush-tint',
  '[&_[data-sr=link-title]]:text-[1.02em] [&_[data-sr=link-title]]:font-black [&_[data-sr=link-title]]:text-sr-navy [&_[data-sr=link-sub]]:text-[0.85em] [&_[data-sr=link-sub]]:font-bold [&_[data-sr=link-sub]]:text-sr-gold-ink',
  '[&_[data-sr=links]_a>[aria-hidden]]:absolute [&_[data-sr=links]_a>[aria-hidden]]:end-4 [&_[data-sr=links]_a>[aria-hidden]]:top-5 [&_[data-sr=links]_a>[aria-hidden]]:text-sr-gold-ink',
  // Price cards (class="vr-prices" in hand-written articles, marked by lib/silk-road/article-body).
  '[&_[data-sr=prices]]:my-[1.4em] [&_[data-sr=prices]]:grid [&_[data-sr=prices]]:gap-3 sm:[&_[data-sr=prices]]:grid-cols-3',
  '[&_[data-sr=price]]:flex [&_[data-sr=price]]:flex-col [&_[data-sr=price]]:rounded-sr-panel [&_[data-sr=price]]:border [&_[data-sr=price]]:border-sr-line-light [&_[data-sr=price]]:bg-white [&_[data-sr=price]]:p-5 [&_[data-sr=price]]:shadow-sm [&_[data-sr=price]]:transition-transform motion-safe:hover:[&_[data-sr=price]]:-translate-y-1 hover:[&_[data-sr=price]]:border-sr-saffron',
  '[&_[data-sr=price]:last-child]:border-sr-saffron [&_[data-sr=price]:last-child]:bg-sr-blush-tint',
  '[&_[data-sr=price-label]]:text-[12.5px] [&_[data-sr=price-label]]:font-extrabold [&_[data-sr=price-label]]:text-sr-gold-ink',
  '[&_[data-sr=price-amount]]:mt-1 [&_[data-sr=price-amount]]:text-[1.6em] [&_[data-sr=price-amount]]:font-black [&_[data-sr=price-amount]]:leading-tight [&_[data-sr=price-amount]]:text-sr-navy',
  '[&_[data-sr=price-unit]]:text-[0.8em] [&_[data-sr=price-unit]]:text-sr-navy/60',
  '[&_[data-sr=price-refund]]:mt-3 [&_[data-sr=price-refund]]:self-start [&_[data-sr=price-refund]]:rounded-full [&_[data-sr=price-refund]]:bg-sr-navy [&_[data-sr=price-refund]]:px-3 [&_[data-sr=price-refund]]:py-1 [&_[data-sr=price-refund]]:text-[0.82em] [&_[data-sr=price-refund]]:font-black [&_[data-sr=price-refund]]:text-white',
  '[&_[data-sr=price-note]]:mt-2 [&_[data-sr=price-note]]:text-[0.85em] [&_[data-sr=price-note]]:text-sr-navy/75',
  '[&_[data-sr=price-first]]:mt-auto [&_[data-sr=price-first]]:border-t [&_[data-sr=price-first]]:border-sr-line-light [&_[data-sr=price-first]]:pt-3 [&_[data-sr=price-first]]:text-[0.85em] [&_[data-sr=price-first]]:font-extrabold [&_[data-sr=price-first]]:text-sr-navy',
  // Four payment stages: a proportional bar that grows once, then the labelled steps.
  '[&_[data-sr=pay]]:my-[1.4em] [&_[data-sr=pay]]:rounded-sr-panel [&_[data-sr=pay]]:border [&_[data-sr=pay]]:border-sr-line-light [&_[data-sr=pay]]:bg-white [&_[data-sr=pay]]:p-5',
  '[&_[data-sr=pay-bar]]:grid [&_[data-sr=pay-bar]]:h-11 [&_[data-sr=pay-bar]]:grid-cols-[50fr_20fr_25fr_5fr] [&_[data-sr=pay-bar]]:overflow-hidden [&_[data-sr=pay-bar]]:rounded-full [&_[data-sr=pay-bar]]:origin-right motion-safe:[&_[data-sr=pay-bar]]:animate-sr-route-x',
  '[&_[data-sr=pay-bar]>span]:grid [&_[data-sr=pay-bar]>span]:place-items-center [&_[data-sr=pay-bar]>span]:overflow-hidden [&_[data-sr=pay-bar]>span]:text-[0.8em] [&_[data-sr=pay-bar]>span]:font-black',
  '[&_[data-sr=pay-s1]]:bg-sr-navy [&_[data-sr=pay-s1]]:text-white [&_[data-sr=pay-s2]]:bg-sr-navy/70 [&_[data-sr=pay-s2]]:text-white [&_[data-sr=pay-s3]]:bg-sr-saffron [&_[data-sr=pay-s3]]:text-sr-deep [&_[data-sr=pay-s4]]:bg-sr-gold-ink [&_[data-sr=pay-s4]]:text-transparent',
  '[&_[data-sr=pay-steps]]:mt-4 [&_[data-sr=pay-steps]]:grid [&_[data-sr=pay-steps]]:list-none [&_[data-sr=pay-steps]]:grid-cols-2 [&_[data-sr=pay-steps]]:gap-3 [&_[data-sr=pay-steps]]:p-0 sm:[&_[data-sr=pay-steps]]:grid-cols-4 [&_[data-sr=pay-steps]>li]:m-0 [&_[data-sr=pay-steps]>li]:flex [&_[data-sr=pay-steps]>li]:flex-col [&_[data-sr=pay-steps]>li]:border-s-4 [&_[data-sr=pay-steps]>li]:ps-3 [&_[data-sr=pay-steps]>li]:before:hidden',
  '[&_[data-sr=pay-step1]]:border-sr-navy [&_[data-sr=pay-step2]]:border-sr-navy/70 [&_[data-sr=pay-step3]]:border-sr-saffron [&_[data-sr=pay-step4]]:border-sr-gold-ink',
  '[&_[data-sr=pay-pct]]:text-[1.3em] [&_[data-sr=pay-pct]]:font-black [&_[data-sr=pay-pct]]:text-sr-navy [&_[data-sr=pay-name]]:text-[0.85em] [&_[data-sr=pay-name]]:text-sr-navy/75',
  // The inline tool card (spec tools.md §6; HTML from lib/silk-road/tool-map toolCardHtml).
  '[&_[data-sr=tool]]:my-[1.8em] [&_[data-sr=tool]]:block [&_[data-sr=tool]]:rounded-sr-panel [&_[data-sr=tool]]:border-[1.5px] [&_[data-sr=tool]]:border-sr-saffron/60 [&_[data-sr=tool]]:bg-sr-blush-tint [&_[data-sr=tool]]:p-5',
  '[&_[data-sr=tool-label]]:block [&_[data-sr=tool-label]]:text-[12px] [&_[data-sr=tool-label]]:font-extrabold [&_[data-sr=tool-label]]:text-sr-gold-ink',
  '[&_[data-sr=tool-title]]:mt-1 [&_[data-sr=tool-title]]:text-[1.12em] [&_[data-sr=tool-title]]:font-black [&_[data-sr=tool-title]]:leading-[1.6] [&_[data-sr=tool-title]]:text-sr-navy [&_[data-sr=tool]_p]:mt-1',
  '[&_[data-sr=tool]_a]:mt-3 [&_[data-sr=tool]_a]:inline-flex [&_[data-sr=tool]_a]:min-h-11 [&_[data-sr=tool]_a]:items-center [&_[data-sr=tool]_a]:gap-2 [&_[data-sr=tool]_a]:rounded-full [&_[data-sr=tool]_a]:bg-sr-navy [&_[data-sr=tool]_a]:px-5 [&_[data-sr=tool]_a]:text-[0.9em] [&_[data-sr=tool]_a]:font-black [&_[data-sr=tool]_a]:text-white [&_[data-sr=tool]_a]:no-underline hover:[&_[data-sr=tool]_a]:bg-sr-mulberry-deep hover:[&_[data-sr=tool]_a]:text-white',
  '[&_[data-sr=related]_p]:mt-1.5 [&_[data-sr=related]_p]:line-clamp-2 [&_[data-sr=related]_p]:text-[0.8em] [&_[data-sr=related]_p]:text-sr-ink-muted',
];
const PROSE = proseParts(false).join(' ');
// English tables keep whole words: below sm the body's overflow-wrap:anywhere
// shrank cells to min-content and split words ("Investmen t"); the table wrapper
// already scrolls sideways. Persian (PROSE) is unchanged.
const PROSE_EN = [...proseParts(true), '[&_table]:[overflow-wrap:normal]'].join(' ');

export type ArticleView = {
  slug: string;
  title: string;
  coverImage: string | null;
  category: { slug: string; label: string } | null;
  createdAt: Date;
  updatedAt: Date;
  date: string;
  iso: string;
  updatedDate: string;
  updatedIso: string;
  readingTime: string;
  keyTakeaway: string | null;
  tags: { id: string; name: string }[];
  faqs: { q: string; a: string }[];
};

export default function SrArticle({
  article: a,
  body,
  structuredData,
  reviewer,
  facts,
  suv,
  service,
  related,
  guide,
  canonicalUrl,
  appCard,
  locale = 'fa',
}: {
  article: ArticleView;
  body: NormalisedBody;
  structuredData: unknown[];
  /** href: the reviewer's profile (template 15), Persian only. */
  reviewer: { name: string; role: string; bio: string; href?: string } | null;
  facts: { label: string; value: string }[];
  suv: boolean;
  service: { path: string; title: string; desc: string };
  related: JournalArticle[];
  guide: AtlasEntry | null;
  canonicalUrl: string;
  appCard: AppCardCopy;
  /**
   * `en`: the English article (siteV2TemplateFor('en', 'blog')). Same blocks
   * in the same places, with the live English page's words, its heading
   * outline (FAQ questions and the contents title are not headings, «Tags»
   * stays an h4, the service h3 comes before the contact h3) and its
   * service button; LTR arrows and Latin digits. Persian is unchanged.
   */
  locale?: JournalLocale;
}) {
  const en = locale === 'en';
  const w = journalWordsFor(locale);
  const live = en ? LIVE_EN : LIVE;
  const fwd = forwardArrow(locale);
  const toc = [
    ...body.toc,
    ...(a.faqs.length ? [{ id: 'faq-heading', text: w.faq }] : []),
    ...(body.sources ? [{ id: 'sources-heading', text: w.sources }] : []),
  ];
  const showToc = toc.length >= 3;
  const enc = encodeURIComponent;
  const share: ShareLink[] = [
    { name: 'X', label: w.shareX, href: `https://twitter.com/intent/tweet?url=${enc(canonicalUrl)}&text=${enc(a.title)}` },
    { name: 'LinkedIn', label: w.shareLinkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(canonicalUrl)}` },
    { name: 'Telegram', label: w.shareTelegram, href: `https://t.me/share/url?url=${enc(canonicalUrl)}&text=${enc(a.title)}` },
  ];
  const categoryHref = a.category ? `/blog/category/${a.category.slug}` : null;

  return (
    <article data-sr-journal="" className={`w-full bg-white font-sr text-sr-ink [--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]${en ? ROOT_EN : ''}`}>
      <JsonLd data={structuredData as object[]} />
      {en ? <SrReadingProgress targetId={ARTICLE_BODY_ID} dir="ltr" /> : <SrReadingProgress targetId={ARTICLE_BODY_ID} />}

      {/* 1. Masthead */}
      <header className="border-b border-sr-line-light">
        <div className={`mx-auto grid w-full max-w-sr-article gap-7 px-5 pb-8 pt-7 md:px-8 lg:gap-9 min-[1264px]:px-0`}>
          <div className="min-w-0">
            <nav aria-label="breadcrumb" className="flex flex-wrap items-center justify-between gap-3">
              <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-sr-ink-muted">
                <li>
                  <Link href="/" className={`inline-flex min-h-11 min-w-11 items-center justify-center hover:text-sr-navy hover:underline ${focusNavy}`}>
                    {w.home}
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/blog" className={`inline-flex min-h-11 items-center hover:text-sr-navy hover:underline ${focusNavy}`}>
                    {w.journalCrumb}
                  </Link>
                </li>
                {a.category && categoryHref && (
                  <>
                    <li aria-hidden="true">/</li>
                    <li>
                      <Link href={categoryHref} className={`inline-flex min-h-11 items-center font-extrabold text-sr-navy hover:underline ${focusNavy}`}>
                        {a.category.label}
                      </Link>
                    </li>
                  </>
                )}
              </ol>
              <Link href="/blog" className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border border-sr-line-light px-4 text-[13px] font-extrabold text-sr-navy hover:border-sr-saffron ${focusNavy}`}>
                <span aria-hidden="true">{backArrow(locale)}</span> {live.back}
              </Link>
            </nav>
            <h1 className="mt-4 text-[27px] font-black leading-[1.45] text-sr-navy [text-wrap:balance] md:text-[30px] lg:text-[clamp(32px,3vw,42px)]">
              <SrLatin text={a.title} locale={locale} />
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px] leading-[1.8] text-sr-ink-muted">
              <span>
                {live.byline} <strong className="font-extrabold text-sr-navy">{w.author}</strong>
              </span>
              {reviewer && (
                <span title={reviewer.bio}>
                  {w.reviewed}{' '}
                  {reviewer.href ? (
                    <Link href={reviewer.href} className={`rounded-sm font-extrabold text-sr-navy underline decoration-sr-saffron underline-offset-4 hover:text-sr-gold-ink ${focusNavy}`}>
                      {reviewer.name}
                    </Link>
                  ) : (
                    <strong className="font-extrabold text-sr-navy">{reviewer.name}</strong>
                  )}{en ? ', ' : '، '}{reviewer.role}
                </span>
              )}
              <span>
                {live.publishedOn}: <time dateTime={a.iso}>{a.date}</time>
              </span>
              <span>
                {live.updatedOn}: <time dateTime={a.updatedIso}>{a.updatedDate}</time>
              </span>
              <span>
                {live.readingTime}: {a.readingTime}
              </span>
            </p>
          </div>
          {a.coverImage && (
            // Covers carry their own printed title: below the title block, never under text, never cropped (QA 14 Dec).
            <figure className="max-w-[760px] overflow-hidden rounded-sr-strip border border-sr-line-light bg-sr-blush">
              <Image
                src={a.coverImage}
                alt={a.title}
                width={1200}
                height={675}
                priority
                sizes="(min-width:800px) 760px, 100vw"
                unoptimized={isDataImageUrl(a.coverImage)}
                className="block aspect-[16/9] h-auto w-full object-contain"
              />
              <SrRouteMark className="mx-3 my-2 block h-[22px] w-[132px]" />
            </figure>
          )}
        </div>
      </header>

      {/* 2–4. Short answer, quick facts, SUV notice */}
      {(a.keyTakeaway || facts.length > 0 || suv) && (
        <div className="mx-auto flex w-full max-w-sr-article flex-col gap-4 px-5 pt-8 md:px-8 min-[1264px]:px-0">
          {a.keyTakeaway && (
            <aside aria-labelledby="short-answer-label" className="rounded-sr-strip border-s-4 border-sr-saffron bg-sr-navy p-5 text-white md:p-6">
              <p id="short-answer-label" className="text-[12.5px] font-extrabold text-sr-saffron-soft">
                {w.shortAnswer}
              </p>
              <p className="mt-2 text-[17px] font-bold leading-[1.95] md:text-lg">
                <SrLatin text={a.keyTakeaway} locale={locale} />
              </p>
            </aside>
          )}
          {facts.length > 0 && (
            <section aria-labelledby="ledger-label" className="rounded-sr-strip border border-sr-line-light bg-sr-blush-tint p-4 md:p-5">
              <p id="ledger-label" className="text-[12.5px] font-extrabold text-sr-navy">
                {live.cardTitle}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 md:grid-cols-3 lg:grid-cols-6">
                {facts.map((f) => (
                  <div key={f.label} className="min-w-0">
                    <dt className="text-[12.5px] font-bold text-sr-ink-muted">{f.label}</dt>
                    <dd className="mt-0.5 text-sm font-extrabold leading-[1.7] text-sr-navy">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {suv && en && <SuvStatusNotice variant="silk" />}
          {suv && !en && (
            <aside className="rounded-sr-strip border-s-4 border-sr-navy bg-sr-blush-tint p-5 text-sm leading-[1.9]">
              <p className="flex items-center gap-2 font-black text-sr-navy">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-sr-navy" />
                {suvPillarStatus.title}
              </p>
              <p className="mt-2 text-sr-ink">{suvPillarStatus.body}</p>
              <Link href="/canada-startup-visa" className={`mt-2 inline-flex min-h-11 items-center font-extrabold text-sr-navy underline underline-offset-4 ${focusNavy}`}>
                {w.suvLink}
              </Link>
            </aside>
          )}
        </div>
      )}

      {/* 5. Body band: rail (contents + tools) and the reading column */}
      <div className={`mx-auto grid w-full max-w-sr-article gap-8 px-5 pb-14 pt-8 md:px-8 min-[1264px]:px-0 ${showToc ? 'lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-12' : ''}`}>
        {showToc && (
          <aside className="hidden lg:block">
            <div className="flex flex-col gap-4 [@media(min-height:700px)]:sticky [@media(min-height:700px)]:top-[104px]">
              <nav aria-labelledby="toc-heading" className="rounded-sr-strip border border-sr-line-light bg-sr-blush-tint p-3">
                {en ? (
                  <p id="toc-heading" className="px-2 pb-1 pt-1 text-[14.5px] font-black text-sr-navy">
                    {w.toc}
                  </p>
                ) : (
                  <h2 id="toc-heading" className="px-2 pb-1 pt-1 text-[14.5px] font-black text-sr-navy">
                    {w.toc}
                  </h2>
                )}
                {en ? <SrArticleToc items={toc} mode="rail" locale="en" /> : <SrArticleToc items={toc} mode="rail" />}
              </nav>
              {en ? (
                <SrReadingTools variant="card" targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} locale="en" />
              ) : (
                <SrReadingTools variant="card" targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} />
              )}
            </div>
          </aside>
        )}

        <div className="min-w-0">
          <div className="flex flex-col gap-4 lg:hidden">
            {showToc && (
              <nav aria-label={w.toc}>
                {en ? <SrArticleToc items={toc} mode="fold" locale="en" /> : <SrArticleToc items={toc} mode="fold" />}
              </nav>
            )}
            {en ? (
              <SrReadingTools variant="row" targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} locale="en" />
            ) : (
              <SrReadingTools variant="row" targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} />
            )}
          </div>
          {!showToc && (
            <div className="mb-6 hidden lg:block">
              {en ? (
                <SrReadingTools variant="row" targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} locale="en" />
              ) : (
                <SrReadingTools variant="row" targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} />
              )}
            </div>
          )}

          <div id={READING_ID} className={`mx-auto max-w-sr-measure ${TEXT_STEP}`}>
            {/* A paragraph that is only a YouTube link renders as a click-to-play card (lib/silk-road/article-videos). */}
            <div id={ARTICLE_BODY_ID} className={`mt-6 lg:mt-0 ${en ? PROSE_EN : PROSE}`}>
              {splitVideos(body.html).map((seg, i) =>
                seg.kind === 'html' ? (
                  <div key={i} className="contents" dangerouslySetInnerHTML={{ __html: seg.html }} />
                ) : (
                  <div key={i} className="not-prose my-8">
                    <VideoCard video={{ id: seg.id, title: seg.title, tags: [] }} variant="silk" />
                  </div>
                ),
              )}
            </div>

            <SrToolClicks bodyId={ARTICLE_BODY_ID} />

            {/* Phones only, added after load below the reader's position; absent from the server HTML (live). */}
            <ArticleAppCard key={a.slug} articleId={ARTICLE_BODY_ID} locale={en ? 'en' : 'fa'} copy={appCard} look="silk" />

            {a.faqs.length > 0 && (
              <section aria-labelledby="faq-heading" className="mt-12">
                <h2 id="faq-heading" className="text-[1.35em] font-black text-sr-navy">
                  {w.faq}
                </h2>
                <div className="mt-4">
                  <Faq items={a.faqs} variant="silk" look="cards" idPrefix="faq" headingLevel={en ? 'div' : 'h3'} {...(en ? { dir: 'ltr' as const } : {})} />
                </div>
              </section>
            )}

            {body.sources && (
              <section aria-labelledby="sources-heading" className="mt-12 rounded-sr-strip border border-sr-line-light bg-sr-blush-tint p-5">
                <h2 id="sources-heading" className="text-[1.1em] font-black text-sr-navy">
                  {w.sources}
                </h2>
                {body.sources.note && <p className="mt-2 text-[0.8em] leading-[1.9] text-sr-ink-muted">{body.sources.note}</p>}
                <ol className="mt-3 flex list-decimal flex-col gap-2 ps-6 text-[0.8em] leading-[1.9] [overflow-wrap:anywhere] [&_a]:font-bold [&_a]:text-sr-gold-ink [&_a]:underline [&_a]:underline-offset-4 [&_li::marker]:font-bold [&_li::marker]:text-sr-gold-ink [&_[data-sr=where]]:text-sr-ink-muted">
                  {body.sources.items.map((s) => (
                    <li key={s.id} id={s.id} dangerouslySetInnerHTML={{ __html: s.html }} />
                  ))}
                </ol>
              </section>
            )}

            {/* Tags and sharing (live position). */}
            <div className="mt-12 flex flex-col gap-5 border-t border-sr-line-light pt-6">
              {a.tags.length > 0 && (
                <div>
                  {en ? <h4 className="text-[12.5px] font-extrabold text-sr-ink-muted">{w.tags}</h4> : <p className="text-[12.5px] font-extrabold text-sr-ink-muted">{w.tags}</p>}
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {a.tags.map((t) => (
                      <li key={t.id} className="rounded-full bg-sr-blush-tint px-3 py-1 text-[12.5px] font-bold text-sr-navy">
                        <SrLatin text={en ? `#${t.name}` : t.name} locale={locale} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {en ? (
                <SrReadingTools variant="row" textSize={false} targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} locale="en" />
              ) : (
                <SrReadingTools variant="row" textSize={false} targetId={READING_ID} canonicalUrl={canonicalUrl} share={share} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 6. After the article: the recommended service and the contact card (live h3s, live order), then related reading */}
      <div className="border-t border-sr-line-light bg-sr-blush">
        <div className="mx-auto flex w-full max-w-sr-article flex-col gap-10 px-5 py-12 md:px-8 min-[1264px]:px-0">
          {/* One in-article CTA (QA 14 Dec): the live contact card. The live recommended
              service (its h3 and link) and the route guide link ride inside it as a quiet
              second row, so no heading or internal link is lost; the free assessment is
              in the shell's closing band. */}
          {en ? (
            // English: the live order (service card, then contact card) and the live service button.
            <div className="flex flex-col gap-5 rounded-sr-panel bg-sr-navy p-6 text-white md:p-8">
              <div className="flex flex-col gap-4 border-b border-white/15 pb-5 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <p className="text-[12.5px] font-extrabold text-sr-saffron-soft">{w.serviceBadge}</p>
                  <h3 className="mt-1 text-lg font-black">{service.title}</h3>
                  <p className="mt-1 max-w-[60ch] text-sm leading-[1.6] text-white/75">{service.desc}</p>
                </div>
                <Link href={service.path} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-white/40 px-6 text-sm font-extrabold text-white hover:border-sr-saffron hover:text-sr-saffron-soft ${focusGold}`}>
                  {w.serviceButton} <span aria-hidden="true">{fwd}</span>
                </Link>
              </div>
              <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <h3 className="text-[22px] font-black leading-[1.35]">{w.contactTitle}</h3>
                  <p className="mt-1.5 max-w-[60ch] text-sm leading-[1.6] text-white/85">{w.contactBody}</p>
                </div>
                <Link href="/contact" className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-sr-saffron px-7 text-sm font-black text-sr-deep hover:bg-sr-saffron-soft ${focusGold}`}>
                  {w.contactButton} <span aria-hidden="true">{fwd}</span>
                </Link>
              </div>
            </div>
          ) : (
            <SrArticleNextStep service={service} serviceBadge={w.serviceBadge} guide={guide ? { href: guide.href, label: w.guideCta(guide.name) } : null} />
          )}

          {related.length > 0 && a.category && (
            <section aria-labelledby="related-heading">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id="related-heading" className="text-[22px] font-black text-sr-navy">
                  {w.moreIn(a.category.label)}
                </h2>
                <Link href={`/blog/category/${a.category.slug}`} className={`inline-flex min-h-11 items-center gap-1.5 text-[13.5px] font-extrabold text-sr-navy hover:underline ${focusNavy}`}>
                  {w.allIn(a.category.label)} <span aria-hidden="true">←</span>
                </Link>
              </div>
              <ul className="mt-5 grid gap-6 min-[680px]:grid-cols-2">
                {related.map((r) => (
                  <li key={r.id}>
                    <SrArticleCard article={r} variant="grid" headingLevel={3} thumb="related" />
                  </li>
                ))}
              </ul>
            </section>
          )}

        </div>
      </div>
    </article>
  );
}
