// ============================================================================
// Component: components/silk-road/guide/SrSources.tsx
// «منابع رسمی» as luggage tags (spec 03 §5.9, §12.5): each official source is
// a white tag with a punched hole and string, its label (live, LTR) and the
// host it lives on; a round date stamp, rotated, carries the review date.
// The heading, eyebrow and sentence are the live ones; the list stays an
// ordered list of links in the same order, so the citations are unchanged.
// Words per locale: content/silk-road/guide.ts.
// ============================================================================
import React from 'react';
import type { FaSource } from '@/lib/fa/content';
import { isoDate } from '@/lib/fa/format';
import { domainOf } from '@/lib/silk-road/guide';
import { guideCopy, guideDate, type GuideLocale } from '@/content/silk-road/guide';

export default function SrSources({ sources, updated, locale = 'fa' }: { sources: FaSource[]; updated: string; locale?: GuideLocale }) {
  if (sources.length === 0) return null;
  const c = guideCopy(locale).sources;
  const { newWindow } = guideCopy(locale);
  const date = guideDate(updated, locale);
  return (
    <section id="sources" aria-labelledby="sources-h" className="border-b border-sr-line-light bg-sr-blush px-5 py-14 md:px-8 md:py-[72px] lg:px-[5.5%]">
      <div className="mx-auto max-w-sr-programme">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs font-extrabold text-sr-ink-muted">{c.eyebrow}</p>
            <h2 id="sources-h" className="mt-2 text-[clamp(26px,3.4vw,42px)] font-black leading-[1.35] text-sr-mulberry">
              {c.heading}
            </h2>
            <p className="mt-2 max-w-[68ch] text-sm leading-[1.9] text-sr-mulberry-ink">
              {c.sentence[0]}
              <time dateTime={isoDate(updated)}>{date}</time>
              {c.sentence[1]}
            </p>
          </div>
          {/* The date stamp (decorative; the date is in the sentence above). */}
          <div
            aria-hidden="true"
            className="grid h-[104px] w-[104px] shrink-0 -rotate-6 place-items-center rounded-full border-2 border-dashed border-sr-mulberry/60 p-2 text-center text-sr-mulberry"
          >
            <span className="grid gap-0.5">
              <span className="text-[10px] font-extrabold">{c.stamp}</span>
              <span className="text-xs font-black leading-tight">{date}</span>
            </span>
          </div>
        </div>

        <ol className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" dir="ltr">
          {sources.map((s, i) => (
            <li key={s.url} className="relative ps-4">
              {/* The string from the tag's hole. */}
              <span aria-hidden="true" className="absolute start-0 top-6 h-px w-5 bg-sr-mulberry/35" />
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group relative flex min-h-[88px] flex-col justify-between gap-2 rounded-e-sr-row rounded-s-[22px] border border-sr-line-light bg-white py-3 pe-4 ps-9 text-start shadow-sr-paper transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry motion-reduce:transition-none ${
                  i % 2 ? 'rotate-[0.6deg]' : '-rotate-[0.6deg]'
                }`}
              >
                <span aria-hidden="true" className="absolute start-3 top-[18px] h-3 w-3 rounded-full border-2 border-sr-saffron bg-sr-blush" />
                <span className="break-words text-sm font-bold leading-snug text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 group-hover:decoration-sr-mulberry">
                  {s.label}
                </span>
                <span className="text-xs text-sr-ink-muted">{domainOf(s.url)}</span>
                <span className="sr-only"> {newWindow}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
