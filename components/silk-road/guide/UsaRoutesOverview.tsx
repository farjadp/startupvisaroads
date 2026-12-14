// ============================================================================
// Component: components/silk-road/guide/UsaRoutesOverview.tsx
// /fa/usa, website v2 (template 02 §5.3): the US cluster as a route
// accordion under the facts — the same eight-minus-one links and live notes
// as UsaCluster (lib/usa/cluster.ts), under the cluster's own live h2.
// ============================================================================
import React from 'react';
import { USA_CLUSTER } from '@/lib/usa/cluster';
import { codeOf } from '@/lib/silk-road/specialist';
import SrRouteAccordion, { type SrRoute } from './SrRouteAccordion';
import SrOtherDestinations from './SrOtherDestinations';

export default function UsaRoutesOverview({ current }: { current: string }) {
  const routes: SrRoute[] = USA_CLUSTER.filter((i) => i.faPath !== current).map((i) => ({
    key: i.faPath.replace(/^\/+/, '').replace(/\//g, '-'),
    title: i.fa,
    note: i.faNote,
    href: i.faPath,
    code: codeOf(i.fa),
    cta: i.fa,
  }));
  return (
    <section id="routes" aria-labelledby="routes-h" className="scroll-mt-40 bg-sr-blush px-5 py-14 md:px-8 md:py-[72px] lg:px-[5.5%]">
      <div className="mx-auto max-w-sr-programme">
        <h2 id="routes-h" className="mb-8 text-[clamp(26px,3.4vw,42px)] font-black leading-[1.35] text-sr-mulberry">
          بقیه‌ی راهنماهای آمریکا
        </h2>
        <SrRouteAccordion routes={routes} idBase="routes" />
        <SrOtherDestinations className="mt-6" />
      </div>
    </section>
  );
}
