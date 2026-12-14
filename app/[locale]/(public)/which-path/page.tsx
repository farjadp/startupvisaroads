// ============================================================================
// Page: /which-path — the route assessment, in both locales.
// /fa renders the Persian lead magnet exactly as before. /en renders the
// English assessment (./WhichPathEn.tsx): same questions, same scorer
// (lib/fa/path-quiz.ts), English copy and English guides. The English site's
// other self-assessment, the Express Entry calculator at /en/tools, is
// linked from the English page rather than repeated.
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import { faImageUrl, faServiceJsonLd } from '@/lib/fa/content';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import PathQuiz from '@/components/fa/PathQuiz';
import RouteCompare from '@/components/fa/RouteCompare';
import Eligibility from '@/components/fa/Eligibility';
import RouteAtlas from '@/components/fa/RouteAtlas';
import { ATLAS } from '@/lib/fa/route-atlas';
import { meta } from '@/content/fa/which-path';
import WhichPathEn from './WhichPathEn';
import { siteV2For } from '@/lib/silk-road/site-v2';
import SrWhichPath from '@/components/silk-road/assessment/SrWhichPath';
import { EN_META, EN_PATH } from './en-copy';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'en') {
    return buildMetadata({ locale, path: EN_PATH, title: EN_META.title, description: EN_META.description, image: faImageUrl('which-path') });
  }
  if (locale !== 'fa') return {};
  return buildMetadata({ locale, path: meta.path, title: meta.title, description: meta.description, image: faImageUrl('which-path') });
}

export default async function WhichPathFa({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  setRequestLocale(locale);
  if (locale === 'en') return <WhichPathEn />;

  // The three JSON-LD blocks, byte for byte the same with v2 on or off.
  const jsonLd = (
      <JsonLd
        data={[
          faServiceJsonLd(),
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            '@id': `${SITE_URL}/fa${meta.path}`,
            name: meta.title,
            description: meta.description,
            url: `${SITE_URL}/fa${meta.path}`,
            inLanguage: 'fa-IR',
            applicationCategory: 'BusinessApplication',
            browserRequirements: 'JavaScript',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'CAD' },
            provider: { '@type': 'ProfessionalService', '@id': `${SITE_URL}/fa#service` },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'اطلس مسیرهای مهاجرت کارآفرینی',
            inLanguage: 'fa-IR',
            itemListElement: ATLAS.map((r, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: `${r.name}: ${r.programme}`,
              description: r.line,
              url: `${SITE_URL}/fa${r.href}`,
            })),
          },
        ]}
      />
  );
  // Website v2 (template 07): same metadata, JSON-LD, h1 and widgets in the Silk Road desk.
  if (siteV2For('fa')) return <SrWhichPath jsonLd={jsonLd} />;
  return (
    <div className="w-full px-4 md:px-8 border-x border-[#1a1a1a]/10 max-w-[1400px] mx-auto bg-[#F2F0E9] font-vazir">
      {jsonLd}
      <div className="pt-12 pb-4 md:pt-20">
        <PathQuiz />
      </div>
      <RouteAtlas />
      {/* The quiz answers "which route" and the atlas "what exists"; these
          two answer "and can I clear it", for the reader who wants numbers. */}
      <div className="border-t border-[#1a1a1a]/15 pb-20 md:pb-28">
        <RouteCompare />
        <Eligibility />
      </div>
    </div>
  );
}
