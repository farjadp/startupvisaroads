// ============================================================================
// Page: /europe/spain — serves both locales.
// /fa renders the Persian-first guide from content/fa/europe-spain.ts through
// FaPageLayout, unchanged. /en renders SpainEn, the English guided route built
// from the same verified module. Any other locale 404s.
// ============================================================================
import SrBespokeFrame from '@/components/silk-road/bespoke/SrBespokeFrame';
import { siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import FaPageLayout from '@/components/fa/FaPageLayout';
import { page } from '@/content/fa/europe-spain';
import { faMeta } from '@/lib/fa/content';
import SpainEn from './SpainEn';
import { SPAIN_EN } from './meta';
import SpainRu from './SpainEn.ru';
import { SPAIN_EN as SPAIN_RU } from './meta.ru';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'fa') return buildMetadata(faMeta(page, locale));
  if (locale === 'en') {
    return buildMetadata({ title: SPAIN_EN.title, description: SPAIN_EN.description, path: SPAIN_EN.path, locale, image: SPAIN_EN.image });
  }
  if (locale === 'ru') {
    return buildMetadata({ title: SPAIN_RU.title, description: SPAIN_RU.description, path: SPAIN_RU.path, locale, image: SPAIN_RU.image });
  }
  return {};
}

export default async function SpainEurope({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en' && locale !== 'ru') notFound();
  // Before the first <Link>, so the route stays static.
  setRequestLocale(locale);
  // Russian (31 Dec 2026): the English guided route with Russian words, in the v2 frame.
  if (locale === 'ru') return <SrBespokeFrame><SpainRu v2 /></SrBespokeFrame>;
  if (locale === 'fa') return <FaPageLayout page={page} trail={[{ name: 'اسپانیا', path: page.path }]} />;
  const v2 = siteV2TemplateFor('en', 'country');
  return v2 ? <SrBespokeFrame><SpainEn v2 /></SrBespokeFrame> : <SpainEn />;
}
