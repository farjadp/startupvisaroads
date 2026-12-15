// ============================================================================
// Component: components/silk-road/journal/SrPager.tsx
// Archive pagination, anchors only (spec 09 §5d, 10 §5f).
//   folio (09) every page number on the dashed gold route; the current page
//         is the gold station with its halo. All numbers are links in the
//         HTML (the live page links every archive page).
//   full  (10, 11) previous / window of numbers / next, and every page in a
//         <details> list so nothing is behind JS. At the ends previous/next
//         are spans with aria-disabled, never href="#".
// Numbers are Persian; `#archive-list` keeps the reader at the list.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { toPersianDigits } from '@/lib/fa/format';
import { pageWindow } from '@/lib/silk-road/journal';
import { journalWords as w, focusNavy } from './ui';

export default function SrPager({
  page,
  totalPages,
  hrefFor,
  variant,
  label = w.pagerNav,
}: {
  page: number;
  totalPages: number;
  hrefFor: (p: number) => string;
  variant: 'folio' | 'full';
  /** The nav's accessible name (16: «صفحه‌بندی نتایج»). */
  label?: string;
}) {
  if (totalPages <= 1) return null;
  const all = Array.from({ length: totalPages }, (_, i) => i + 1);

  if (variant === 'folio')
    return (
      <nav aria-label={label} className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-[13px] font-extrabold text-sr-ink-muted">{w.folioLabel}</p>
        <ol className="relative flex max-w-full items-center gap-1 overflow-x-auto py-2 [scrollbar-width:thin]">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-[repeating-linear-gradient(270deg,theme(colors.sr.saffron)_0,theme(colors.sr.saffron)_2px,transparent_2px,transparent_8px)]" />
          {all.map((p) => (
            <li key={p} className="relative shrink-0">
              {p === page ? (
                <span aria-current="page" className="relative grid h-11 w-11 place-items-center">
                  <span aria-hidden="true" className="absolute h-[26px] w-[26px] rounded-full border-[1.5px] border-sr-saffron/50 motion-safe:animate-sr-fade [animation-duration:250ms]" />
                  <span className="relative grid h-7 w-7 place-items-center rounded-full bg-sr-saffron font-sr-num text-[13px] font-black text-sr-deep">{toPersianDigits(p)}</span>
                </span>
              ) : (
                <Link href={hrefFor(p)} className={`grid h-11 w-11 place-items-center rounded-full ${focusNavy} group`}>
                  <span className="grid h-7 w-7 place-items-center rounded-full border border-sr-line-light bg-white font-sr-num text-[13px] font-extrabold text-sr-navy transition-colors duration-150 group-hover:border-sr-saffron group-hover:bg-sr-blush-tint">
                    {toPersianDigits(p)}
                  </span>
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    );

  const btn = `inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-[13.5px] font-extrabold transition-colors duration-150 ${focusNavy}`;
  const cell = `grid h-11 min-w-11 place-items-center rounded-full px-2 font-sr-num text-[13.5px] font-extrabold ${focusNavy}`;
  return (
    <nav aria-label={label} className="mt-10 flex flex-col items-center gap-4 border-t border-sr-line-light pt-6">
      <p className="text-[13px] font-bold text-sr-ink-muted">{w.pageOf(toPersianDigits(page), toPersianDigits(totalPages))}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} rel="prev" className={`${btn} border-sr-line-light bg-white text-sr-navy hover:border-sr-saffron`}>
            <span aria-hidden="true">→</span> {w.prev}
          </Link>
        ) : (
          <span aria-disabled="true" className={`${btn} border-sr-line-light text-sr-navy opacity-45`}>
            <span aria-hidden="true">→</span> {w.prev}
          </span>
        )}
        <ol className="flex flex-wrap items-center gap-1">
          {pageWindow(page, totalPages).map((p, i) =>
            p === 'gap' ? (
              <li key={`g${i}`} aria-hidden="true" className="px-1 text-sr-ink-muted">
                …
              </li>
            ) : (
              <li key={p}>
                {p === page ? (
                  <span aria-current="page" className={`${cell} bg-sr-navy text-sr-saffron-soft`}>
                    {toPersianDigits(p)}
                  </span>
                ) : (
                  <Link href={hrefFor(p)} className={`${cell} text-sr-navy hover:bg-sr-blush-tint`}>
                    {toPersianDigits(p)}
                  </Link>
                )}
              </li>
            ),
          )}
        </ol>
        {page < totalPages ? (
          <Link href={hrefFor(page + 1)} rel="next" className={`${btn} border-sr-line-light bg-white text-sr-navy hover:border-sr-saffron`}>
            {w.next} <span aria-hidden="true">←</span>
          </Link>
        ) : (
          <span aria-disabled="true" className={`${btn} border-sr-line-light text-sr-navy opacity-45`}>
            {w.next} <span aria-hidden="true">←</span>
          </span>
        )}
      </div>
      {totalPages > 7 && (
        <details className="group w-full max-w-xl text-center">
          <summary className={`mx-auto inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full px-4 text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 ${focusNavy}`}>
            {w.allPages}
            <span aria-hidden="true" className="transition-transform duration-150 group-open:rotate-180">⌄</span>
          </summary>
          <ol className="mt-3 flex flex-wrap justify-center gap-1">
            {all.map((p) => (
              <li key={p}>
                {p === page ? (
                  <span className={`${cell} bg-sr-navy text-sr-saffron-soft`}>{toPersianDigits(p)}</span>
                ) : (
                  <Link href={hrefFor(p)} className={`${cell} text-sr-navy hover:bg-sr-blush-tint`}>
                    {toPersianDigits(p)}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </details>
      )}
    </nav>
  );
}
