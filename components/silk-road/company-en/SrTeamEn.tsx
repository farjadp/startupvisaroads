// ============================================================================
// Component: components/silk-road/company-en/SrTeamEn.tsx
// /en/team in website v2 (template 19, English): the pale hero with the live
// eyebrow, h1 and both lead lines; the seven members from content/team.ts
// (names stay h2, as on the live page) with their direct lines; the live
// closing. Every visible word is the live English page's (app/[locale]/
// (public)/team/page.tsx); only the breadcrumb is new chrome.
// ============================================================================
import React from 'react';
import SrIceHero from '../SrIceHero';
import SrTeamRoster from '../SrTeamRoster';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrClosingEn } from './SrEnBands';

export default function SrTeamEn() {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.team }]}
        navLabel={w.breadcrumb}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">The Team</p>}
        title={
          <>
            THE <br />
            <span className="text-sr-gold-ink">PEOPLE.</span>
          </>
        }
        titleId="team-title"
        lead={
          <div className="space-y-3">
            <p className="text-lg font-extrabold leading-[1.5] text-sr-mulberry md:text-xl">
              We are <span className="rounded-sm bg-sr-saffron/40 px-1">founders</span>, not form-fillers.
            </p>
            <p>
              Every member of our team has built, scaled, or evaluated real startups. We are not lawyers or licensed immigration consultants — we
              are the people who sit on the business side of the table, preparing founders for the scrutiny of designated organizations and
              investment committees.
            </p>
          </div>
        }
        wrap="wide"
      />

      <div className="bg-white px-4 py-12 md:px-[5.5%] md:py-14">
        <div className="mx-auto max-w-sr-wide">
          <SrTeamRoster variant="full" locale="en" nameLevel="h2" />
        </div>
      </div>

      <SrClosingEn
        id="team-closing"
        title="Want to talk?"
        body="Reach out to any of us directly, or use the contact page to send a message."
        primary={{ href: '/contact', label: 'Contact Us' }}
      />
    </article>
  );
}
