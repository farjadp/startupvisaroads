// ============================================================================
// Component: components/silk-road/destinations/SrDestinationsPageEn.tsx
// /en/destinations (17 Dec 2026): the navy masthead and the route comparison
// of every route in lib/routes-v2. The shell's CTA band and footer follow from
// the public layout. Words: content/silk-road/route-compare.ts.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import SrMasthead from '../SrMasthead';
import SrRoutesCompare from './SrRoutesCompare';
import { SR_LTR_LEADING } from '../ltr-leading';
import { breadcrumbJsonLd, SITE_URL } from '@/lib/seo';
import { destinationsEn as P } from '@/content/silk-road/route-compare';

export default function SrDestinationsPageEn() {
  return (
    <div className={`bg-sr-mist font-sr text-sr-mulberry-ink ${SR_LTR_LEADING}`}>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: P.crumbHome, url: `${SITE_URL}/en` },
          { name: P.crumb, url: `${SITE_URL}/en/destinations` },
        ])}
      />
      <SrMasthead
        crumbs={[{ label: P.crumbHome, href: '/' }, { label: P.crumb }]}
        title={P.h1}
        titleId="en-destinations-heading"
        sub={P.sub}
        image={{ key: 'denmark-2', alt: P.imageAlt }}
      />
      <div className="pt-10 md:pt-14">
        <SrRoutesCompare locale="en" itemList />
      </div>
    </div>
  );
}
