// ============================================================================
// Component: components/silk-road/SrLeadCard.tsx
// The lead postcard (spec 07 §4, §12.5): a perforated top edge with two
// notches, a small "postage" square in the top-end corner, the heading and
// body, then the page's own form or its done state. Presentational only:
// each page keeps its own action call, validation and tracking.
// ============================================================================
import React from 'react';
import SrPerforation from './SrPerforation';

export default function SrLeadCard({
  headingId,
  heading,
  body,
  postage,
  aside,
  notch = 'bg-white',
  children,
}: {
  headingId: string;
  heading: string;
  body?: React.ReactNode;
  /** Content of the postage square (a flag, or the drawn tick on success). */
  postage?: React.ReactNode;
  /** Optional second column (lg): e.g. the disclaimer. */
  aside?: React.ReactNode;
  /** Colour of the surface behind the card, for the notches. */
  notch?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={headingId} className="relative mx-auto max-w-sr-desk rounded-sr-ticket border-[1.5px] border-sr-line-light bg-white">
      <SrPerforation notch={notch} className="mx-6 mt-0" />
      <div className="grid gap-8 px-5 pb-7 pt-7 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
        <div className="relative pe-16">
          {postage && (
            <div aria-hidden="true" className="absolute end-0 top-0 grid size-12 place-items-center rounded-[6px] border-[1.5px] border-dashed border-sr-saffron bg-sr-blush p-1.5">
              {postage}
            </div>
          )}
          <h2 id={headingId} className="text-[clamp(22px,2.2vw,28px)] font-black leading-[1.35] text-sr-mulberry">
            {heading}
          </h2>
          {body && <div className="mt-3 text-[14.5px] leading-[1.85] text-sr-ink-muted">{body}</div>}
          {aside && <div className="mt-5">{aside}</div>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
