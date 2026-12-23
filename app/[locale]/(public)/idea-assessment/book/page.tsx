// ============================================================================
// Page: /fa/idea-assessment/book — the 30-minute session that opens the idea
// assessment tool, with its own questions, hours and daily limit
// (lib/booking/config.ts ideaRules). Apart from /fa/book-meeting on purpose
// (Farjad, 22 Dec 2026). Persian only, v2 only, noindex (FA_NOINDEX).
// ============================================================================
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { connection } from 'next/server';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { IDEA_BOOK_PATH, ideaBooking } from '@/content/fa/idea-booking';
import SrIdeaBookPage from '@/components/silk-road/idea/SrIdeaBookPage';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'fa') return {};
  return { ...buildMetadata({ locale, path: IDEA_BOOK_PATH, ...ideaBooking.meta }), robots: { index: false, follow: true } };
}

export default async function IdeaBookPage({ params }: Props) {
  const { locale } = await params;
  // Booking is switched by runtime env (Cloud Run), not build env: render per request.
  await connection();
  setRequestLocale(locale);
  if (!isSiteV2()) notFound();
  if (locale !== 'fa') permanentRedirect(`/fa${IDEA_BOOK_PATH}`);
  return <SrIdeaBookPage />;
}
