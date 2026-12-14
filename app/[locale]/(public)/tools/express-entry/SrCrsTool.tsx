// ============================================================================
// /fa/tools/express-entry with website v2 on: the Persian CRS calculator
// (spec design/silk-road/specs/tools.md §4). Server part: the page frame,
// JSON-LD, the site's own Express Entry labels, and the latest rounds read
// from IRCC's rounds JSON (cached 6 h; on any failure the table is left out,
// never filled from elsewhere). The English page is unchanged.
// ============================================================================
import React from 'react';
import { getMessages } from 'next-intl/server';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/fa/content';
import { faDate } from '@/lib/fa/format';
import { CRS_TOOL_PATH, TOOLS_HUB_PATH } from '@/lib/fa/tool-paths';
import { IRCC_ROUNDS_PAGE, IRCC_ROUNDS_URL, parseIrccRounds } from '@/lib/app-api/draws';
import crsPoints from '@/config/crs-points.json';
import languageConversion from '@/config/language-conversion.json';
import { crsCopy as C, toolsCommon as T } from '@/content/fa/tools';
import SrToolPage from '@/components/silk-road/tools/SrToolPage';
import SrCrsCalculator, { type DrawRow } from '@/components/silk-road/tools/SrCrsCalculator';

export const crsToolMeta = { title: C.meta.title, description: C.meta.description };

const DRAWS_SHOWN = 5;

async function latestRounds(): Promise<{ rows: DrawRow[]; read: string }> {
  try {
    const res = await fetch(IRCC_ROUNDS_URL, { headers: { Accept: 'application/json' }, next: { revalidate: 21600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { rows: [], read: '' };
    const rounds = parseIrccRounds(await res.json(), DRAWS_SHOWN);
    return { rows: rounds.map((r) => ({ date: faDate(r.date), roundType: r.roundType, crsCutoff: r.crsCutoff, invitations: r.invitations })), read: faDate(new Date()) };
  } catch {
    return { rows: [], read: '' };
  }
}

export default async function SrCrsTool() {
  const messages = (await getMessages({ locale: 'fa' })) as Record<string, Record<string, string>>;
  const m = messages.ExpressEntry ?? {};
  const draws = await latestRounds();
  const url = `${SITE_URL}/fa${CRS_TOOL_PATH}`;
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
              description: C.meta.description,
              url,
              inLanguage: 'fa-IR',
              applicationCategory: 'UtilitiesApplication',
              browserRequirements: 'JavaScript',
              isAccessibleForFree: true,
              provider: { '@type': 'ProfessionalService', '@id': `${SITE_URL}/fa#service` },
            },
            faqJsonLd(C.faq),
            breadcrumbJsonLd(SITE_URL, [
              { name: T.home, path: '' },
              { name: T.hub, path: TOOLS_HUB_PATH },
              { name: C.h1, path: CRS_TOOL_PATH },
            ]),
          ]}
        />
      }
      crumb={C.h1}
      eyebrow={`${T.minutes(3)} · ${T.free}`}
      title={C.h1}
      sub={C.sub}
      how={C.how}
      faq={C.faq}
      faqHeading={C.faqHeading}
      sources={[{ url: crsPoints.source, label: C.sourceLabel }, { url: languageConversion.source }, ...(draws.rows.length ? [{ url: IRCC_ROUNDS_PAGE }] : [])]}
      sourcesHeading="منبع‌های رسمی"
    >
      <SrCrsCalculator m={m} draws={draws.rows} drawsSource={IRCC_ROUNDS_PAGE} drawsRead={draws.read} sourceUrl={crsPoints.source} clbUrl={languageConversion.source} />
    </SrToolPage>
  );
}
