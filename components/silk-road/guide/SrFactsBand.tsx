// ============================================================================
// Component: components/silk-road/guide/SrFactsBand.tsx
// The programme's key facts (spec 03 §5.4) in the Stitch .fi-fact-box look:
// white boxes on the blush band, value first (22px / 900, counts up once),
// then the label and the note. dt/dd order is the live FactTile's (the value
// is drawn first with CSS order), because answer engines read it that way.
//
// Visual-first guides keep the live behaviour: four in the grid, the rest in
// a sideways snap row on phones (a focusable region) and a grid from md.
// Every fact is also emitted as PropertyValue by faWebPageJsonLd.
// ============================================================================
import { Link } from '@/navigation';
import { compareHref } from '@/lib/silk-road/destinations';
import { destinationsLabels } from '@/content/fa/silk-road-labels';
import React from 'react';
import type { FaFact } from '@/lib/fa/content';
import { guideCopy, guideNum, type GuideLocale } from '@/content/silk-road/guide';
import CountUp from '@/components/fa/motion/CountUp';
import SrLatin from './SrLatin';

function FactBox({ f, className = '', locale = 'fa' }: { f: FaFact; className?: string; locale?: GuideLocale }) {
  const en = locale !== 'fa'; // ru: the English layout
  return (
    <div
      className={`group relative flex flex-col gap-2 overflow-hidden rounded-sr-strip border border-sr-line-light bg-white px-4 py-5 transition-transform duration-150 motion-safe:hover:-translate-y-1 md:gap-3.5 md:px-[26px] md:py-6 ${className}`}
    >
      {/* A saffron hairline wakes on hover, like a ticket's edge. */}
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-[3px] ${en ? 'origin-left' : 'origin-right'} scale-x-0 bg-sr-saffron transition-transform duration-200 group-hover:scale-x-100 motion-reduce:transition-none`}
      />
      <dt className="order-2 text-sm font-bold leading-[1.7] text-sr-mulberry">
        <SrLatin text={f.label} locale={locale} />
      </dt>
      <dd className="order-1 text-[19px] font-black leading-[1.45] text-sr-mulberry [text-wrap:balance] md:text-[22px]">
        <CountUp text={f.value} {...(en ? { digits: 'latin' as const } : {})} />
      </dd>
      {f.note && <dd className="order-3 text-[13px] leading-[1.75] text-sr-ink-muted">{f.note}</dd>}
    </div>
  );
}

/** compareKey: the destination this guide compares from (lib/silk-road/destinations compareKeyFor), when it has one. */
export default function SrFactsBand({
  facts,
  visual,
  compareKey = null,
  locale = 'fa',
}: {
  facts: FaFact[];
  visual: boolean;
  compareKey?: string | null;
  locale?: GuideLocale;
}) {
  if (facts.length === 0) return null;
  const c = guideCopy(locale).facts;
  const fa = (n: number) => guideNum(n, locale);
  const head = visual ? facts.slice(0, 4) : facts;
  const more = visual ? facts.slice(4) : [];
  const grid = (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {head.map((f) => (
        <FactBox key={f.label} f={f} locale={locale} />
      ))}
    </dl>
  );
  return (
    <section
      {...(c.heading ? { 'aria-labelledby': 'sr-facts-h' } : { 'aria-label': c.aria })}
      className="bg-sr-blush px-5 pb-2 pt-12 md:px-8 lg:px-[5.5%]"
    >
      <div className="mx-auto max-w-sr-programme">
        {c.heading ? (
          // English: the live guide's hidden «Key facts» h2 (heading parity).
          <>
            <h2 id="sr-facts-h" className="sr-only">
              {c.heading}
            </h2>
            {grid}
          </>
        ) : (
          grid
        )}
        {more.length > 0 && (
          <>
            <p aria-hidden="true" className="mt-4 text-xs font-bold text-sr-ink-muted md:hidden">
              {fa(more.length)}
              {c.more}
            </p>
            <div
              role="region"
              aria-label={c.moreAria}
              tabIndex={0}
              className="-mx-5 mt-2 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-mulberry md:mx-0 md:mt-3 md:overflow-visible md:px-0 md:pb-0"
            >
              <dl className="flex snap-x snap-mandatory gap-3 md:grid md:grid-cols-4">
                {more.map((f) => (
                  <FactBox key={f.label} f={f} className="w-[44%] shrink-0 snap-start md:w-auto" locale={locale} />
                ))}
              </dl>
            </div>
          </>
        )}
        <p className="mt-3 text-xs leading-[1.85] text-sr-ink-muted">{c.note}</p>
        {compareKey && (
          <Link
            href={compareHref(compareKey)}
            className="group mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] hover:decoration-[3px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
          >
            <span aria-hidden="true" className="font-sr-num leading-none">
              ⇄
            </span>
            {destinationsLabels.compareFromGuide}
          </Link>
        )}
      </div>
    </section>
  );
}
