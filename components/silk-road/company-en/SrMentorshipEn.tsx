// ============================================================================
// Component: components/silk-road/company-en/SrMentorshipEn.tsx
// /en/mentorship in website v2 (template 05, English). The live English
// page's blocks in its order, words and heading levels: the pale hero
// (eyebrow, h1, the council line and its lead), the executive team (twelve
// cards from content/mentorship-en.ts), the four areas of coverage, the
// partner band, the booking call and the closing. Only the breadcrumb is new.
// The live roster's stock portraits are not shown: they are not photos of the
// people named under them, so each card carries a monogram instead.
// ============================================================================
import React from 'react';
import { ShieldCheck, Target, TrendingUp, Users } from 'lucide-react';
import Reveal from '@/components/fa/motion/Reveal';
import { MENTORSHIP_TEAM_EN } from '@/content/mentorship-en';
import SrIceHero from '../SrIceHero';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrBookingCtaEn, SrClosingEn, SrPartnerBandEn } from './SrEnBands';

const BAND = 'px-4 md:px-[5.5%]';

const COVERAGE = [
  { Icon: Target, title: 'Evaluation', body: 'Led by Arash Raeitian. Ensuring your business concept passes the stringent "Innovation" & "Scalability" tests.' },
  { Icon: TrendingUp, title: 'Strategy', body: 'Led by Farjad & Yazdan. Aligning product roadmap with North American market demands.' },
  { Icon: ShieldCheck, title: 'Compliance', body: 'Led by Mohsen & Erfan. Structuring deals to minimize risk and ensure regulatory adherence.' },
  { Icon: Users, title: 'Execution', body: 'Led by Pouria & Iman. Operational excellence and connecting you with the right VC partners.' },
];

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
              A multidisciplinary council of <span className="rounded-sm bg-sr-saffron/40 px-1">12 specialists</span> architecting your global entry.
            </p>
            <p>
              We don&apos;t rely on generalists. Each aspect of your startup—from Technical Feasibility to Financial Modeling—is scrutinized by a
              dedicated domain expert before it ever reaches a Designated Organization.
            </p>
          </div>
        }
        wrap="wide"
      />

      {/* The roster. */}
      <section aria-labelledby="mentorship-team" className={`bg-sr-mulberry-deep py-12 text-white lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="mentorship-team" className="text-[26px] font-black leading-[1.35] md:text-[32px]">
            Executive Team
          </h2>
          <p className="mt-2 text-[13px] font-extrabold text-sr-saffron-soft">Leadership & Advisory Board</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MENTORSHIP_TEAM_EN.map((m, i) => (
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
        title="Work with the best."
        body="Our committee reviews applications on a rolling basis. Slots are limited."
        primary={{ href: '/contact', label: 'Schedule Evaluation' }}
        secondary={{ href: '/services', label: 'View Services' }}
      />
    </article>
  );
}
