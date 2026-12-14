// ============================================================================
// Component: components/silk-road/assessment/SrQuizIntro.tsx
// The short band above the quiz desk on /fa/which-path (spec 07 §3 A.1): the
// live h1 and sub on one side; the three live atlas counts and the flag strip
// (one link to the atlas, as v1) on the other. Kept short so the desk starts
// in the first viewport at 1280×800.
// ============================================================================
import React from 'react';
import AtlasFlag from '@/components/fa/AtlasFlag';
import { ATLAS, atlasFlag, countryCount, openCount, type AtlasRoute } from '@/lib/fa/route-atlas';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { intro } from '@/content/fa/which-path';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';

function oneFlagPerCountry(): AtlasRoute[] {
  const seen = new Set<string>();
  return ATLAS.filter((r) => {
    const k = r.region === 'canada' ? 'canada' : r.key;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export default function SrQuizIntro() {
  const stats = [
    { n: countryCount, label: intro.stats.countries },
    { n: ATLAS.length, label: intro.stats.routes },
    { n: openCount, label: intro.stats.open },
  ];
  return (
    <div className="mx-auto grid max-w-sr-desk gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-10">
      <div>
        <h1 className="text-[clamp(24px,2.9vw,40px)] font-black leading-[1.2] text-sr-mulberry [text-wrap:balance]">{intro.headline(fa(countryCount))}</h1>
        <p className="mt-2 max-w-[60ch] text-[14px] sm:text-[15px] leading-[1.85] text-sr-ink-muted">{intro.sub}</p>
      </div>
      <div className="hidden flex-col gap-3 sm:flex">
        <dl className="m-0 grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="text-[12.5px] font-bold leading-[1.5] text-sr-ink-muted">{s.label}</dt>
              <dd className="m-0 text-[28px] font-black leading-none text-sr-mulberry md:text-[36px]">{fa(s.n)}</dd>
            </div>
          ))}
        </dl>
        <a
          href="#atlas-heading"
          aria-label={L.flagStrip}
          className="flex min-h-11 flex-wrap items-center gap-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
        >
          {/* Only countries with a flag: Israel has none on purpose (lib/fa/flags.ts), and its blank tile read as a broken flag here. */}
          {oneFlagPerCountry()
            .filter((r) => atlasFlag(r))
            .map((r) => (
              <span key={r.key} className={r.status === 'closed' ? 'opacity-50 grayscale' : ''}>
                <AtlasFlag route={r} className="h-5" />
              </span>
            ))}
        </a>
      </div>
    </div>
  );
}
