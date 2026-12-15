// ============================================================================
// Component: components/silk-road/assessment/SrWhichPath.tsx
// /fa/which-path with website v2 on (template 07, rebuilt 14 Dec 2026 on the
// app's matching engine, then turned into the filter-based route map the
// same day: spec tools.md §2). Server composition: the page's JSON-LD
// (passed in by the route), the centred intro with the h1, the route map,
// «ادامه‌ی مسیر», then the live atlas, comparison and
// eligibility widgets, restyled from outside with class remaps (their
// markup, data, links and anchors are not touched).
// ============================================================================
import React from 'react';
import RouteAtlas from '@/components/fa/RouteAtlas';
import RouteCompare from '@/components/fa/RouteCompare';
import Eligibility from '@/components/fa/Eligibility';
import Reveal from '@/components/fa/motion/Reveal';
import { SR_GREY_REMAP } from '../guide/remap';
import { finder as F } from '@/content/fa/which-path';
import { faDate } from '@/lib/fa/format';
import { FX } from '@/lib/fx';
import { finderPageStats, finderRoutes } from '@/lib/fa/route-finder-data';
import SrFinderIntro from './SrFinderIntro';
import SrRouteMap from './SrRouteMap';
import { mapCopy } from '@/content/fa/tools';
import SrNextSteps from './SrNextSteps';
import SrToolTabs from './SrToolTabs';
import { Gauge, Map, Table2 } from 'lucide-react';
import { openStartupCountries } from '@/lib/team-match/settings';
import { COUNTRY_FA } from '@/content/fa/team-match';

/**
 * The v1 widgets were drawn for the ink-on-paper site. Inside this wrapper
 * their fonts, ink, lime and greys read as Silk Road (fonts → Vazirmatn,
 * ink → mulberry, lime → saffron, greys → the AA muted ink).
 */
const WIDGET_REMAP = [
  '[--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]',
  SR_GREY_REMAP,
  String.raw`[&_.text-\[\#1a1a1a\]]:text-sr-mulberry`,
  String.raw`[&_.border-\[\#1a1a1a\]]:border-sr-mulberry`,
  String.raw`[&_.bg-\[\#1a1a1a\]]:bg-sr-mulberry`,
  String.raw`[&_.bg-\[\#CCFF00\]]:bg-sr-saffron`,
  String.raw`[&_.text-\[\#CCFF00\]]:text-sr-saffron`,
  String.raw`[&_.bg-\[\#F2F0E9\]]:bg-sr-blush-tint`,
  String.raw`[&_.text-\[\#F2F0E9\]]:text-sr-parchment`,
  // Design QA 14 Dec 2026: the compare table's sort buttons were 20px tall; 44px targets in v2.
  '[&_thead_button]:min-h-11',
  '[&_thead_button]:focus-visible:outline [&_thead_button]:focus-visible:outline-2 [&_thead_button]:focus-visible:outline-offset-2 [&_thead_button]:focus-visible:outline-sr-saffron',
].join(' ');

export default function SrWhichPath({ jsonLd }: { jsonLd: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink">
      {jsonLd}
      <div className="px-4 pb-5 pt-6 md:px-[5.5%] lg:pt-9">
        <SrFinderIntro stats={finderPageStats()} eyebrow={mapCopy.eyebrow} sub={mapCopy.sub} />
      </div>
      <div className="px-4 pb-10 md:px-[5.5%]">
        <SrRouteMap routes={finderRoutes()} fxDate={faDate(FX.date)} teamCountries={openStartupCountries().map((c) => ({ code: c, name: COUNTRY_FA[c] }))} />
      </div>
      <div className="px-4 pb-[52px] md:px-[5.5%]">
        <SrNextSteps heading={F.next.heading} note={F.next.note} items={F.next.items} />
      </div>
      {/* Atlas, comparison and threshold checker share one tabbed block (Farjad, 15 Dec 2026: three stacked sections were too much scrolling). */}
      <div className={`bg-white px-4 py-12 md:px-[5.5%] md:py-16 ${WIDGET_REMAP}`}>
        <Reveal className="mx-auto max-w-sr-desk">
          <SrToolTabs
            tabs={[
              { id: 'atlas', label: F.tabs.atlas, hint: F.tabs.atlasHint, icon: <Map className="h-4 w-4" />, panel: <RouteAtlas dense /> },
              { id: 'compare', label: F.tabs.compare, hint: F.tabs.compareHint, icon: <Table2 className="h-4 w-4" />, panel: <RouteCompare inTabs /> },
              { id: 'calc', label: F.tabs.calc, hint: F.tabs.calcHint, icon: <Gauge className="h-4 w-4" />, panel: <Eligibility inTabs /> },
            ]}
          />
        </Reveal>
      </div>
    </div>
  );
}
