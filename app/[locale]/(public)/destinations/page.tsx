// ============================================================================
// Page: /destinations
//   · /fa/destinations — every destination with a Persian guide, search,
//     region filter, a two-destination comparison (website v2, template 01),
//     then the route comparison of every route in lib/routes-v2. Persian v2
//     only: while the switch is off the middleware 301s /fa/destinations to
//     /en/destinations as production does (FA_V2_OFF_TO_EN).
//   · /en/destinations — the English route comparison (17 Dec 2026). Before
//     this the English URL 404ed while /destinations 301ed to it.
// Other locales 404 (lib/silk-road/site-v2 destinationsAvailable).
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faImageUrl } from '@/lib/fa/content';
import { destinationsAvailable } from '@/lib/silk-road/site-v2';
import { atlasDestinations } from '@/content/fa/silk-road';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { destinationsEn } from '@/content/silk-road/route-compare';
import { ROUTES_V2 } from '@/lib/routes-v2';
import SrDestinationsPage, { DESTINATIONS_PATH } from '@/components/silk-road/destinations/SrDestinationsPage';
import SrDestinationsPageEn from '@/components/silk-road/destinations/SrDestinationsPageEn';
import SrDestinationsPageRu from '@/components/silk-road/destinations/SrDestinationsPageRu';
import { destinationsEn as destinationsRu } from '@/content/silk-road/route-compare.ru';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!destinationsAvailable(locale)) return {};
  if (locale === 'en' || locale === 'ru') {
    const P = locale === 'ru' ? destinationsRu : destinationsEn;
    const countries = new Set(ROUTES_V2.map((r) => r.country)).size;
    return buildMetadata({
      locale,
      path: DESTINATIONS_PATH,
      title: P.title,
      description: P.description(String(ROUTES_V2.length), String(countries)),
      image: faImageUrl('denmark-2'),
    });
  }
  return buildMetadata({
    locale,
    path: DESTINATIONS_PATH,
    title: L.title,
    description: L.description(fa(String(atlasDestinations.length))),
    image: faImageUrl('denmark-2'),
  });
}

export default async function Destinations({ params }: Props) {
  const { locale } = await params;
  if (!destinationsAvailable(locale)) notFound();
  setRequestLocale(locale);
  if (locale === 'ru') return <SrDestinationsPageRu />;
  return locale === 'en' ? <SrDestinationsPageEn /> : <SrDestinationsPage />;
}
