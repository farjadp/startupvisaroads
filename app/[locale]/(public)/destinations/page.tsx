// ============================================================================
// Page: /fa/destinations — every destination with a Persian guide, search,
// region filter and a two-destination comparison (website v2, template 01).
// Persian only, v2 only: while the switch is off the middleware 301s
// /fa/destinations to /en/destinations as production does (FA_V2_OFF_TO_EN);
// the page itself 404s off and on /en, and
// the sitemap, nav and link inventory leave it out (lib/fa/paths FA_V2_ONLY).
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
import SrDestinationsPage, { DESTINATIONS_PATH } from '@/components/silk-road/destinations/SrDestinationsPage';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!destinationsAvailable(locale)) return {};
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
  return <SrDestinationsPage />;
}
