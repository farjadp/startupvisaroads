// ============================================================================
// Component: components/silk-road/resources/SrResourcePage.tsx
// /fa/resources/<slug>, template 18 (spec 18): the guide's status notice when
// it has one, the ice hero (download, every version, the boundary line, the
// drawn cover), what is inside the file, who it is for and its facts, how to
// use it, other resources and the bottom strip.
// Only resources with `detail` get this page (written from the file itself).
// Server component; the version rows and the disclosure list are islands.
// ============================================================================
import React from 'react';
import { ArrowDown, ArrowLeft, ExternalLink } from 'lucide-react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import Flag from '@/components/fa/Flag';
import SrIceHero from '@/components/silk-road/SrIceHero';
import SrTrackedLink from '@/components/silk-road/SrTrackedLink';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import SrStatusNotice from '@/components/silk-road/guide/SrStatusNotice';
import { goldPill, outlinePill, textLink } from '@/components/silk-road/buttons';
import { focusNavy } from '@/components/silk-road/journal/ui';
import { faDate, toPersianDigits as fa } from '@/lib/fa/format';
import { RESOURCES_PATH } from '@/lib/fa/resource-paths';
import { relatedResources, type Resource } from '@/lib/silk-road/resources';
import { resourcePageJsonLd } from '@/lib/silk-road/resources-json-ld';
import { resourceLabels as R, resourcesLabels as L } from '@/content/fa/resources';
import SrResourceCover from './SrResourceCover';
import SrResourceCard from './SrResourceCard';
import SrResourceSections from './SrResourceSections';
import SrResourceVersions from './SrResourceVersions';
import { SrBottomStrip } from './SrResourcesPage';

const LANG: Record<'fa' | 'en', string> = { fa: 'فارسی', en: 'انگلیسی' };

function Pill({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold ${
        dark ? 'bg-sr-navy text-sr-saffron-soft' : 'border border-sr-line-light bg-white text-sr-mulberry'
      }`}
    >
      {children}
    </span>
  );
}

export default function SrResourcePage({ resource: r }: { resource: Resource }) {
  const d = r.detail!;
  const p = r.primary;
  const formats = Array.from(new Set(r.files.map((f) => f.format)));
  const caption = [p.format, p.size, LANG[p.lang]].filter(Boolean).join(' · ');
  const pdf = r.files.find((f) => f.kind === 'pdf');
  const related = relatedResources(r, 2);
  const reviewed = r.reviewed ? faDate(r.reviewed) : undefined;
  const facts: [string, string][] = [
    [R.factFormat, formats.join('، ')],
    [R.factLanguage, Array.from(new Set(r.files.map((f) => LANG[f.lang]))).join('، ')],
    ...(p.size ? ([[R.factSize, p.size]] as [string, string][]) : []),
    ...(reviewed ? ([[R.factReviewed, reviewed]] as [string, string][]) : []),
  ];

  return (
    <div className="bg-white font-sr text-sr-mulberry-ink">
      <JsonLd data={resourcePageJsonLd(r)} />
      {r.guideStatus && <SrStatusNotice status={r.guideStatus} />}
      <SrIceHero
        crumbs={[{ label: L.crumbHome, href: '/' }, { label: L.crumb, href: RESOURCES_PATH }, { label: r.title }]}
        badge={
          <div className="flex flex-wrap gap-2">
            <Pill>
              <Flag code={r.flag} className="h-3 w-[18px] rounded-[2px]" />
              {r.destination} · {L.kinds[r.kind]}
            </Pill>
            {formats.map((f) => (
              <Pill key={f} dark>
                <span dir="ltr" className="font-sr-num">
                  {f}
                </span>
              </Pill>
            ))}
          </div>
        }
        title={<SrLatin text={r.title} />}
        titleId="fa-resource-heading"
        lead={
          <p>
            <SrLatin text={r.description} />
          </p>
        }
        actions={
          <>
            <a href={p.href} download className={`${goldPill} [&:hover_svg]:motion-safe:translate-y-[3px]`}>
              <ArrowDown className="h-4 w-4 transition-transform duration-150" aria-hidden="true" />
              <SrLatin text={L.download(p.format, p.size)} />
            </a>
            <SrTrackedLink href={RESOURCES_PATH} area="page" className={outlinePill}>
              {R.back}
            </SrTrackedLink>
            {/* Spec 18 §5.2: every version sits under the main download, on every width. */}
            {r.files.length > 1 && (
              <div className="w-full">
                <SrResourceVersions headingId="fa-resource-versions" rows={r.files.map((f) => ({ title: f.title, href: f.href, meta: f.meta }))} />
              </div>
            )}
          </>
        }
        meta={<p className="font-bold">{R.boundary}</p>}
        aside={
          <figure className="rounded-sr-ticket bg-sr-mulberry p-6 shadow-sr-sheet">
            <SrResourceCover kind={r.kind} size="hero" />
            <figcaption dir="rtl" className="mt-4 text-center text-xs font-bold text-sr-saffron-soft">
              <SrLatin text={caption} />
            </figcaption>
          </figure>
        }
      />

      <div className="px-5 py-9 md:px-[5.5%]">
        <div className="mx-auto grid max-w-sr-page gap-7 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.68fr)] lg:items-start">
          <section aria-labelledby="fa-resource-reader" className="rounded-sr-ticket border border-sr-line-light bg-white px-5 py-6 shadow-sr-card md:px-7 md:py-[26px]">
            <h2 id="fa-resource-reader" className="mb-5 border-b-2 border-sr-navy pb-3 text-[21px] font-black text-sr-mulberry">
              {R.readerTitle}
            </h2>
            <SrResourceSections sections={d.sections} />
            {pdf && (
              <a
                href={pdf.href}
                target="_blank"
                rel="noopener"
                className={`mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-sr-mulberry px-5 text-[13.5px] font-extrabold text-sr-mulberry transition-colors hover:bg-sr-blush-tint ${focusNavy}`}
              >
                <SrLatin text={R.openFull(pdf.format)} />
                <span className="sr-only">{R.newTab}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </section>

          <aside aria-labelledby="fa-resource-side" className="rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-[22px] lg:sticky lg:top-[104px]">
            <h2 id="fa-resource-side" className="text-lg font-black text-sr-mulberry">
              {R.sideTitle}
            </h2>
            {d.audience && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {d.audience.map((a) => (
                  <li key={a} className="rounded-full border border-sr-line-light bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-mulberry">
                    {a}
                  </li>
                ))}
              </ul>
            )}
            <dl className="mt-4 flex flex-col gap-3">
              {d.prerequisite && (
                <div>
                  <dt className="text-xs font-extrabold text-sr-gold-ink">{R.prerequisite}</dt>
                  <dd className="mt-0.5 text-[13.5px] font-bold leading-[1.8]">{d.prerequisite}</dd>
                </div>
              )}
              {d.when && (
                <div>
                  <dt className="text-xs font-extrabold text-sr-gold-ink">{R.when}</dt>
                  <dd className="mt-0.5 text-[13.5px] font-bold leading-[1.8]">
                    <SrLatin text={d.when} />
                  </dd>
                </div>
              )}
            </dl>
            <h3 className="mt-5 border-t border-sr-line-light pt-4 text-sm font-black text-sr-mulberry">{R.facts}</h3>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
              {facts.map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt className="font-extrabold text-sr-gold-ink">{k}</dt>
                  <dd className="font-bold">
                    <SrLatin text={v} />
                  </dd>
                </React.Fragment>
              ))}
            </dl>
            <ul className="mt-4 flex flex-col">
              <li>
                <Link href={r.guidePath} className={`${textLink} text-[13px]`}>
                  {R.guideLink(r.destination)}
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link href={`${r.guidePath}#sources`} className={`${textLink} text-[13px]`}>
                  {R.sourcesLink}
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
              <li>
                <SrTrackedLink href="/which-path" area="page" className={`${textLink} text-[13px]`}>
                  {R.routeLink}
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </SrTrackedLink>
              </li>
            </ul>
          </aside>
        </div>
      </div>

      {d.howTo && (
        <section aria-labelledby="fa-resource-howto" className="border-y border-sr-line-light bg-sr-blush-tint px-5 py-9 md:px-[5.5%]">
          <div className="mx-auto max-w-sr-page">
            <h2 id="fa-resource-howto" className="text-[21px] font-black text-sr-mulberry">
              {R.howToTitle}
            </h2>
            <ol className="mt-5 grid gap-4 md:grid-cols-3">
              {d.howTo.map((step, i) => (
                <Reveal as="li" key={step} delay={i * 0.08} className="rounded-sr-strip bg-white px-4 py-[18px] shadow-sr-card">
                  <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-sr-navy text-sm font-black text-sr-saffron">
                    {fa(String(i + 1))}
                  </span>
                  <p className="mt-3 text-sm font-bold leading-[1.85]">
                    <span className="sr-only">{fa(String(i + 1))}. </span>
                    <SrLatin text={step} />
                  </p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section aria-labelledby="fa-resource-related" className="px-5 py-10 md:px-[5.5%]">
        <div className="mx-auto max-w-sr-page">
          <h2 id="fa-resource-related" className="text-[21px] font-black text-sr-mulberry">
            {R.relatedTitle}
          </h2>
          <ul role="list" className="mt-5 grid gap-[18px] sm:grid-cols-2 lg:grid-cols-3">
            {related.map((o, i) => (
              <Reveal as="li" key={o.slug} delay={i * 0.08}>
                <SrResourceCard resource={o} />
              </Reveal>
            ))}
            <Reveal as="li" delay={related.length * 0.08}>
              <Link
                href={r.guidePath}
                className={`group flex h-full flex-col justify-between gap-4 rounded-sr-panel border border-sr-line-light bg-sr-mulberry p-[22px] text-white transition-shadow hover:shadow-sr-card-hover ${focusNavy}`}
              >
                <span className="text-[11.5px] font-extrabold text-sr-saffron-soft">{R.relatedGuide}</span>
                <span className="text-lg font-black leading-[1.5]">
                  <SrLatin text={r.guideTitle} />
                </span>
                <span className="inline-flex items-center gap-2 text-[13px] font-extrabold text-sr-saffron-soft">
                  {R.guideLink(r.destination)}
                  <ArrowLeft className="h-4 w-4 transition-transform motion-safe:group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          </ul>
        </div>
      </section>

      <SrBottomStrip
        title={R.bottomTitle}
        links={[
          { label: R.book, href: '/book-meeting', primary: true },
          { label: L.contact, href: '/contact' },
          { label: L.faq, href: '/faq' },
        ]}
      />
    </div>
  );
}
