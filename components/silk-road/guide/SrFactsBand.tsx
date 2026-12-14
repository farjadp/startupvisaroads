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
import React from 'react';
import type { FaFact } from '@/lib/fa/content';
import { toPersianDigits as fa } from '@/lib/fa/format';
import CountUp from '@/components/fa/motion/CountUp';
import SrLatin from './SrLatin';

function FactBox({ f, className = '' }: { f: FaFact; className?: string }) {
  return (
    <div
      className={`group relative flex flex-col gap-2 overflow-hidden rounded-sr-strip border border-sr-line-light bg-white px-4 py-5 transition-transform duration-150 motion-safe:hover:-translate-y-1 md:gap-3.5 md:px-[26px] md:py-6 ${className}`}
    >
      {/* A saffron hairline wakes on hover, like a ticket's edge. */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-right scale-x-0 bg-sr-saffron transition-transform duration-200 group-hover:scale-x-100 motion-reduce:transition-none" />
      <dt className="order-2 text-sm font-bold leading-[1.7] text-sr-mulberry">
        <SrLatin text={f.label} />
      </dt>
      <dd className="order-1 text-[19px] font-black leading-[1.45] text-sr-mulberry [text-wrap:balance] md:text-[22px]">
        <CountUp text={f.value} />
      </dd>
      {f.note && <dd className="order-3 text-[13px] leading-[1.75] text-sr-ink-muted">{f.note}</dd>}
    </div>
  );
}

export default function SrFactsBand({ facts, visual }: { facts: FaFact[]; visual: boolean }) {
  if (facts.length === 0) return null;
  const head = visual ? facts.slice(0, 4) : facts;
  const more = visual ? facts.slice(4) : [];
  return (
    <section aria-label="اعداد کلیدی این مسیر" className="bg-sr-blush px-5 pb-2 pt-12 md:px-8 lg:px-[5.5%]">
      <div className="mx-auto max-w-sr-programme">
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {head.map((f) => (
            <FactBox key={f.label} f={f} />
          ))}
        </dl>
        {more.length > 0 && (
          <>
            <p aria-hidden="true" className="mt-4 text-xs font-bold text-sr-ink-muted md:hidden">
              {fa(more.length)} عدد دیگر؛ برای دیدن، کنار بکشید
            </p>
            <div
              role="region"
              aria-label="بقیه‌ی اعداد کلیدی"
              tabIndex={0}
              className="-mx-5 mt-2 overflow-x-auto px-5 pb-2 [scrollbar-width:thin] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-mulberry md:mx-0 md:mt-3 md:overflow-visible md:px-0 md:pb-0"
            >
              <dl className="flex snap-x snap-mandatory gap-3 md:grid md:grid-cols-4">
                {more.map((f) => (
                  <FactBox key={f.label} f={f} className="w-[44%] shrink-0 snap-start md:w-auto" />
                ))}
              </dl>
            </div>
          </>
        )}
        <p className="mt-3 text-xs leading-[1.85] text-sr-ink-muted">ارقام به تاریخ بازبینی این صفحه است و مرجع رسمی هر برنامه ممکن است آن‌ها را تغییر دهد.</p>
      </div>
    </section>
  );
}
