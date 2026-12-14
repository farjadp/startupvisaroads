// ============================================================================
// Component: components/silk-road/SrServicesPage.tsx
// /fa/services, template 05 (spec 05 §3.1): the cinema masthead, the
// three-stop itinerary with its document sheet, a link to the mentorship
// FAQ and the next band (noindex until original copy: SEO gate 14 Dec 2026). SrCtaBand and SrFooter follow
// from the public layout. Every sentence is live copy (content/fa/services).
// JSON-LD: WebPage (about = Service), BreadcrumbList (no FAQPage: the answers live on /fa/mentorship); the
// ProfessionalService node stays on /fa and is referenced by @id.
// ============================================================================
import React from 'react';
import JsonLd from '@/components/JsonLd';
import { SITE_URL } from '@/lib/seo';
import { breadcrumbJsonLd, faWebPageJsonLd } from '@/lib/fa/content';
import { withLeadSource } from '@/lib/lead-source';
import { isFaListed } from '@/lib/fa/paths';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { page, itinerary } from '@/content/fa/services';
import { home } from '@/content/fa/home';
import { teamActions } from '@/content/fa/silk-road';
import { destinationsLabels, servicesLabels as L } from '@/content/fa/silk-road-labels';
import { NAV } from '@/lib/nav';
import SrMasthead from './SrMasthead';
import SrItinerary from './SrItinerary';
import SrTrackedLink from './SrTrackedLink';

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
      <JsonLd data={[faWebPageJsonLd(page), breadcrumbJsonLd(SITE_URL, [{ name: 'خانه', path: '' }, ...trail])]} />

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
        image={{ key: page.image!, alt: page.imageAlt ?? '' }}
        actions={{
          primary: { label: home.hero.primary.label, href: withLeadSource(home.hero.primary.href, 'services', 'hero') },
          secondary: { label: L.seeStages, href: '#stages' },
        }}
      />

      <SrItinerary
        id="stages"
        kind="services"
        eyebrow={itinerary.eyebrow}
        heading={itinerary.heading}
        headingId="stages-heading"
        stops={itinerary.stops}
        sheet={{ title: L.sheetTitle, titleAs: 'h3', titleId: 'stages-sheet', items: itinerary.sheetItems }}
      />

      {/* SEO gate 14 Dec 2026: the FAQ and the responsibility split repeated /fa and
          /fa/mentorship word for word. Until original copy is approved the page is
          noindex and points to the mentorship FAQ instead of copying it. */}
      <nav aria-label={L.faqLink} className="border-t border-sr-line-light bg-sr-blush px-5 py-8 md:px-8 lg:px-[5.5%]">
        <div className="mx-auto flex max-w-sr-programme flex-wrap items-center gap-x-4 gap-y-2">
          <SrTrackedLink href="/mentorship#faq" area="page" className={PILL}>
            {L.faqLink}
          </SrTrackedLink>
        </div>
      </nav>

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
