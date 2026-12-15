// ============================================================================
// Page: /fa/resources — the resource library (website v2, template 17).
// Persian only, v2 only: while the switch is off the middleware 301s
// /fa/resources to /en/resources as production does (FA_V2_OFF_TO_EN); the
// page itself 404s off and on /en, and the sitemap and link inventory leave it
// out (lib/fa/paths FA_V2_ONLY).
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faImageUrl } from '@/lib/fa/content';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { RESOURCES_PATH } from '@/lib/fa/resource-paths';
import { resources } from '@/lib/silk-road/resources';
import { resourcesLabels as L } from '@/content/fa/resources';
import SrResourcesPage from '@/components/silk-road/resources/SrResourcesPage';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!siteV2For(locale)) return {};
  return buildMetadata({ locale, path: RESOURCES_PATH, title: L.title, description: L.description, image: faImageUrl('finland') });
}

export default async function Resources({ params }: Props) {
  const { locale } = await params;
  if (!siteV2For(locale)) notFound();
  const list = resources();
  // Spec 17 §5.4: an empty library does not ship.
  if (list.length === 0) notFound();
  setRequestLocale(locale);
  return <SrResourcesPage list={list} />;
}
