// ============================================================================
// Component: components/silk-road/destinations/SrRoutesCompare.tsx
// Server wrapper of the route comparison: builds the rows from lib/routes-v2
// for one locale, writes the Dataset JSON-LD (and, where the page has no other
// list, the ItemList of routes), and renders the client explorer, whose first
// HTML is the whole table.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import SrRouteExplorer from './SrRouteExplorer';
import { ROUTES_V2 } from '@/lib/routes-v2';
import { buildRouteRows, FX_SOURCE, type CompareLocale, type RouteRow, type RouteWordsRu } from '@/lib/silk-road/route-compare';
import RU_ROUTE_WORDS from '@/content/i18n/routes-v2.ru.json';
import { ORGANIZATION_ID, SITE_URL } from '@/lib/seo';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { routeCompareCopy } from '@/lib/i18n/ru/compare';

const PATH = '/destinations';

export function routeRows(locale: CompareLocale): RouteRow[] {
  return buildRouteRows(locale, ROUTES_V2, isSiteV2(), locale === 'ru' ? (RU_ROUTE_WORDS as RouteWordsRu) : undefined);
}

export function routesDatasetJsonLd(locale: CompareLocale, rows: RouteRow[]) {
  const C = routeCompareCopy(locale);
  const pageUrl = `${SITE_URL}/${locale}${PATH}`;
  const sources = [...new Set(ROUTES_V2.flatMap((r) => r.sources.map((s) => s.url)))];
  const modified = rows.reduce((a, r) => (r.checked > a ? r.checked : a), '');
  const countries = [...new Set(rows.map((r) => r.country))].map((c) => ({ '@type': 'Country', name: routeCompareCopy('en').countries[c] }));
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${pageUrl}#dataset`,
    name: C.heading,
    description: C.intro(C.digits(String(rows.length)), C.digits(String(countries.length))),
    url: `${pageUrl}#${C.sectionId}`,
    inLanguage: locale === 'fa' ? 'fa-IR' : locale === 'ru' ? 'ru' : 'en',
    creator: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    isAccessibleForFree: true,
    dateModified: modified,
    spatialCoverage: countries,
    variableMeasured: Object.values(C.table.cols).filter((v) => v !== C.table.cols.pick),
    isBasedOn: [...sources, FX_SOURCE],
  };
}

export function routesItemListJsonLd(locale: CompareLocale, rows: RouteRow[]) {
  const C = routeCompareCopy(locale);
  const pageUrl = `${SITE_URL}/${locale}${PATH}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: C.heading,
    inLanguage: locale === 'fa' ? 'fa-IR' : locale === 'ru' ? 'ru' : 'en',
    numberOfItems: rows.length,
    itemListElement: rows.map((r, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: `${C.countries[r.country]}: ${r.name}`,
      url: r.href ? `${SITE_URL}/${locale}${r.href}` : `${pageUrl}#route-${r.key}`,
    })),
  };
}

/** `itemList`: also write the ItemList (the English page; /fa keeps its own list of fifteen guides). */
export default function SrRoutesCompare({ locale, itemList = false }: { locale: CompareLocale; itemList?: boolean }) {
  const rows = routeRows(locale);
  return (
    <>
      <JsonLd data={[routesDatasetJsonLd(locale, rows), itemList ? routesItemListJsonLd(locale, rows) : null]} />
      <SrRouteExplorer rows={rows} locale={locale} />
    </>
  );
}
