'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrQuizResult.tsx
// The route finder's answer (spec 07 §5, §12.1): a stamped badge with the
// destination's flag (too-early: muted, no flag), the live title as the h2,
// the live «why», the guide link, «ویرایش پاسخ‌ها», «ارزیابی دوباره» and the
// nearby routes. Every sentence comes from recommendPath and
// content/fa/which-path.ts; the next-step card is held (no approved copy).
// ============================================================================
import React from 'react';
import { ArrowLeft, Pencil, RotateCcw } from 'lucide-react';
import SrStamp from '../SrStamp';
import SrTrackedLink from '../SrTrackedLink';
import Flag from '@/components/fa/Flag';
import AtlasFlag from '@/components/fa/AtlasFlag';
import Reveal from '@/components/fa/motion/Reveal';
import { srFlagFor } from '@/lib/silk-road/guide';
import { NEARBY, atlasByKey, type AtlasRoute } from '@/lib/fa/route-atlas';
import type { Recommendation } from '@/lib/fa/path-quiz';
import { ui } from '@/content/fa/which-path';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export default function SrQuizResult({
  result,
  headingRef,
  onEdit,
  onRestart,
}: {
  result: Recommendation;
  headingRef: React.Ref<HTMLHeadingElement>;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const tooEarly = result.path === 'too-early';
  const code = tooEarly ? null : (srFlagFor(result.href) ?? null);
  const nearby = NEARBY[result.path].map(atlasByKey).filter((r): r is AtlasRoute => Boolean(r));
  return (
    <div className="flex flex-col gap-5">
      <SrStamp key={result.path} press tone={tooEarly ? 'paused' : 'plain'} small className="self-start">
        <span className="inline-flex items-center gap-1.5">
          {code && <Flag code={code} className="h-3.5 w-auto" />}
          {L.resultBadge}
        </span>
      </SrStamp>
      <h2 ref={headingRef} tabIndex={-1} id="wp-result-heading" className="text-[clamp(26px,2.7vw,34px)] font-black leading-[1.3] text-sr-mulberry [text-wrap:balance] focus:outline-none [&:focus-visible]:!outline-none [&:focus-visible]:!shadow-none">
        {result.title}
      </h2>
      <Reveal className="rounded-sr-strip bg-sr-blush-tint px-5 py-4">
        <p className="text-[13px] font-black text-sr-gold-ink">{L.whyLabel}</p>
        <p className="mt-1.5 text-[14.5px] leading-[1.8] text-sr-mulberry-ink">{result.why}</p>
      </Reveal>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SrTrackedLink
          href={result.href}
          area="page"
          label={tooEarly ? L.tooEarlyGuide : ui.readMore}
          className={`group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-6 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft active:translate-y-px ${ringMul}`}
        >
          {tooEarly ? L.tooEarlyGuide : ui.readMore}
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
        </SrTrackedLink>
        <button
          type="button"
          onClick={onEdit}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-sr-mulberry px-5 py-2.5 text-[13.5px] font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-blush ${ringMul}`}
        >
          <Pencil aria-hidden="true" className="h-4 w-4" />
          {L.edit}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-2 text-[13.5px] font-extrabold text-sr-ink-muted underline underline-offset-4 transition-colors duration-150 hover:text-sr-mulberry ${ringMul}`}
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          {ui.restart}
        </button>
      </div>
      {nearby.length > 0 && (
        <div className="border-t border-sr-line-light pt-4">
          <p className="mb-2.5 text-[13px] font-extrabold text-sr-mulberry">{ui.nearby}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {nearby.map((r) => (
              <li key={r.key}>
                <SrTrackedLink
                  href={r.href}
                  area="page"
                  label={r.name}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-sr-line-light bg-white px-3.5 py-2 text-[13.5px] font-bold text-sr-mulberry transition-colors duration-150 hover:border-sr-saffron ${ringMul}`}
                >
                  <AtlasFlag route={r} className="h-4" />
                  {r.name}
                </SrTrackedLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
