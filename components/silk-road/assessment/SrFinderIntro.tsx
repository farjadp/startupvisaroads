// ============================================================================
// Component: components/silk-road/assessment/SrFinderIntro.tsx
// The centred band above the finder card on /fa/which-path (07 Readiness
// frame): eyebrow, the h1 (its country count is computed from the routes the
// finder can recommend, never typed), the sub, and one stats line that jumps
// to the atlas below. Server component.
// ============================================================================
import React from 'react';
import { ATLAS, openCount } from '@/lib/fa/route-atlas';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { finder as F, intro } from '@/content/fa/which-path';

export default function SrFinderIntro({ countries }: { countries: number }) {
  return (
    <div className="mx-auto flex max-w-sr-quiz flex-col items-center gap-2.5 text-center">
      <p className="rounded-full border border-sr-saffron/55 bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink">{F.eyebrow}</p>
      <h1 className="text-[clamp(26px,3vw,40px)] font-black leading-[1.25] text-sr-mulberry [text-wrap:balance]">{intro.headline(fa(countries))}</h1>
      <p className="max-w-[62ch] text-[14px] leading-[1.9] text-sr-ink-muted sm:text-[15px]">{F.sub}</p>
      <a
        href="#atlas-heading"
        className="inline-flex min-h-11 items-center rounded-sm px-1 text-[13px] font-bold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
      >
        {F.stats(ATLAS.length, openCount)}
      </a>
    </div>
  );
}
