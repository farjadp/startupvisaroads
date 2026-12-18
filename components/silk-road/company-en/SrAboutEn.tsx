// ============================================================================
// Component: components/silk-road/company-en/SrAboutEn.tsx
// /en/about in website v2 (template 19, English). Words from
// content/about-en.ts (rewritten 17 Dec 2026: no typo, no unsourced claims),
// shared with the live page. Template 19's order: the pale hero, the boundary
// card ("we are not lawyers"), the origin, the founder, the code (four values
// on navy), why we are not lawyers, leadership with the core-team teaser
// (content/team.ts, so the count follows the data), and the closing call.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowRight, Award, Globe2, ShieldCheck, Target } from 'lucide-react';
import { Link } from '@/navigation';
import { ABOUT_EN as A } from '@/content/about-en';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '../SrIceHero';
import SrBoundaryCard from '../SrBoundaryCard';
import SrTeamRoster from '../SrTeamRoster';
import { outlinePill, textLink } from '../buttons';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrClosingEn } from './SrEnBands';

const BAND = 'px-4 md:px-[5.5%]';
const H2 = 'text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]';
const CHIP = 'inline-block rounded-full bg-sr-blush px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink';

const ICONS = [Target, Globe2, ShieldCheck, Award];
const CODE = A.code.map((c, i) => ({ ...c, Icon: ICONS[i] }));

export default function SrAboutEn() {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.about }]}
        navLabel={w.breadcrumb}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">The Philosophy</p>}
        title={
          <>
            MERIT <br />
            <span className="text-sr-gold-ink">OVER BORDERS.</span>
          </>
        }
        titleId="about-title"
        lead={
          <div className="space-y-3">
            <p className="text-lg font-extrabold leading-[1.5] text-sr-mulberry md:text-xl">
              {A.heroBelief} <span className="rounded-sm bg-sr-saffron/40 px-1">{A.heroBeliefMark}</span>.
            </p>
            <p>{A.heroPremise}</p>
          </div>
        }
        wrap="wide"
      />

      {/* The boundary, said once (template 19). */}
      <div className={`border-b border-sr-line-light bg-sr-blush-tint py-8 ${BAND}`}>
        <SrBoundaryCard id="about-boundary" kicker={A.boundaryKicker} title={A.boundaryTitle} locale="en" className="mx-auto max-w-sr-wide">
          <a href="#about-why" className={`${textLink} mt-1 text-sr-saffron-soft decoration-sr-saffron-soft hover:text-white focus-visible:outline-sr-saffron`}>
            {A.boundaryLink}
          </a>
        </SrBoundaryCard>
      </div>

      {/* The origin. */}
      <section aria-labelledby="about-origin" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide gap-6 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,1fr)] lg:gap-12">
          <h2 id="about-origin" className={H2}>
            The Origin
          </h2>
          <div className="max-w-[68ch] space-y-4 text-base leading-[1.95] text-sr-ink md:text-[17px]">
            {A.origin.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="rounded-sr-panel bg-sr-mulberry-deep p-6 text-lg font-bold leading-[1.85] text-sr-parchment md:p-7">{A.originCallout}</p>
          </div>
        </div>
      </section>

      {/* The architect: the founder profile. */}
      <section className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:col-span-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-sr-panel bg-sr-mulberry-deep">
              <Image src="/img/farjad.png" alt="Farjad Pour Mohammad- Startup Mentor" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />
            </div>
            <div className="mt-5 border-b border-sr-line-light pb-3">
              <h3 className="text-2xl font-black leading-[1.3] text-sr-mulberry">Farjad P.M.</h3>
              <p className="mt-1 text-[13.5px] font-bold text-sr-ink-muted">Founder & Lead Strategist</p>
            </div>
            <ul className="mt-4 flex flex-wrap gap-2">
              {['IT Architect (2004)', 'Anthropologist'].map((t) => (
                <li key={t} className="rounded-full border border-sr-line-light bg-white px-3 py-1 text-xs font-bold text-sr-mulberry">
                  {t}
                </li>
              ))}
              <li className="rounded-full bg-sr-mulberry px-3 py-1 text-xs font-bold text-sr-saffron">Serial Founder</li>
            </ul>
          </div>

          <div className="space-y-8 lg:col-span-8">
            <div>
              <span className={CHIP}>The Architect</span>
              <h2 className={`mt-4 ${H2}`}>&quot;I built this firm because I walked this road.&quot;</h2>
            </div>
            <div className="max-w-[68ch] space-y-4 text-base leading-[1.95] text-sr-ink md:text-[17px]">
              {A.founderStory.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <Reveal className="rounded-sr-panel border border-sr-line-light bg-white p-6">
                <h4 className="text-lg font-black text-sr-mulberry">The Failures</h4>
                <p className="mt-2 text-[15px] leading-[1.9] text-sr-ink">
                  {A.failures}
                </p>
              </Reveal>
              <Reveal delay={0.06} className="rounded-sr-panel border border-sr-saffron bg-white p-6">
                <h4 className="text-lg font-black text-sr-mulberry">The Success</h4>
                <p className="mt-2 text-[15px] leading-[1.9] text-sr-ink">
                  {A.success}
                </p>
              </Reveal>
            </div>
            <blockquote className="rounded-sr-panel bg-sr-mulberry p-6 text-white md:p-8">
              <p className="text-lg italic leading-[1.8] md:text-xl">
                &quot;{A.quote} <strong className="not-italic text-sr-saffron-soft">{A.quoteMark}</strong>&quot;
              </p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* The code: four values. */}
      <section aria-labelledby="about-code" className={`bg-sr-mulberry-deep py-12 text-white lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="about-code" className="text-[26px] font-black leading-[1.35] md:text-[32px]">
            The Code
          </h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CODE.map(({ Icon, title, body }, i) => (
              <Reveal as="li" key={title} delay={i * 0.06} className="rounded-sr-panel border border-white/15 bg-white/[0.04] p-6">
                <Icon aria-hidden="true" className="h-8 w-8 text-sr-saffron" />
                <h3 className="mt-4 text-xl font-black">{title}</h3>
                <p className="mt-2 text-sm leading-[1.9] text-sr-blush">{body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Why we are not lawyers (the boundary card links here). */}
      <section aria-labelledby="about-why" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide gap-6 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,1fr)] lg:gap-12">
          <h2 id="about-why" className={`scroll-mt-28 ${H2}`}>
            {A.whyTitle}
          </h2>
          <div className="max-w-[68ch] space-y-4 text-base leading-[1.95] text-sr-ink md:text-[17px]">
            {A.why.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership, with the core team from content/team.ts. */}
      <section aria-labelledby="about-leadership" className={`border-t border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <div className="max-w-2xl">
            <span className={CHIP}>Leadership</span>
            <h2 id="about-leadership" className={`mt-4 ${H2}`}>
              Built by Builders.
            </h2>
            <p className="mt-3 text-base leading-[1.95] text-sr-ink md:text-[17px]">{A.leadership}</p>
          </div>
          <h3 className="mb-5 mt-10 text-xl font-black text-sr-mulberry">{A.teamTitle}</h3>
          <SrTeamRoster variant="compact" locale="en" nameLevel="h4" />
          <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/team" className={outlinePill}>
              {A.teamAll}
            </Link>
            <Link href="/mentorship" className={textLink}>
              {A.leadershipLink} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </p>
        </div>
      </section>

      <SrClosingEn
        id="about-closing"
        title={A.closingTitle}
        body={A.closingBody}
        primary={{ href: '/contact', label: A.closingCta }}
      />
    </article>
  );
}
