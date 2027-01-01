// ============================================================================
// Page: /contact — server wrapper that branches by locale. The English page
// is the original client component (ContactEn.tsx); /fa/contact is its own
// composition with the four Persian channels. Metadata for en stays in
// contact/layout.tsx via metaFor; fa overrides it here.
// ============================================================================
import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faImageUrl } from '@/lib/fa/content';
import ContactEn from './ContactEn';
import FaContact from '@/components/fa/FaContact';
import { contact } from '@/content/fa/contact';
import SrContactPage from '@/components/silk-road/contact/SrContactPage';
import { siteV2For, siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import SrContactEn from '@/components/silk-road/company-en/SrContactEn';
import SrContactEnRu from '@/components/silk-road/company-en/SrContactEn.ru';
import { getMoments, getTeamWithPhotos } from '@/lib/team-photos';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale !== 'fa') return {};
  return buildMetadata({ locale, path: contact.meta.path, title: contact.meta.title, description: contact.meta.description, image: faImageUrl('contact') });
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (locale !== 'fa') {
    // English v2 (template 22 in English): behind its own switch; off = the live ContactEn.
    if (locale === 'ru') return <SrContactEnRu />;
    if (siteV2TemplateFor(locale, 'contact')) return <SrContactEn />;
    return <ContactEn />;
  }
  if (!siteV2For(locale)) return <FaContact />;
  // Photos from admin «همکاران» (or the shipped set); reads never throw.
  const [moments, team] = await Promise.all([getMoments(8), getTeamWithPhotos()]);
  return <SrContactPage moments={moments} team={team} />;
}
