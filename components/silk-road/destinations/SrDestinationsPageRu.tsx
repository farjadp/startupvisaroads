// ============================================================================
// Component: components/silk-road/destinations/SrDestinationsPageRu.tsx
// /ru/destinations (31 Dec 2026): SrDestinationsPageEn with the Russian words
// of content/silk-road/route-compare.ru.ts and the Russian route comparison.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import SrMasthead from '../SrMasthead';
import SrRoutesCompare from './SrRoutesCompare';
import { SR_LTR_LEADING } from '../ltr-leading';
import { breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import { destinationsEn as P } from '@/content/silk-road/route-compare.ru';

export default function SrDestinationsPageRu() {
  return (
    <div className={`bg-sr-mist font-sr text-sr-mulberry-ink ${SR_LTR_LEADING}`}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: P.crumbHome, url: `${SITE_URL}/ru` },
          { name: P.crumb, url: `${SITE_URL}/ru/destinations` },
        ])}
      />
      <SrMasthead
        crumbs={[{ label: P.crumbHome, href: '/' }, { label: P.crumb }]}
        title={P.h1}
        titleId="ru-destinations-heading"
        sub={P.sub}
        image={{ key: 'denmark-2', alt: P.imageAlt }}
      />
      <div className="pt-10 md:pt-14">
        <SrRoutesCompare locale="ru" itemList />
      </div>
    </div>
  );
}
