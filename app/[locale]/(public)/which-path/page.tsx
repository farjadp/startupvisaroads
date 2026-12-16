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
import { finder, meta } from '@/content/fa/which-path';
import { mapCopy } from '@/content/fa/tools';
import { finderCountryCount } from '@/lib/fa/route-finder-data';
import WhichPathEn from './WhichPathEn';
import { siteV2For, siteV2TemplateFor } from '@/lib/silk-road/site-v2';
import SrWhichPath from '@/components/silk-road/assessment/SrWhichPath';
import SrWhichPathEn from '@/components/silk-road/assessment/SrWhichPathEn';
import { EN_META, EN_PATH } from './en-copy';

type Props = { params: Promise<{ locale: string }> };

/**
 * The Persian title and description. v1 keeps its live strings; with
 * website v2 on, the route finder no longer asks seven questions, so the
 * description says what it does now (same path, same main keywords).
 */
function faMeta(): { title: string; description: string } {
  if (!siteV2For('fa')) return { title: meta.title, description: meta.description };
  return { title: finder.meta.title, description: mapCopy.metaDescription(finderCountryCount(), ATLAS.length) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'en') {
    return buildMetadata({ locale, path: EN_PATH, title: EN_META.title, description: EN_META.description, image: faImageUrl('which-path') });
  }
  if (locale !== 'fa') return {};
  const m = faMeta();
  return buildMetadata({ locale, path: meta.path, title: m.title, description: m.description, image: faImageUrl('which-path') });
}

export default async function WhichPathFa({ params }: Props) {
  const { locale } = await params;
  if (locale !== 'fa' && locale !== 'en') notFound();
  setRequestLocale(locale);
  // English: the website v2 frame when 'whichPath' is in EN_V2_TEMPLATES (same words, metadata and JSON-LD), else the live body.
  if (locale === 'en') return siteV2TemplateFor('en', 'whichPath') ? <SrWhichPathEn /> : <WhichPathEn />;

  // The three JSON-LD blocks; with v2 on only the WebApplication's name and description follow faMeta().
  const m = faMeta();
  const jsonLd = (
      <JsonLd
        data={[
          faServiceJsonLd(),
          {
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            '@id': `${SITE_URL}/fa${meta.path}`,
            name: m.title,
            description: m.description,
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
  // Website v2 (template 07): the route finder, same path, JSON-LD types, h1 keyword and widgets.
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
