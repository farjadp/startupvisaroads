// ============================================================================
// Page: /faq — the FAQ, in both locales.
// /fa renders the Persian AEO surface through FaPageLayout, unchanged. /en
// renders the English FAQ (./FaqEn.tsx): every question of
// content/fa/faq.ts, written for an international audience, with the
// Iran-specific advice kept as labelled notes. Data: ./en-faqs.ts.
// Website v2 (NEXT_PUBLIC_SITE_V2): /fa renders SrFaqPage (spec 23) from the
// same page object; metadata is unchanged either way.
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import FaPageLayout from '@/components/fa/FaPageLayout';
import { page } from '@/content/fa/faq';
import { faImageUrl, faMeta } from '@/lib/fa/content';
import FaqEn from './FaqEn';
import { siteV2For } from '@/lib/silk-road/site-v2';
import SrFaqPage from '@/components/silk-road/faq/SrFaqPage';
import { FAQ_META, FAQ_PATH } from './en-faqs';
import FaqRu from './FaqEn.ru';
import { FAQ_META as FAQ_META_RU } from './en-faqs.ru';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'en') {
    return buildMetadata({ locale, path: FAQ_PATH, title: FAQ_META.title, description: FAQ_META.description, image: faImageUrl('which-path') });
  }
  if (locale === 'ru') {
    return buildMetadata({ locale, path: FAQ_PATH, title: FAQ_META_RU.title, description: FAQ_META_RU.description, image: faImageUrl('which-path') });
  }
  if (locale !== 'fa') return {};
  return buildMetadata(faMeta(page, locale));
}

export default async function FaqFa({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en' && locale !== 'ru') notFound();
  setRequestLocale(locale);
  if (locale === 'en') return <FaqEn />;
  if (locale === 'ru') return <FaqRu />;

  if (siteV2For('fa')) return <SrFaqPage page={page} />;
  return <FaPageLayout page={page} trail={[{ name: 'سؤالات متداول', path: page.path }]} />;
}
