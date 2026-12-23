// ============================================================================
// Page: /fa/idea-assessment — introduces the idea assessment tool at
// idea.visaroads.com. Persian only, like the tool: /en/idea-assessment moves
// here with a 301 (lib/legacy-redirects EN_TO_FA). v2 only (FA_V2_ONLY).
// ============================================================================
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata, ORGANIZATION_ID, SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/fa/content';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { videoJsonLd } from '@/content/fa/videos';
import { IDEA_PATH, ideaPage } from '@/content/fa/idea-assessment';
import { offerState } from '@/lib/idea/offer-store';
import JsonLd from '@/components/JsonLd';
import SrIdeaPage from '@/components/silk-road/idea/SrIdeaPage';

/** The free places left are counted from the bookings: a booking refreshes them at once, else within five minutes. */
export const revalidate = 300;

type Props = { params: Promise<{ locale: string }> };

const url = `${SITE_URL}/fa${IDEA_PATH}`;

const serviceJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${url}#service`,
  name: ideaPage.meta.title,
  description: ideaPage.meta.description,
  serviceType: 'Startup idea assessment',
  url,
  provider: { '@id': ORGANIZATION_ID },
  availableLanguage: 'fa',
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'fa') return {};
  return buildMetadata({ locale, path: IDEA_PATH, title: ideaPage.meta.title, description: ideaPage.meta.description });
}

export default async function IdeaAssessmentPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (!isSiteV2()) notFound();
  if (locale !== 'fa') permanentRedirect(`/fa${IDEA_PATH}`);
  return (
    <>
      <JsonLd data={[serviceJsonLd, faqJsonLd([...ideaPage.faq.items]), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, { name: ideaPage.crumb, path: IDEA_PATH }]), ...videoJsonLd([{ id: ideaPage.video.id, title: ideaPage.video.name, tags: [], published: ideaPage.video.published }])]} />
      <SrIdeaPage left={(await offerState())?.left ?? null} />
    </>
  );
}
