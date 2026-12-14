// ============================================================================
// Component: components/silk-road/SrCtaBand.tsx
// The gold call-to-action band above the footer on every Persian page when
// website v2 is on. Copy: content/fa/silk-road.ts (approved 13 Dec 2026).
// On the home page it takes the place of the old closing «گفت‌وگو کنیم»,
// which pointed at /contact — the second button keeps that path.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { ctaBand } from '@/content/fa/silk-road';
import SrTrackedLink from './SrTrackedLink';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';

export default function SrCtaBand() {
  return (
    <section aria-labelledby="sr-cta-band-title" className="bg-sr-gold font-vazir text-sr-navy">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start gap-8 px-5 py-14 sm:px-8 md:flex-row md:items-center md:justify-between md:py-16">
        <h2 id="sr-cta-band-title" className="font-estedad text-[clamp(1.75rem,3.4vw,2.5rem)] font-black leading-[1.4]">
          {ctaBand.title}
        </h2>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <SrTrackedLink
            href={ctaBand.primary.href}
            area="cta"
            className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sr-navy px-7 py-3 font-bold text-white transition-colors duration-150 hover:bg-sr-deep ${focusRing}`}
            label={ctaBand.primary.label}
          >
            {ctaBand.primary.label}
            <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
          </SrTrackedLink>
          <SrTrackedLink
            href={ctaBand.secondary.href}
            area="cta"
            className={`inline-flex min-h-12 items-center justify-center rounded-full border-2 border-sr-navy px-7 py-3 font-bold transition-colors duration-150 hover:bg-sr-navy hover:text-white ${focusRing}`}
          >
            {ctaBand.secondary.label}
          </SrTrackedLink>
        </div>
      </div>
    </section>
  );
}
