// ============================================================================
// Component: components/silk-road/resources/SrResourcesPage.tsx
// /fa/resources, template 17 (spec 17): the ice hero with the boundary card,
// the count, the card grid and the rail (where the files come from, the
// route box), then the bottom strip. The shell's CTA band and footer follow
// from the public layout.
//
// Filters are threshold-gated (spec 17 §5.3): a control renders only when it
// can do work, and none can with four resources, so the grid is the page.
// Server component; the cards are plain HTML (crawlers see every link).
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '@/components/silk-road/SrIceHero';
import SrBoundaryCard from '@/components/silk-road/SrBoundaryCard';
import SrTrackedLink from '@/components/silk-road/SrTrackedLink';
import { goldPill, outlinePill, textLink } from '@/components/silk-road/buttons';
import { focusGold } from '@/components/silk-road/journal/ui';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { fileCount, type Resource } from '@/lib/silk-road/resources';
import { resourcesLibraryJsonLd } from '@/lib/silk-road/resources-json-ld';
import { resourcesLabels as L } from '@/content/fa/resources';
import SrResourceCard from './SrResourceCard';

/** Spec 17 §5.3: destination pills and the format select switch on at nine resources. */
export const FILTER_THRESHOLD = 9;

export function SrBottomStrip({ title, links }: { title: string; links: { label: string; href: string; primary?: boolean }[] }) {
  return (
    <section aria-labelledby="sr-resources-bottom" className="bg-white px-5 pb-10 md:px-[5.5%]">
      <div className="mx-auto flex max-w-sr-page flex-col gap-4 rounded-sr-panel bg-sr-blush px-6 py-6 md:flex-row md:items-center md:justify-between">
        <h2 id="sr-resources-bottom" className="text-lg font-black text-sr-mulberry">
          {title}
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {links.map((l) => (
            <SrTrackedLink key={l.href} href={l.href} area="page" className={l.primary ? goldPill : outlinePill}>
              {l.label}
            </SrTrackedLink>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function SrResourcesPage({ list }: { list: Resource[] }) {
  const count = L.count(fa(String(list.length)), fa(String(fileCount(list))));
  // One provenance link per guide, in registry order.
  const guides = list.filter((r, i) => list.findIndex((o) => o.guidePath === r.guidePath) === i);
  return (
    <div className="bg-white font-sr text-sr-mulberry-ink">
      <JsonLd data={resourcesLibraryJsonLd(list)} />
      <SrIceHero
        crumbs={[{ label: L.crumbHome, href: '/' }, { label: L.crumb }]}
        title={L.h1}
        titleId="fa-resources-heading"
        lead={<p className="max-w-[580px] [text-wrap:balance]">{L.lead}</p>}
        actions={
          <>
            <SrTrackedLink href="/which-path" area="page" className={goldPill}>
              {L.primary}
            </SrTrackedLink>
            <SrTrackedLink href="/blog" area="page" className={outlinePill}>
              {L.secondary}
            </SrTrackedLink>
          </>
        }
        aside={<SrBoundaryCard id="fa-resources-boundary" kicker={L.boundaryKicker} title={L.boundaryTitle} headingLevel="p" />}
      />

      <div className="px-5 pb-12 pt-7 md:px-[5.5%]">
        <div className="mx-auto max-w-sr-page">
          <p className="mb-5 text-[13px] font-extrabold text-sr-gold-ink">{count}</p>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)]">
            <section aria-labelledby="fa-resources-grid">
              <h2 id="fa-resources-grid" className="sr-only">
                {L.gridHeading}
              </h2>
              <ul role="list" className="grid gap-[18px] sm:grid-cols-2 xl:grid-cols-3">
                {list.map((r, i) => (
                  <Reveal as="li" key={r.slug} delay={i * 0.08}>
                    <SrResourceCard resource={r} />
                  </Reveal>
                ))}
              </ul>
            </section>

            <aside className="grid content-start gap-5 sm:grid-cols-2 lg:sticky lg:top-[104px] lg:grid-cols-1">
              <section aria-labelledby="fa-resources-provenance" className="rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-[22px]">
                <h2 id="fa-resources-provenance" className="text-[15.5px] font-black text-sr-mulberry">
                  {L.provenanceTitle}
                </h2>
                <p className="mt-2 text-[13.5px] leading-[1.85]">{L.provenanceBody}</p>
                <ul className="mt-2 flex flex-col">
                  {guides.map((r) => (
                    <li key={r.guidePath}>
                      <Link href={`${r.guidePath}#sources`} className={`${textLink} text-[13px]`}>
                        {L.provenanceLink(r.destination)}
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="fa-resources-route" className="rounded-sr-ticket bg-sr-mulberry px-6 py-[22px] text-white shadow-sr-sheet">
                <h2 id="fa-resources-route" className="text-[16.5px] font-extrabold leading-[1.65]">
                  {L.routeTitle}
                </h2>
                <p className="mt-2 text-[13.5px] leading-[1.85] text-sr-blush">{L.routeBody}</p>
                <SrTrackedLink
                  href="/which-path"
                  area="page"
                  className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-5 text-[13.5px] font-black text-sr-mulberry-deep transition-colors hover:bg-sr-saffron-soft active:translate-y-px ${focusGold}`}
                >
                  {L.primary}
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </SrTrackedLink>
              </section>
            </aside>
          </div>
        </div>
      </div>

      <SrBottomStrip
        title={L.bottomTitle}
        links={[
          { label: L.contact, href: '/contact' },
          { label: L.secondary, href: '/blog' },
          { label: L.faq, href: '/faq' },
        ]}
      />
    </div>
  );
}
