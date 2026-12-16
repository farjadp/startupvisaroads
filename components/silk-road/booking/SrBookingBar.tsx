'use client';
// ============================================================================
// Component: components/silk-road/booking/SrBookingBar.tsx
// The sub-bar under the header on /fa/book-meeting (spec 08 §3 row 1, §12.4):
// breadcrumb, the one h1, and the three steps as a static legend on a dotted
// gold arc (the steps happen inside Google's frame, so this is never a
// progress bar). The arc starts with a hollow ring labelled by the reader's
// remembered quiz result when there is a fresh one in this browser.
// ============================================================================
import React, { useEffect, useState } from 'react';
import { recall, isFresh } from '@/lib/fa/quiz-memory';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { bookingLabels } from '@/content/fa/silk-road-labels';
import SrTrackedLink from '../SrTrackedLink';

export default function SrBookingBar({
  title,
  steps,
  stepsLabel,
  crumbs,
  locale = 'fa',
}: {
  title: string;
  steps: readonly string[];
  stepsLabel: string;
  crumbs: { label: string; href?: string }[];
  /** English: Latin step numbers and no remembered-quiz ring (the memory holds Persian titles). */
  locale?: 'fa' | 'en';
}) {
  const remembered = locale === 'fa' ? bookingLabels.remembered : null;
  const digits = locale === 'fa' ? fa : (n: number) => String(n);
  const [rec, setRec] = useState<{ title: string; href: string } | null>(null);
  useEffect(() => {
    if (!remembered) return;
    const r = recall();
    if (r && isFresh(r)) setRec({ title: r.title, href: r.href });
  }, [remembered]);

  return (
    <div className="bg-sr-mulberry-deep px-4 pb-5 pt-[18px] text-white md:px-[5.5%]">
      <div className="mx-auto flex max-w-sr-desk flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <nav aria-label="breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-white/80">
              {crumbs.map((c, i) => (
                <li key={c.label} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {c.href ? (
                    <SrTrackedLink href={c.href} area="page" className="inline-flex min-h-11 items-center rounded-sm hover:text-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
                      {c.label}
                    </SrTrackedLink>
                  ) : (
                    <span aria-current="page" className="inline-flex min-h-11 items-center text-sr-saffron-soft">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="text-[clamp(26px,3vw,38px)] font-black leading-[1.25]">{title}</h1>
        </div>
        <div className="relative">
          <svg aria-hidden="true" viewBox="0 0 380 38" className="absolute inset-x-0 -top-1 h-[38px] w-full" preserveAspectRatio="none" fill="none">
            <path d="M 330 19 Q 190 4, 50 19" pathLength={1} strokeWidth="1.5" strokeDasharray="0.012 0.018" className="stroke-sr-saffron/70" />
          </svg>
          <div className="relative flex flex-wrap items-center gap-2">
            {rec && remembered && (
              <SrTrackedLink
                href={rec.href}
                area="page"
                label={rec.title}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-dashed border-sr-saffron/70 bg-sr-mulberry-deep px-3 text-[12.5px] font-bold text-sr-saffron-soft hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron"
              >
                <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-sr-saffron" />
                {remembered(rec.title)}
              </SrTrackedLink>
            )}
            {steps.length > 0 && (
              <ol aria-label={stepsLabel} className="flex flex-wrap items-center gap-2">
                {steps.map((s, i) => (
                <li key={s} className="inline-flex items-center gap-2 rounded-full bg-sr-mulberry-deep px-3 py-1.5 text-[13px] font-extrabold text-white ring-1 ring-white/20">
                  <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-sr-saffron text-[11.5px] font-black text-sr-mulberry-deep">
                    {digits(i + 1)}
                  </span>
                  {s}
                </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
