// ============================================================================
// Page: /webinar — the Persian meetup, driven by WEBINAR_DATE. The meetup is
// held in Persian, so /en/webinar has no page of its own: the middleware
// sends it to /fa/webinar with a 301 (lib/legacy-redirects EN_TO_FA), and
// this page redirects too in case a request reaches it.
// ============================================================================
import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata, SITE_URL, ORGANIZATION_ID, FOUNDER_ID } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import FaWebinar from '@/components/fa/FaWebinar';
import SrWebinarPage from '@/components/silk-road/events/SrWebinarPage';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { webinar, WEBINAR_DATE, WEBINAR_MINUTES, PLAYLIST_URL, WEBINAR_POSTER, LIVE_LINKS } from '@/content/fa/webinar';

/** schema.org Event for the next Persian meetup, so search and AI answers can list it. */
function meetupJsonLd() {
  if (!WEBINAR_DATE) return null;
  const start = new Date(WEBINAR_DATE);
  const end = new Date(start.getTime() + WEBINAR_MINUTES * 60_000);
  const url = `${SITE_URL}/fa${webinar.meta.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: webinar.meta.title,
    description: webinar.meta.description,
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
    location: [url, ...LIVE_LINKS.flatMap((l) => (l.href ? [l.href] : []))].map((u) => ({ '@type': 'VirtualLocation', url: u })),
    inLanguage: 'fa',
    isAccessibleForFree: true,
    image: `${SITE_URL}${WEBINAR_POSTER}`,
    url,
    organizer: { '@id': ORGANIZATION_ID },
    performer: { '@id': FOUNDER_ID },
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'CAD', availability: 'https://schema.org/InStock', url, validFrom: '2026-11-06' },
    subjectOf: { '@type': 'CreativeWorkSeries', name: 'رویداد آنلاین استارتاپ و استارتاپ ویزا', url: PLAYLIST_URL },
  };
}

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'fa') return {};
  return buildMetadata({ locale, path: webinar.meta.path, title: webinar.meta.title, description: webinar.meta.description, image: `${SITE_URL}${WEBINAR_POSTER}` });
}

export default async function WebinarPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (locale !== 'fa') permanentRedirect('/fa/webinar');
  return (
    <>
      <JsonLd data={[meetupJsonLd()]} />
      {/* Website v2: template 20 (spec 15-20); off = the live page. */}
      {siteV2For(locale) ? <SrWebinarPage /> : <FaWebinar />}
    </>
  );
}
