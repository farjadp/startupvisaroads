// ============================================================================
// /fa/tools with website v2 on (spec design/silk-road/specs/tools.md §1):
// metadata, JSON-LD (ItemList of the tools, BreadcrumbList, FAQPage) and the
// hub. The English hub and the v1 Persian hub are unchanged.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/fa/content';
import { CRS_TOOL_PATH, FUNDS_TOOL_PATH, IDEA_TOOL_PATH, ROUTE_MAP_PATH, TOOLS_HUB_PATH, checkPath } from '@/lib/fa/tool-paths';
import { allCheckRoutes } from '@/lib/fa/tools-data';
import { checkerCopy, crsCopy, fundsCopy, toolsCommon as T, toolsHub as H } from '@/content/fa/tools';
import SrToolsHub from '@/components/silk-road/tools/SrToolsHub';

export const toolsHubMeta = () => ({ title: H.meta.title, description: H.meta.description(allCheckRoutes().length) });

export default function SrToolsHubPage() {
  const checks = allCheckRoutes();
  const items = [
    { name: H.cards.map.title, path: ROUTE_MAP_PATH },
    { name: H.cards.idea.title, path: IDEA_TOOL_PATH },
    { name: crsCopy.h1, path: CRS_TOOL_PATH },
    { name: fundsCopy.h1, path: FUNDS_TOOL_PATH },
    ...checks.map((c) => ({ name: checkerCopy.h1(c.name), path: checkPath(c.slug as never) })),
  ];
  return (
    <SrToolsHub
      checks={checks}
      jsonLd={
        <JsonLd
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'ItemList',
              name: H.h1,
              inLanguage: 'fa-IR',
              itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: `${SITE_URL}/fa${it.path}` })),
            },
            faqJsonLd(H.faq),
            breadcrumbJsonLd(SITE_URL, [
              { name: T.home, path: '' },
              { name: T.hub, path: TOOLS_HUB_PATH },
            ]),
          ]}
        />
      }
    />
  );
}
