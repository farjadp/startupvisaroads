// ============================================================================
// Component: components/silk-road/guide/SrMasthead.tsx
// The specialist guide's short masthead (spec 04 §3 row 1, §5.1), from the
// Stitch frame 04_c04_fa_desktop: navy ground under an opaque header, two
// columns at lg (1.2fr text / .8fr picture). Start column: breadcrumb, the
// eyebrow pill with the flag and the status stamp, the live h1 (its part
// before the first colon in saffron), the live sub, the provenance line and
// the gold CTA; QuizEcho under it. End column: the page photograph in a
// 150 px gold-ruled box at 62% with the mini arc over it, and the
// «مسیر شما در این صفحه» itinerary (first five sections) beneath.
//
// Below lg the picture becomes a strip above the breadcrumb (96 px at md,
// 72 px on phones) and the itinerary is left to the section bar.
// No photograph: the arc alone on the navy (spec 04 §6.1).
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import type { FaPage } from '@/lib/fa/content';
import { faDate, isoDate, toPersianDigits as fa } from '@/lib/fa/format';
import type { FlagCode } from '@/lib/fa/flags';
import { shortLabel, splitHeadline, stampLabel } from '@/lib/silk-road/guide';
import { programmeLabels, specialistLabels } from '@/content/fa/silk-road-labels';
import Flag from '@/components/fa/Flag';
import QuizEcho from '@/components/fa/QuizEcho';
import SrStamp from '../SrStamp';
import SrGuideCta from './SrGuideCta';
import SrLatin from './SrLatin';
import SrMiniArc from './SrMiniArc';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';

function Picture({ img, alt, className }: { img: string | null; alt: string; className: string }) {
  return (
    <div className={`relative overflow-hidden border border-sr-saffron/60 bg-sr-mulberry ${className}`}>
      {img ? (
        <Image src={img} alt={alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover opacity-[0.62]" />
      ) : (
        // No photograph (the three US pages): a drawn ground instead of an empty
        // box (QA 04) — a warm glow where the route lands, a faint dotted chart
        // lattice, and two survey rings round the destination. Decorative.
        <div aria-hidden="true" className="absolute inset-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_43%,theme(colors.sr.saffron/0.28)_0%,transparent_55%),linear-gradient(160deg,theme(colors.sr.mulberry)_0%,theme(colors.sr.mulberry-deep)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle,theme(colors.sr.saffron-soft/0.34)_1px,transparent_1.5px)] bg-[length:18px_18px] [mask-image:linear-gradient(90deg,black,transparent_85%)]" />
          <span className="absolute left-[14.78%] top-[42.67%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-sr-saffron/30" />
          <span className="absolute left-[14.78%] top-[42.67%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sr-saffron/15" />
        </div>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-sr-mulberry-deep/70 to-transparent" />
      <SrMiniArc />
    </div>
  );
}

export default function SrMasthead({
  page,
  trail,
  flag,
  navStatus,
  byline,
}: {
  page: FaPage;
  trail: { name: string; path: string }[];
  flag?: FlagCode;
  navStatus?: string;
  /** The guide layouts sign their pages; the simple layout shows only the review date (live). */
  byline: boolean;
}) {
  const img = page.image ? `/fa/img/${page.image}.webp` : null;
  const alt = page.imageAlt ?? '';
  const { lead, rest } = splitHeadline(page.hero.headline);
  const itinerary = page.sections.slice(0, 5);

  return (
    <header className="bg-sr-mulberry-deep text-sr-parchment">
      {/* Below lg: the picture as a strip above everything (the same image, once in the DOM per breakpoint, decorative copy hidden from AT). */}
      <div aria-hidden="true" className="lg:hidden">
        <Picture img={img} alt="" className="h-[72px] border-x-0 border-t-0 md:h-24" />
      </div>
      <div className="mx-auto grid max-w-sr-programme grid-cols-1 gap-10 px-5 pb-12 pt-8 md:px-8 md:pt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:px-[5.5%] lg:pt-14">
        <div className="flex min-w-0 flex-col items-start gap-4">
          <nav aria-label="breadcrumb" className="text-[13px] font-bold text-sr-saffron-soft">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className={`inline-flex min-h-6 items-center rounded-sm transition-colors duration-150 hover:text-white hover:underline ${focusGold}`}>
                  خانه
                </Link>
              </li>
              {trail.map((t) => (
                <React.Fragment key={t.path}>
                  <li aria-hidden="true" className="opacity-55">
                    /
                  </li>
                  <li>
                    {t.path === page.path ? (
                      <span aria-current="page" className="text-white">
                        {t.name}
                      </span>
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

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-sr-saffron/45 bg-white/[0.06] px-3 py-1 text-xs font-bold leading-[1.7] text-white">
              {flag && <Flag code={flag} className="h-[13px] w-auto shrink-0" />}
              <span className="min-w-0">
                <SrLatin text={page.hero.eyebrow} />
              </span>
            </p>
            {page.status && (
              <SrStamp tone={page.status.tone} press className="whitespace-nowrap">
                {stampLabel(page.status, programmeLabels.stamp, navStatus)}
              </SrStamp>
            )}
          </div>

          <h1 className="max-w-[22ch] overflow-hidden pb-[0.08em] text-[32px] font-black leading-[1.25] text-white [text-wrap:balance] md:text-[clamp(34px,3.8vw,48px)]">
            <span className="block animate-sr-rise motion-reduce:animate-none">
              {lead && (
                <span className="text-sr-saffron">
                  <SrLatin text={lead} />
                </span>
              )}
              <SrLatin text={rest} />
            </span>
          </h1>

          <p className="max-w-[60ch] text-[15px] leading-[1.95] text-white/[0.88] md:text-base">
            <SrLatin text={page.hero.sub} />
          </p>

          <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs leading-[1.85] text-white/[0.72]">
            {byline && (
              <span>
                نوشته‌ی <span className="text-white">فرجاد پ.د</span>
              </span>
            )}
            <span>
              {byline ? 'آخرین بازبینی ' : 'آخرین بازبینی: '}
              <time dateTime={isoDate(page.updated)} className="text-white">
                {faDate(page.updated)}
              </time>
            </span>
            {page.sources && page.sources.length > 0 && <span>ارقام با منابع رسمی تطبیق داده شده</span>}
          </p>

          <SrGuideCta
            cta={page.hero.cta}
            className={`mt-2 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-sr-saffron px-[26px] py-2.5 text-[15px] font-black text-sr-mulberry-deep transition-[transform,background-color] duration-200 hover:bg-sr-saffron-soft active:translate-y-0 motion-safe:hover:-translate-y-0.5 sm:w-auto ${focusGold}`}
          />

          <div className="w-full empty:hidden">
            <QuizEcho pagePath={page.path} variant="silk" />
          </div>
        </div>

        <div className="hidden min-w-0 flex-col gap-5 lg:flex">
          <Picture img={img} alt={alt} className="h-[150px] rounded-sr-card" />
          {itinerary.length > 0 && (
            <aside aria-labelledby="sr-itinerary-h" className="rounded-sr-card border border-white/15 bg-white/[0.04] p-5">
              <p id="sr-itinerary-h" className="text-xs font-bold text-sr-saffron-soft">
                {specialistLabels.itinerary}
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
                        <SrLatin text={shortLabel(s.heading)} />
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>
      </div>
    </header>
  );
}
