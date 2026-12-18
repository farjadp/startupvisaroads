// ============================================================================
// Component: components/silk-road/company-en/SrMentorshipEn.tsx
// /en/mentorship in website v2 (template 05, English): the pale hero
// (eyebrow, h1, the team line and its lead), the core team (content/team.ts,
// so the count in the hero follows the data), the specialist network (the
// members of content/mentorship-en.ts who are not core: they join case by
// case), the four areas of coverage, the partner band, the booking call and
// the closing. Changed words live in content/mentorship-copy-en.ts.
// The live roster's stock portraits are not shown: they are not photos of the
// people named under them, so each network card carries a monogram instead.
// ============================================================================
import React from 'react';
import { ShieldCheck, Target, TrendingUp, Users } from 'lucide-react';
import Reveal from '@/components/fa/motion/Reveal';
import { Link } from '@/navigation';
import { MENTORSHIP_TEAM_EN } from '@/content/mentorship-en';
import { MENTORSHIP_EN as M } from '@/content/mentorship-copy-en';
import SrTeamRoster from '../SrTeamRoster';
import { outlinePill } from '../buttons';
import SrIceHero from '../SrIceHero';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrBookingCtaEn, SrClosingEn, SrPartnerBandEn } from './SrEnBands';

const BAND = 'px-4 md:px-[5.5%]';

const ICONS = [Target, TrendingUp, ShieldCheck, Users];
const COVERAGE = M.coverage.map((c, i) => ({ ...c, Icon: ICONS[i] }));
const NETWORK = MENTORSHIP_TEAM_EN.filter((m) => !m.core);

export default function SrMentorshipEn() {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.mentorship }]}
        navLabel={w.breadcrumb}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">The Committee</p>}
        title={
          <>
            THE <br />
            <span className="text-sr-gold-ink">MASTHEAD.</span>
          </>
        }
        titleId="mentorship-title"
        lead={
          <div className="space-y-3">
            <p className="text-lg font-extrabold leading-[1.5] text-sr-mulberry md:text-xl">
              <span className="rounded-sm bg-sr-saffron/40 px-1">{M.leadMark()}</span>
              {M.leadRest}
            </p>
            <p>{M.detail}</p>
          </div>
        }
        wrap="wide"
      />

      {/* The core team, from content/team.ts. */}
      <section aria-labelledby="mentorship-team" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="mentorship-team" className="text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]">
            Executive Team
          </h2>
          <p className="mb-6 mt-2 text-[13px] font-extrabold text-sr-gold-ink">{M.rosterSub}</p>
          <SrTeamRoster variant="compact" locale="en" />
          <p className="mt-6">
            <Link href="/team" className={outlinePill}>
              {M.teamLink}
            </Link>
          </p>
        </div>
      </section>

      {/* The wider network: specialists who join case by case. */}
      <section aria-labelledby="mentorship-network" className={`bg-sr-mulberry-deep py-12 text-white lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="mentorship-network" className="text-[26px] font-black leading-[1.35] md:text-[32px]">
            {M.networkTitle}
          </h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-[1.9] text-sr-blush">{M.networkIntro}</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {NETWORK.map((m, i) => (
              <Reveal as="li" key={m.name} delay={(i % 3) * 0.06} className="flex gap-4 rounded-sr-panel border border-white/15 bg-white/[0.04] p-5">
                <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-sr-row bg-sr-saffron text-xl font-black text-sr-mulberry-deep">
                  {m.name.charAt(0)}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-black leading-[1.4]">{m.name}</h3>
                  <p className="mt-0.5 text-[13px] font-extrabold text-sr-saffron-soft">{m.role}</p>
                  <p className="mt-2 text-sm leading-[1.85] text-sr-blush">{m.bio}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Coverage. */}
      <section aria-labelledby="mentorship-coverage" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="mentorship-coverage" className="text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]">
            Comprehensive Coverage
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {COVERAGE.map(({ Icon, title, body }, i) => (
              <Reveal as="li" key={title} delay={i * 0.06} className="rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-6">
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-sr-mulberry">
                  <Icon className="h-5 w-5 text-sr-saffron" />
                </span>
                <h3 className="mt-4 text-lg font-black text-sr-mulberry">{title}</h3>
                <p className="mt-2 text-sm leading-[1.9] text-sr-ink">{body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <SrPartnerBandEn />
      <SrBookingCtaEn />

      <SrClosingEn
        id="mentorship-closing"
        title={M.closingTitle}
        body={M.closingBody}
        primary={{ href: '/contact', label: 'Schedule Evaluation' }}
        secondary={{ href: '/services', label: 'View Services' }}
      />
    </article>
  );
}
