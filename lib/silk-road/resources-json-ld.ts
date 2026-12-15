// ============================================================================
// lib/silk-road/resources-json-ld.ts
// Structured data for the resource library (spec 17 §10) and each resource's
// page (spec 18 §10). Every field is true today: real files, free, based on a
// guide. Not used: ratings, download counts, offers, a personal author, and
// numberOfPages: the Finland meta says ۱۵۲ and ۱۰۲ pages, the files have 15
// slides each (15 Dec 2026), so no page count is emitted until meta is fixed.
// ============================================================================
import { SITE_URL, ORGANIZATION_ID, webPageJsonLd } from '@/lib/seo';
import { breadcrumbJsonLd } from '@/lib/fa/content';
import { RESOURCES_PATH } from '@/lib/fa/resource-paths';
import { mimeOf, resourceHref, type Resource, type ResourceFile } from './resources';
import { resourcesLabels, resourceLabels } from '@/content/fa/resources';

function documentOf(r: Resource, f: ResourceFile, url: string) {
  return {
    '@type': 'DigitalDocument',
    name: f.title,
    description: f.description,
    url,
    encodingFormat: mimeOf(f),
    inLanguage: f.lang,
    isAccessibleForFree: true,
    isBasedOn: `${SITE_URL}/fa${r.guidePath}`,
    publisher: { '@id': ORGANIZATION_ID },
    ...(r.reviewed ? { dateModified: r.reviewed } : {}),
  };
}

/** /fa/resources: CollectionPage with an ItemList of the works, plus the breadcrumb. */
export function resourcesLibraryJsonLd(list: Resource[]) {
  const url = `${SITE_URL}/fa${RESOURCES_PATH}`;
  return [
    {
      ...webPageJsonLd({ url, title: resourcesLabels.title, description: resourcesLabels.description, locale: 'fa' }, 'CollectionPage'),
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: list.length,
        itemListElement: list.map((r, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { ...documentOf(r, r.primary, `${SITE_URL}/fa${resourceHref(r)}`), name: r.title },
        })),
      },
    },
    breadcrumbJsonLd(SITE_URL, [
      { name: resourcesLabels.crumbHome, path: '' },
      { name: resourcesLabels.crumb, path: RESOURCES_PATH },
    ]),
  ];
}

/** /fa/resources/<slug>: WebPage whose mainEntity is one DigitalDocument per file, plus the breadcrumb. */
export function resourcePageJsonLd(r: Resource) {
  const url = `${SITE_URL}/fa${r.href}`;
  const docs = r.files.map((f) => documentOf(r, f, `${SITE_URL}${f.href}`));
  return [
    {
      ...webPageJsonLd({ url, title: `${r.title} — ${resourceLabels.titleSuffix}`, description: r.description, locale: 'fa' }),
      mainEntity: docs.length === 1 ? docs[0] : docs,
    },
    breadcrumbJsonLd(SITE_URL, [
      { name: resourcesLabels.crumbHome, path: '' },
      { name: resourcesLabels.crumb, path: RESOURCES_PATH },
      { name: r.title, path: r.href },
    ]),
  ];
}
