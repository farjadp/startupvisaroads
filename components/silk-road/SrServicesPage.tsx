// ============================================================================
// Component: components/silk-road/SrServicesPage.tsx
// /fa/services, template 05 (spec 05 §3.1): the cinema masthead, the
// three-stop itinerary with its document sheet, the navy responsibility
// split, the FAQ split and the next band. SrCtaBand and SrFooter follow
// from the public layout. Every sentence is live copy (content/fa/services).
// JSON-LD: WebPage (about = Service), FAQPage, BreadcrumbList; the
// ProfessionalService node stays on /fa and is referenced by @id.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import Faq from '@/components/fa/motion/Faq';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd, faqJsonLd, faWebPageJsonLd } from '@/lib/fa/content';
import { withLeadSource } from '@/lib/lead-source';
import { isFaListed } from '@/lib/fa/paths';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { page, itinerary, split } from '@/content/fa/services';
import { home } from '@/content/fa/home';
import { liveHome, teamActions } from '@/content/fa/silk-road';
import { destinationsLabels, servicesLabels as L } from '@/content/fa/silk-road-labels';
import { NAV } from '@/lib/nav';
import SrMasthead from './SrMasthead';
import SrItinerary from './SrItinerary';
import SrSplitBand from './SrSplitBand';
import SrTrackedLink from './SrTrackedLink';
import SrLatin from './guide/SrLatin';

export const SERVICES_TRAIL = [{ name: L.crumb, path: '/services' }];

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';
const PILL = `inline-flex min-h-11 w-full items-center justify-center rounded-full border-[1.5px] border-sr-mulberry px-5 py-2 text-sm font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-blush sm:w-auto ${focusNavy}`;
const GOLD_PILL = `inline-flex min-h-11 w-full items-center justify-center rounded-full bg-sr-saffron px-5 py-2 text-sm font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft sm:w-auto ${focusNavy}`;

/** «قیمت‌ها» as the header writes it. */
function pricingLabel(): string {
  const item = NAV.fa.top.find((t) => t.kind === 'link' && t.href === '/pricing');
  return item && item.kind === 'link' ? item.label : '';
}

export default function SrServicesPage() {
  const trail = SERVICES_TRAIL;
  const pills = [
    ...(isFaListed('/destinations', isSiteV2()) ? [{ label: destinationsLabels.navAll, href: '/destinations' }] : []),
    teamActions.all,
    home.service.cta,
    { label: pricingLabel(), href: '/pricing' },
  ].filter((p) => p.label);

  return (
    <div className="bg-white font-sr text-sr-mulberry-ink">
      <JsonLd data={[faWebPageJsonLd(page), faqJsonLd(page.faqs), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />

      <SrMasthead
        variant="cinema"
        crumbs={[{ label: 'خانه', href: '/' }, { label: L.crumb }]}
        titleId="fa-services-heading"
        title={
          <>
            {L.h1.before}
            <span className="text-sr-saffron">{L.h1.brand}</span>
            {L.h1.after}
          </>
        }
        sub={page.hero.sub}
        image={{ key: page.image!, alt: page.imageAlt ?? '' }}
        actions={{
          primary: { label: home.hero.primary.label, href: withLeadSource(home.hero.primary.href, 'services', 'hero') },
          secondary: { label: L.seeStages, href: '#stages' },
        }}
        meta={<p className="text-[13px] font-bold leading-[1.7] text-sr-saffron-soft">{home.hero.positioning}</p>}
      />

      <SrItinerary
        id="stages"
        kind="services"
        eyebrow={itinerary.eyebrow}
        heading={itinerary.heading}
        headingId="stages-heading"
        intro={itinerary.intro}
        stops={itinerary.stops}
        sheet={{ title: L.sheetTitle, titleAs: 'h3', titleId: 'stages-sheet', items: itinerary.sheetItems }}
        footnote={itinerary.footnote}
      />

      <SrSplitBand
        eyebrow={split.eyebrow}
        heading={split.heading}
        headingId="split-heading"
        columns={[
          {
            title: split.team.title,
            body: [split.team.lead],
            items: split.team.items.map((it) => (
              <React.Fragment key={it.title}>
                <strong className="font-black text-white">{it.title}</strong> <SrLatin text={it.body} />
              </React.Fragment>
            )),
          },
          { title: split.licensed.title, body: [split.licensed.lead], items: split.licensed.items },
        ]}
      />

      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 bg-sr-blush px-5 py-[52px] md:px-8 lg:px-[5.5%]">
        <div className="mx-auto grid max-w-sr-programme grid-cols-1 gap-10 lg:grid-cols-[.85fr_1.15fr]">
          <div>
            <h2 id="faq-heading" className="text-[clamp(26px,3vw,36px)] font-black leading-[1.25] text-sr-mulberry">
              {liveHome.faqHeading}
            </h2>
          </div>
          <div className="rounded-sr-panel bg-white px-6 py-2">
            <Faq variant="silk" items={page.faqs} idPrefix="faq0" headingLevel="h3" defaultOpen={0} />
          </div>
        </div>
      </section>

      <nav aria-label={L.nextNav} className="border-t border-sr-line-light bg-white px-5 py-9 md:px-8 lg:px-[5.5%]">
        <div className="mx-auto flex max-w-sr-programme flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-[15px] font-extrabold text-sr-mulberry">{L.nextLead}</p>
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0 sm:flex-row sm:flex-wrap">
            {pills.map((p) => (
              <li key={p.href}>
                <SrTrackedLink href={p.href} area="page" className={PILL}>
                  {p.label}
                </SrTrackedLink>
              </li>
            ))}
            <li>
              <SrTrackedLink href={withLeadSource(home.hero.primary.href, 'services', 'next')} area="cta" label={home.hero.primary.label} className={GOLD_PILL}>
                {home.hero.primary.label}
              </SrTrackedLink>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );
}
