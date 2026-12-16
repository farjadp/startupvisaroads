// ============================================================================
// Component: components/silk-road/SrBoundaryCard.tsx
// The service limit, said once per page (spec 19 §4, shared with 21 and 22):
// a navy card with a kicker, a short title, an optional body and the small
// dotted route arc that stops before the legal side. Copy comes from the
// live pages; the arc is decorative.
// ============================================================================
import React from 'react';
import SrMiniArc from './guide/SrMiniArc';
import SrLatin from './guide/SrLatin';

type Props = {
  id: string;
  kicker: string;
  title: React.ReactNode;
  body?: string;
  /** `p` when the card sits before any section (spec 21 §3: no h2 ahead of the outline). */
  headingLevel?: 'h2' | 'h3' | 'p';
  /** An optional link under the body (rendered by the caller). */
  children?: React.ReactNode;
  className?: string;
  /** English v2: plain Latin body, and the arc mirrored to fly left to right. */
  locale?: 'fa' | 'en';
};

export default function SrBoundaryCard({ id, kicker, title, body, headingLevel = 'h2', children, className = '', locale = 'fa' }: Props) {
  const H = headingLevel;
  return (
    <aside aria-labelledby={id} className={`relative overflow-hidden rounded-sr-panel bg-sr-mulberry p-[22px] text-white shadow-sr-panel md:p-7 ${className}`}>
      <p className="inline-block rounded-full border border-sr-saffron/50 bg-sr-saffron/20 px-3 py-1 text-[12.5px] font-extrabold text-sr-saffron-soft">
        <SrLatin text={kicker} locale={locale} />
      </p>
      <H id={id} className="mt-3 text-[21px] font-black leading-[1.5] [text-wrap:balance]">
        {title}
      </H>
      {body && (
        <p className="mt-2 text-[14.5px] leading-[1.9] text-sr-blush">
          <SrLatin text={body} locale={locale} />
        </p>
      )}
      {children}
      <div aria-hidden="true" className={`pointer-events-none relative ms-auto mt-4 aspect-[46/15] w-full max-w-[300px] opacity-90${locale === 'en' ? ' -scale-x-100' : ''}`}>
        <SrMiniArc />
      </div>
    </aside>
  );
}
