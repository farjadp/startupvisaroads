// ============================================================================
// Page: /fa/tools/settlement-funds — «چقدر پول لازم است؟» (spec design/
// silk-road/specs/tools.md §5). Website v2 only and Persian only: with the
// switch off middleware sends /fa/tools/* to /en/tools/* as before, and this
// page answers 404 if reached anyway (there is no English twin).
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import JsonLd from '@/components/JsonLd';
import { SITE_URL, buildMetadata } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/fa/content';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { FUNDS_TOOL_PATH, TOOLS_HUB_PATH } from '@/lib/fa/tool-paths';
import { fundsRoutes } from '@/lib/fa/tools-data';
import { faDate } from '@/lib/fa/format';
import { FX } from '@/lib/fx';
import { checkerCopy, fundsCopy as C, toolsCommon as T } from '@/content/fa/tools';
import SrToolPage from '@/components/silk-road/tools/SrToolPage';
import SrSettlementFunds from '@/components/silk-road/tools/SrSettlementFunds';

type Props = { params: Promise<{ locale: string }> };

const on = (locale: string) => locale === 'fa' && siteV2For('fa');

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!on(locale)) return {};
  return buildMetadata({ locale, path: FUNDS_TOOL_PATH, title: C.meta.title, description: C.meta.description(fundsRoutes().length) });
}

export default async function SettlementFundsPage({ params }: Props) {
  const { locale } = await params;
  if (!on(locale)) notFound();
  setRequestLocale(locale);
  const routes = fundsRoutes();
  const url = `${SITE_URL}/fa${FUNDS_TOOL_PATH}`;
  // Every official page the figures are read from, once each, in the data's order.
  const sources = Array.from(new Set(routes.flatMap((r) => r.lines.map((l) => l.source)))).map((u) => ({ url: u }));

  return (
    <SrToolPage
      jsonLd={
        <JsonLd
          data={[
            {
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              '@id': url,
              name: C.meta.title,
              description: C.meta.description(routes.length),
              url,
              inLanguage: 'fa-IR',
              applicationCategory: 'FinanceApplication',
              browserRequirements: 'JavaScript',
              isAccessibleForFree: true,
              provider: { '@type': 'ProfessionalService', '@id': `${SITE_URL}/fa#service` },
            },
            faqJsonLd(C.faq),
            breadcrumbJsonLd(SITE_URL, [
              { name: T.home, path: '' },
              { name: T.hub, path: TOOLS_HUB_PATH },
              { name: C.h1, path: FUNDS_TOOL_PATH },
            ]),
          ]}
        />
      }
      crumb={C.h1}
      eyebrow={`${T.minutes(1)} · ${T.free}`}
      title={C.h1}
      sub={C.sub}
      how={C.how}
      faq={C.faq}
      faqHeading={C.faqHeading}
      sources={sources}
      sourcesHeading={checkerCopy.sourcesHeading}
    >
      <SrSettlementFunds routes={routes} fxDate={faDate(FX.date)} initialRoute="ca-express-entry" />
    </SrToolPage>
  );
}
