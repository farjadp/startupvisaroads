// ============================================================================
// Component: components/silk-road/cases/SrDocketMark.tsx
// The code-drawn registry mark that stands in for a photograph on a court
// case (spec 13 §12.1–2, 14 §12): the neutral citation set like a docket
// number, the decision date, and the Stitch route running right to left from
// a white dot (the application) to the outcome marker — a hollow gold circle
// with a halo when the applicant won, a filled gold square when not. The
// marker repeats the words beside it; it never replaces them.
//
// Sizes: `feature` (13 navy half), `strip` (13/14 card head, light), `slip`
// (14 hero slip, navy). Only the citation and the <time> are text; the art
// is aria-hidden. No image, no place, no person: anonymity (13 §5i).
// The line draws once through a mask (the dots never slide); reduced motion
// shows it whole. Dots are HTML so the stretched SVG never makes them oval.
// ============================================================================
import React from 'react';
import { isFavourable, type CaseOutcome } from '@/lib/case-studies/outcomes';
import { courtDate, type Lang } from '@/components/case-studies/copy';
import SrStamp from '../SrStamp';

const ROUTE_D = 'M 520 278 C 390 120, 210 95, 76 196';
const dot = 'absolute -translate-x-1/2 -translate-y-1/2';
// (520,278) and (76,196) of the 560 × 368 box.
const FROM = 'left-[92.86%] top-[75.54%]';
const TO = 'left-[13.57%] top-[53.26%]';

function Marker({ outcome, tone, halo }: { outcome: CaseOutcome | null; tone: 'navy' | 'light'; halo: boolean }) {
  const won = outcome !== null && isFavourable(outcome);
  const edge = tone === 'navy' ? 'border-sr-saffron' : 'border-sr-gold-ink';
  const fill = tone === 'navy' ? 'bg-sr-saffron' : 'bg-sr-gold-ink';
  return (
    <>
      {won && halo && (
        <span className={`${dot} ${TO} h-9 w-9 rounded-full border-[1.5px] border-sr-saffron/45 opacity-0 motion-safe:animate-sr-halo motion-safe:[animation-delay:1500ms] motion-reduce:hidden`} />
      )}
      <span className={`${dot} ${TO}`}>
        {won ? <span className={`block h-4 w-4 rounded-full border-[3px] ${edge}`} /> : <span className={`block h-3.5 w-3.5 rounded-[2px] ${fill}`} />}
      </span>
    </>
  );
}

function Route({ id, tone, outcome, halo, mirror = false }: { id: string; tone: 'navy' | 'light'; outcome: CaseOutcome | null; halo: boolean; mirror?: boolean }) {
  return (
    // English runs the route left to right: the whole drawing mirrored (dots are inside it, so they follow).
    <div aria-hidden="true" className={mirror ? 'pointer-events-none absolute inset-0 -scale-x-100' : 'pointer-events-none absolute inset-0'}>
      <svg viewBox="0 0 560 368" preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="600" height="408">
            <path d={ROUTE_D} pathLength={1} strokeDasharray="1" fill="none" stroke="white" strokeWidth="40" className="animate-sr-route [animation-duration:900ms] motion-reduce:animate-none" />
          </mask>
        </defs>
        <path
          d={ROUTE_D}
          mask={`url(#${id}-mask)`}
          fill="none"
          strokeWidth="2.4"
          strokeDasharray="0.1 8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className={tone === 'navy' ? 'stroke-sr-saffron' : 'stroke-sr-gold-dark'}
        />
      </svg>
      <span className={`${dot} ${FROM} h-2.5 w-2.5 rounded-full ${tone === 'navy' ? 'bg-white/85' : 'border-2 border-sr-mulberry/50 bg-white'}`} />
      <Marker outcome={outcome} tone={tone} halo={halo} />
    </div>
  );
}

export default function SrDocketMark({
  id,
  citation,
  decisionDate,
  outcome,
  size,
  lang = 'fa',
}: {
  /** `en`: English date and a left-to-right route. */
  lang?: Lang;
  /** Unique per page (the mask id). */
  id: string;
  citation: string | null;
  decisionDate: Date | null;
  outcome: CaseOutcome | null;
  size: 'feature' | 'strip' | 'slip';
}) {
  const mirror = lang === 'en';
  const date = decisionDate ? <time dateTime={decisionDate.toISOString().slice(0, 10)}>{courtDate(decisionDate, lang)}</time> : null;

  if (size === 'strip')
    return (
      <div className="relative h-[120px] overflow-hidden rounded-t-[15px] border-b border-s-2 border-b-sr-line-light border-s-sr-saffron bg-sr-blush bg-[repeating-linear-gradient(180deg,transparent_0,transparent_21px,#D9DEE7_21px,#D9DEE7_22px)] md:h-[152px]">
        {citation && (
          <p className="absolute end-4 top-3.5 font-sr-num text-[22px] font-bold leading-none tabular-nums text-sr-mulberry">
            <bdi dir="ltr">{citation}</bdi>
          </p>
        )}
        <div className="absolute inset-x-4 bottom-4 top-12">
          <Route id={id} tone="light" outcome={outcome} halo={false} mirror={mirror} />
        </div>
        {date && (
          <p className="absolute bottom-3 end-4 text-sr-gold-ink">
            <SrStamp look="ink">
              <span className="text-[11px]">{courtDate(decisionDate!, lang, lang === 'en')}</span>
            </SrStamp>
            <span className="sr-only">{date}</span>
          </p>
        )}
      </div>
    );

  const big = size === 'feature';
  return (
    <div className={`relative overflow-hidden ${big ? 'h-full min-h-[200px] bg-sr-mulberry-deep md:min-h-[240px]' : 'h-[150px]'}`}>
      <div className={big ? 'absolute inset-x-6 bottom-6 top-28 md:inset-x-8 md:top-32' : 'absolute inset-x-2 bottom-2 top-16'}>
        <Route id={id} tone="navy" outcome={outcome} halo={big} mirror={mirror} />
      </div>
      <div className={`relative flex flex-col items-end gap-2 ${big ? 'p-6 md:p-8' : ''}`}>
        {citation && (
          <p className={`font-sr-num font-bold leading-none tabular-nums text-white ${big ? 'text-[34px] md:text-[clamp(34px,3.4vw,46px)]' : 'text-[26px]'}`}>
            <bdi dir="ltr">{citation}</bdi>
          </p>
        )}
        {date && <p className="text-[13px] font-bold text-sr-saffron-soft">{date}</p>}
      </div>
    </div>
  );
}
