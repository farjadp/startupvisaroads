// ============================================================================
// Component: components/silk-road/guide/SrGuideHero.tsx
// The programme page hero (spec 03 §5.1), from the Stitch frame's .fi-hero:
// the page's photograph on mulberry-deep under the physical 270° scrim (dark
// on the right, where Persian starts), the header over its top, and in the
// start column: breadcrumb, flag pill with the status stamp, the h1 (its part
// before the first colon in saffron), the live lead, byline and review date,
// the status note, the gold primary and the «دیدن مراحل» ghost, QuizEcho.
// Along the bottom, the arrival arc lands on the destination.
//
// Kept from the live page (decision 3): the «مسیر شما در این صفحه» card, now
// an itinerary — the first five stops as links on a dotted gold line, in the
// end column at lg+ and under the actions below lg. Its CTA was the hero CTA,
// which the hero now carries as its primary button.
//
// No photograph (UK, O-1A, E-2): mulberry-deep ground, no scrim, the arc alone.
// Every word is live (content/fa/<page>.ts); the ghost label is in
// content/fa/silk-road-labels.ts.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import type { FaPage } from '@/lib/fa/content';
import { isoDate } from '@/lib/fa/format';
import { guideCopy, guideDate, guideNum, type GuideLocale } from '@/content/silk-road/guide';
import { FLAG_NAME, type FlagCode } from '@/lib/fa/flags';
import { isClosed, shortLabel, splitHeadline, stampLabel } from '@/lib/silk-road/guide';
import Flag from '@/components/fa/Flag';
import QuizEcho from '@/components/fa/QuizEcho';
import SrStamp from '../SrStamp';
import SrArrivalArc from './SrArrivalArc';
import SrGuideCta from './SrGuideCta';
import SrLatin from './SrLatin';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';

export default function SrGuideHero({
  page,
  trail,
  flag,
  ghost,
  ghostLabel,
  navStatus,
  locale = 'fa',
}: {
  page: FaPage;
  trail: { name: string; path: string }[];
  flag?: FlagCode;
  /** id of the first steps stop, or null (no steps, or paused/closed). */
  ghost: string | null;
  /** The ghost's words when it does not point to the steps (country overview: «مسیرها را ببینید»). */
  ghostLabel?: string;
  /** The header's status label for this route (lib/nav.ts), if any. */
  navStatus?: string;
  /** English (LTR): its words, Latin digits, the scrim and the arc mirrored, no Persian-only parts. */
  locale?: GuideLocale;
}) {
  const en = locale !== 'fa'; // ru: the English layout
  const c = guideCopy(locale);
  const fa = (n: number) => guideNum(n, locale);
  const img = page.image ? `/fa/img/${page.image}.webp` : null;
  const { lead, rest } = splitHeadline(page.hero.headline);
  const status = page.status;
  const stopped = isClosed(status);
  const itinerary = page.sections.slice(0, 5);

  return (
    // -mt-20 / pt-20: the fixed header (h-20) sits over the photograph (open question 2); data-sr-overhero tells it so.
    <header
      data-sr-overhero=""
      className="relative isolate -mt-20 flex min-h-[520px] flex-col justify-between overflow-hidden bg-sr-mulberry-deep pt-20 text-sr-parchment lg:min-h-[560px]"
    >
      {img && (
        <>
          {/* .fi-hero-bg: object-position left 45% (left 30% on phones); zooms in once, 900 ms. */}
          <div className="absolute inset-0 -z-20 overflow-hidden">
            <Image
              src={img}
              alt={page.imageAlt ?? ''}
              fill
              priority
              sizes="100vw"
              className="object-cover object-[left_30%] animate-sr-zoom motion-reduce:animate-none md:object-[left_45%]"
            />
          </div>
          {/* .fi-hero-scrim, physical 270°; phones add a solid foot so the text sits on ground. */}
          <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-sr-programme-scrim${en ? ' -scale-x-100' : ''}`} />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-sr-mulberry-deep/40 to-sr-mulberry-deep/95 md:hidden" />
        </>
      )}

      {/* The arc hangs from the foot of the first screen, not of the hero: a long
          title makes the hero taller than the viewport, and the destination dot
          must still land where it is seen (QA 03, BC at 1280×800). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[min(100%,100svh)]">
        {en ? <SrArrivalArc destination={page.entity?.country} mirror /> : <SrArrivalArc destination={flag ? FLAG_NAME[flag] : undefined} />}
      </div>

      {/* .fi-hero-inner */}
      <div className="relative z-[1] mx-auto grid w-full max-w-sr-programme grid-cols-1 gap-8 px-5 pb-24 pt-6 md:px-8 md:pb-28 lg:grid-cols-[minmax(0,620px)_minmax(0,1fr)] lg:gap-10 lg:px-[5.5%] lg:pb-[120px] lg:pt-8">
        {/* .fi-hero-content */}
        <div className="flex min-w-0 flex-col items-start gap-4">
          {/* .fi-breadcrumb — the visible trail equals the BreadcrumbList JSON-LD. */}
          <nav aria-label="breadcrumb" className="text-[13px] font-bold text-sr-saffron-soft">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className={`rounded-sm transition-colors duration-150 hover:text-white hover:underline ${focusGold}`}>
                  {c.home}
                </Link>
              </li>
              {trail.map((t) => (
                <React.Fragment key={t.path}>
                  <li aria-hidden="true" className="opacity-55">
                    /
                  </li>
                  <li>
                    {t.path === page.path ? (
                      <span aria-current="page">{t.name}</span>
                    ) : (
                      <Link href={t.path} className={`rounded-sm transition-colors duration-150 hover:text-white hover:underline ${focusGold}`}>
                        {t.name}
                      </Link>
                    )}
                  </li>
                </React.Fragment>
              ))}
            </ol>
          </nav>

          {/* .fi-flag-pill + the status stamp (§12.2) */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-sr-saffron/45 bg-sr-mulberry-deep/[0.78] px-3 py-1 text-xs font-bold leading-[1.7] text-white">
              {flag &&
                (en ? (
                  // The flag's own label is Persian: hidden in English, where the eyebrow names the route.
                  <span aria-hidden="true" className="inline-flex shrink-0">
                    <Flag code={flag} className="h-[13px] w-auto shrink-0" />
                  </span>
                ) : (
                  <Flag code={flag} className="h-[13px] w-auto shrink-0" />
                ))}
              <span className="min-w-0">
                <SrLatin text={page.hero.eyebrow} locale={locale} />
              </span>
            </p>
            {status && (
              <SrStamp tone={status.tone} press className="whitespace-nowrap">
                {stampLabel(status, c.stamp, navStatus)}
              </SrStamp>
            )}
          </div>

          {/* h1: rises once into its mask (CSS, no JS gate); the part before the first colon is saffron. */}
          <h1 className="max-w-[19ch] overflow-hidden pb-[0.08em] text-[clamp(32px,4.2vw,52px)] font-black leading-[1.2] text-white [text-wrap:balance]">
            <span className="block animate-sr-rise motion-reduce:animate-none">
              {lead && (
                <span className="text-sr-saffron">
                  <SrLatin text={lead} locale={locale} />
                </span>
              )}
              <SrLatin text={rest} locale={locale} />
            </span>
          </h1>

          {/* .fi-hero-lead — the live sub, whole. */}
          <p className="max-w-[58ch] text-[15px] leading-[1.9] text-white/[0.92] md:text-base">
            <SrLatin text={page.hero.sub} locale={locale} />
          </p>

          {/* .fi-hero-actions */}
          <div className="mt-1 flex w-full flex-col gap-[14px] sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <SrGuideCta
              cta={page.hero.cta}
              locale={locale}
              className={`inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-sr-saffron px-[26px] py-2.5 text-[15px] font-black text-sr-mulberry-deep transition-[transform,background-color] duration-200 hover:bg-sr-saffron-soft active:translate-y-0 motion-safe:hover:-translate-y-0.5 ${focusGold}`}
            />
            {ghost && (
              <a
                href={`#${ghost}`}
                className={`inline-flex min-h-[50px] items-center justify-center rounded-full border-[1.5px] border-white/[0.48] bg-sr-mulberry-deep/[0.65] px-[22px] py-2.5 text-sm font-extrabold text-white transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron ${focusGold}`}
              >
                {ghostLabel ?? c.seeSteps}
              </a>
            )}
          </div>

          {/* Status note (live), under the actions so they stay in the first screen: the title
              always shows, the body opens (still in the HTML for search and find-in-page). */}
          {status && (
            <details
              className={`group w-full max-w-[62ch] border-s-2 border-sr-saffron ps-3 text-sm leading-[1.9] text-white/80 ${
                stopped ? 'rounded-e-sr-card bg-sr-mulberry-deep/80 py-2 pe-3 backdrop-blur-[2px]' : ''
              }`}
            >
              <summary className={`flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-sm [&::-webkit-details-marker]:hidden ${focusGold}`}>
                {en ? (
                  // The live English guide gives the status its own h2 (heading parity).
                  <h2 className="min-w-0 text-sm font-bold text-white">{status.title}</h2>
                ) : (
                  <strong className="min-w-0 text-white">
                    <SrLatin text={status.title} />
                  </strong>
                )}
                <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-sr-saffron/60 text-sr-saffron transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">
                  +
                </span>
              </summary>
              <p className="pb-1 pt-1">
                <SrLatin text={status.body} locale={locale} />
                {status.cta && (
                  <>
                    {' '}
                    <SrGuideCta
                      cta={status.cta}
                      icon={false}
                      locale={locale}
                      className={`inline font-bold text-sr-saffron-soft underline underline-offset-4 transition-colors duration-150 hover:text-white ${focusGold}`}
                    />
                  </>
                )}
              </p>
            </details>
          )}

          {/* Byline (live, E-E-A-T). */}
          <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-[1.85] text-white/[0.72]">
            {c.byline && (
              <span>
                {c.byline.by}
                <span className="text-white">{c.byline.author}</span>
              </span>
            )}
            <span>
              {c.reviewed}{' '}
              <time dateTime={isoDate(page.updated)} className="text-white">
                {guideDate(page.updated, locale)}
              </time>
            </span>
            {page.sources && page.sources.length > 0 &&
              (en ? (
                // English: a link to the sources (the live English guide's «Official sources» jump).
                <a href="#sources" className={`inline-flex min-h-6 items-center rounded-sm underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:text-white ${focusGold}`}>
                  {c.checked}
                </a>
              ) : (
                <span>{c.checked}</span>
              ))}
          </p>

          {/* The quiz echo is Persian (the /fa finder); English has none. */}
          {!en && (
            <div className="w-full empty:hidden">
              <QuizEcho pagePath={page.path} variant="silk" />
            </div>
          )}
        </div>

        {/* «مسیر شما در این صفحه» (live card, kept): an itinerary of the first five stops on a dotted gold line. */}
        {itinerary.length > 0 && (
          <aside
            aria-labelledby="sr-itinerary-h"
            className="w-full max-w-[400px] self-start justify-self-start rounded-sr-card border border-white/15 bg-sr-mulberry-deep/60 p-5 backdrop-blur-sm lg:mt-10 lg:justify-self-end"
          >
            <p id="sr-itinerary-h" className="text-xs font-bold text-sr-saffron-soft">
              {c.itinerary}
            </p>
            <ol className="relative mt-3">
              <span aria-hidden="true" className="absolute bottom-3 start-[5px] top-3 border-s-2 border-dotted border-sr-saffron/70" />
              {itinerary.map((s, i) => (
                <li key={s.heading} className="relative">
                  <a
                    href={`#s${i + 1}`}
                    className={`group flex min-h-11 items-center gap-3 rounded-md text-sm text-white/[0.82] transition-colors duration-150 hover:text-white ${focusGold}`}
                  >
                    <span aria-hidden="true" className="relative h-3 w-3 shrink-0 rounded-full border-2 border-sr-saffron bg-sr-mulberry-deep transition-colors duration-150 group-hover:bg-sr-saffron" />
                    <span className="text-xs font-black text-sr-saffron-soft">{fa(i + 1)}</span>
                    <span className="min-w-0">
                      <SrLatin text={shortLabel(s.heading)} locale={locale} />
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        )}
      </div>
    </header>
  );
}
