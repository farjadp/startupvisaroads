// ============================================================================
// Component: components/silk-road/assessment/SrFinderIntro.tsx
// The centred band above the finder card on /fa/which-path (07 Readiness
// frame): eyebrow, the h1 (its country count is computed from the routes the
// finder can rank, never typed), the sub, and one stats line from the same
// set, so the two numbers agree. Server component.
// ============================================================================
import React from 'react';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { finder as F, intro } from '@/content/fa/which-path';

export default function SrFinderIntro({ stats, eyebrow = F.eyebrow, sub = F.sub }: { stats: { countries: number; routes: number; open: number }; eyebrow?: string; sub?: string }) {
  return (
    <div className="mx-auto flex max-w-sr-quiz flex-col items-center gap-2.5 text-center">
      <p className="rounded-full border border-sr-saffron/55 bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink">{eyebrow}</p>
      <h1 className="text-[clamp(26px,3vw,40px)] font-black leading-[1.25] text-sr-mulberry [text-wrap:balance]">{intro.headline(fa(stats.countries))}</h1>
      <p className="max-w-[62ch] text-[14px] leading-[1.9] text-sr-ink-muted sm:text-[15px]">{sub}</p>
      <p className="text-[13px] font-bold text-sr-mulberry">{F.stats(stats.routes, stats.countries, stats.open)}</p>
    </div>
  );
}
