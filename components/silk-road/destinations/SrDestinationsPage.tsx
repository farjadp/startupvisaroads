// ============================================================================
// Component: components/silk-road/destinations/SrDestinationsPage.tsx
// /fa/destinations, template 01 (spec 01): the navy masthead, the catalogue
// (search, regions, compare, fifteen cards) and the which-path band. The
// shell's CTA band and footer follow from the public layout.
// Server component; the catalogue is the only client island.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import SrMasthead from '../SrMasthead';
import SrQuizBand from '../SrQuizBand';
import SrDestinationCatalogue from './SrDestinationCatalogue';
import SrDestinationsTable from './SrDestinationsTable';
import SrRoutesCompare from './SrRoutesCompare';
import { buildDestinations } from '@/lib/silk-road/compare';
import { assessmentCard } from '@/lib/silk-road/atlas';
import { breadcrumbJsonLd, faRoutesJsonLd } from '@/lib/fa/content';
import { SITE_URL } from '@/lib/seo';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { home } from '@/content/fa/home';
import { mapBand } from '@/content/fa/silk-road-home';

export const DESTINATIONS_PATH = '/destinations';

export default function SrDestinationsPage() {
  const entries = buildDestinations();
  const n = fa(String(entries.length));
  // The band describes the route map, as on the home page and in the v2 nav, not the seven-question quiz.
  const quiz = { ...assessmentCard(), ...mapBand };
  return (
    <div className="bg-sr-mist font-sr text-sr-mulberry-ink">
      <JsonLd
        data={[
          // Names: each guide's own title head (audit #3; /fa/pnp was «کانادا»).
          faRoutesJsonLd(entries.map((e) => ({ name: e.routeName, path: e.href, description: e.summary }))),
          breadcrumbJsonLd(SITE_URL, [
            { name: L.crumbHome, path: '' },
            { name: L.crumb, path: DESTINATIONS_PATH },
          ]),
        ]}
      />
      <SrMasthead
        crumbs={[{ label: L.crumbHome, href: '/' }, { label: L.crumb }]}
        title={L.h1}
        titleId="fa-destinations-heading"
        sub={L.intro(n)}
        image={{ key: 'denmark-2', alt: '' }}
      />
      <SrDestinationCatalogue entries={entries} />
      <SrDestinationsTable entries={entries} />
      {/* Every route in lib/routes-v2, sortable, with the quick filter and a three-route compare (17 Dec 2026). */}
      <SrRoutesCompare locale="fa" />
      <div className="mx-auto max-w-sr-wide px-[5.5%] pb-16 md:pb-20">
        <SrQuizBand card={quiz} action={home.hero.primary.label} tone="light" />
      </div>
    </div>
  );
}
