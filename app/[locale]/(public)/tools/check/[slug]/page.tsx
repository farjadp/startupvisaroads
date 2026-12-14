// ============================================================================
// Page: /fa/tools/check/[slug] — one route checker per routes-v2 route with
// a Persian guide (spec design/silk-road/specs/tools.md §3). Website v2 only:
// with the switch off, middleware sends /fa/tools/* to /en/tools/* as before,
// and this page answers 404 if it is reached anyway. English has no checker.
// The intro, criteria list with sources, FAQ and guide link are server HTML;
// the answers and result live only in the browser.
// ============================================================================
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import JsonLd from '@/components/JsonLd';
import { SITE_URL, buildMetadata } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/fa/content';
import { CHECKER_SEO } from '@/content/fa/checker-seo';
import { siteV2For } from '@/lib/silk-road/site-v2';
import { TOOL_CHECK_SLUGS, TOOLS_HUB_PATH, checkPath, isToolCheckSlug } from '@/lib/fa/tool-paths';
import { checkRouteFor } from '@/lib/fa/tools-data';
import { guidePage } from '@/lib/fa/tool-guides';
import { checkerCopy as C, toolsCommon as T } from '@/content/fa/tools';
import SrToolPage from '@/components/silk-road/tools/SrToolPage';
import SrRouteChecker from '@/components/silk-road/tools/SrRouteChecker';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import SrTrackedLink from '@/components/silk-road/SrTrackedLink';

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return TOOL_CHECK_SLUGS.map((slug) => ({ locale: 'fa', slug }));
}

/** Route-specific search copy (content/fa/checker-seo.ts); the template is the fallback for a checker added later. */
function metaFor(r: NonNullable<ReturnType<typeof checkRouteFor>>) {
  const seo = CHECKER_SEO[r.slug];
  const checkable = r.criteria.filter((c) => c.scoreable).length;
  return {
    title: seo?.title ?? C.meta.title(r.name),
    description: seo?.description ?? C.meta.description(r.name, r.agency, checkable),
    sub: seo?.intro ?? C.sub(r.agency),
    how: seo ? [seo.what, seo.judged, C.how.legal] : C.how.body(r.name, r.agency),
  };
}

function load(locale: string, slug: string) {
  if (locale !== 'fa' || !siteV2For('fa') || !isToolCheckSlug(slug)) return null;
  return checkRouteFor(slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const r = load(locale, slug);
  if (!r) return {};
  const m = metaFor(r);
  return buildMetadata({ locale, path: checkPath(r.slug as never), title: m.title, description: m.description });
}

export default async function RouteCheckPage({ params }: Props) {
  const { locale, slug } = await params;
  const r = load(locale, slug);
  if (!r) notFound();
  setRequestLocale(locale);

  const path = checkPath(r.slug as never);
  const url = `${SITE_URL}/fa${path}`;
  const guide = guidePage(r.guide);
  const ownFaq = C.faq(r.name, r.agency);
  const guideFaq = (guide?.faqs ?? []).slice(0, 3);
  const checkable = r.criteria.filter((c) => c.scoreable);
  const judged = r.criteria.filter((c) => !c.scoreable);
  const m = metaFor(r);

  const jsonLd = (
    <JsonLd
      data={[
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          '@id': url,
          name: m.title,
          description: m.description,
          url,
          inLanguage: 'fa-IR',
          applicationCategory: 'UtilitiesApplication',
          browserRequirements: 'JavaScript',
          isAccessibleForFree: true,
          provider: { '@type': 'ProfessionalService', '@id': `${SITE_URL}/fa#service` },
        },
        // Only the tool's own questions: the guide's FAQ is marked up on the guide.
        faqJsonLd(ownFaq),
        breadcrumbJsonLd(SITE_URL, [
          { name: T.home, path: '' },
          { name: T.hub, path: TOOLS_HUB_PATH },
          { name: r.name, path },
        ]),
      ]}
    />
  );

  const criterion = (c: (typeof r.criteria)[number]) => (
    <li key={c.key} className="text-[14.5px] leading-[1.85]">
      <SrLatin text={c.label} />
      {c.perGuideline && <span className="text-sr-ink-muted"> ({C.perGuideline})</span>}{' '}
      <a href={c.source} target="_blank" rel="noopener noreferrer" className="text-[12.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry">
        {T.source}
      </a>
    </li>
  );

  const extra = (
    <>
      <h2 className="mt-10 text-[clamp(20px,2.2vw,26px)] font-black leading-[1.4] text-sr-mulberry">{C.criteriaHeading}</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-[15.5px] font-black text-sr-mulberry">{C.criteriaCheckable}</h3>
          <ul className="mt-2 grid list-disc gap-1.5 ps-5 marker:text-sr-saffron">{checkable.map(criterion)}</ul>
        </div>
        {judged.length > 0 && (
          <div>
            <h3 className="text-[15.5px] font-black text-sr-mulberry">
              {C.criteriaJudged} (<SrLatin text={r.agency} />)
            </h3>
            <ul className="mt-2 grid list-disc gap-1.5 ps-5 marker:text-sr-ink-muted">{judged.map(criterion)}</ul>
          </div>
        )}
      </div>
      {guide && (
        <div className="mt-10 rounded-sr-panel bg-sr-blush-tint px-5 py-5 sm:px-6">
          {guideFaq.length > 0 && (
            <>
              <h2 className="text-[18px] font-black text-sr-mulberry">
                <SrLatin text={C.guideFaqHeading(r.name)} />
              </h2>
              <dl className="mt-3 grid gap-3">
                {guideFaq.map((f) => (
                  <div key={f.q}>
                    <dt className="text-[14.5px] font-extrabold leading-[1.8] text-sr-mulberry">
                      <SrLatin text={f.q} />
                    </dt>
                    <dd className="m-0 mt-1 text-[14px] leading-[1.9] text-sr-mulberry-ink">
                      <SrLatin text={f.a} />
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <SrTrackedLink href={guide.path} area="page" className="mt-4 inline-flex min-h-11 items-center rounded-sm text-[14.5px] font-black text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry">
            <SrLatin text={C.guideLink(r.name)} />
          </SrTrackedLink>
        </div>
      )}
    </>
  );

  return (
    <SrToolPage
      jsonLd={jsonLd}
      crumb={r.name}
      eyebrow={`${T.minutes(2)} · ${T.free}`}
      title={C.h1(r.name)}
      sub={m.sub}
      reserveTitle
      how={{ heading: C.how.heading, body: m.how }}
      extra={extra}
      faq={ownFaq}
      faqHeading={C.faqHeading}
      sources={r.sources}
      sourcesHeading={C.sourcesHeading}
    >
      <SrRouteChecker route={r} pageUrl={url} />
    </SrToolPage>
  );
}
