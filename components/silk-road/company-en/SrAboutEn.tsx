// ============================================================================
// Component: components/silk-road/company-en/SrAboutEn.tsx
// /en/about in website v2 (template 19, English). The live English page's
// six blocks, in its order and with its words and heading levels: the pale
// hero (eyebrow, h1, the belief and the premise), the origin with its closing
// line as the navy callout, the founder (photo, name, role, tags, the
// architect's story, the failures and the success, the quote), the code (four
// values on navy), leadership (link to /mentorship) and the closing call.
// Only the breadcrumb is new chrome. The live page has no JSON-LD of its own.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowRight, Award, Globe2, ShieldCheck, Target } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '../SrIceHero';
import { textLink } from '../buttons';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrClosingEn } from './SrEnBands';

const BAND = 'px-4 md:px-[5.5%]';
const H2 = 'text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]';
const CHIP = 'inline-block rounded-full bg-sr-blush px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink';

const CODE = [
  { Icon: Target, title: 'Precision', body: 'We do not guess. Every claim in your business plan is backed by verifiable market data and citations.' },
  { Icon: Globe2, title: 'Access', body: 'We open doors that are closed to the public. Direct lines to Incubator Directors and Angel Groups.' },
  { Icon: ShieldCheck, title: 'Integrity', body: "We turn down 40% of applicants. If we don't believe your case is winnable, we won't take your money." },
  { Icon: Award, title: 'Excellence', body: 'Good enough is not enough. We aim for the top 1% of applications that get approved without questions.' },
];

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
              We believe that exceptional talent should be <span className="rounded-sm bg-sr-saffron/40 px-1">geography-agnostic</span>.
            </p>
            <p>
              Visa Roads was founded on a single premise: Immigration systems are designed to filter out the noise. To pass through, you must
              become the signal. We help founders amplify their signal through rigorous business architecture.
            </p>
          </div>
        }
        wrap="wide"
      />

      {/* The origin. */}
      <section aria-labelledby="about-origin" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide gap-6 lg:grid-cols-[minmax(0,0.4fr)_minmax(0,1fr)] lg:gap-12">
          <h2 id="about-origin" className={H2}>
            The Origin
          </h2>
          <div className="max-w-[68ch] space-y-4 text-base leading-[1.95] text-sr-ink md:text-[17px]">
            <p>
              In 2021, we noticed a flaw in the global mobility market. Immigration law firms were excellent at filing forms, but terrible at
              understanding <em>venture capital</em>.
            </p>
            <p>
              Founders were being rejected not because of legal errors, but because their business models lacked the financial sophistication
              required by Designated Organizations.
            </p>
            <p className="rounded-sr-panel bg-sr-mulberry-deep p-6 text-lg font-bold leading-[1.85] text-sr-parchment md:p-7">
              We built VisaRoads to bridge that gap. We are not lawyers. We are exited founders, investment bankers, and product strategists who
              speak the language of innovation.
            </p>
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
              <p>
                My journey began in 2004 in the trenches of IT, but code was never enough. I pursued <strong>Anthropology</strong> because I
                realized that successful products are not just built on servers; they are built on human relationships.
              </p>
              <p>
                This unique blend of <em>technical precision</em> and <em>human-centric design</em> became my signature. From consulting for the{' '}
                <strong>Ministry of Industry</strong> to serving as CTO for the <strong>Iranian Investment Group</strong>, I learned how large systems
                operate. But my heart was always in startups.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <Reveal className="rounded-sr-panel border border-sr-line-light bg-white p-6">
                <h4 className="text-lg font-black text-sr-mulberry">The Failures</h4>
                <p className="mt-2 text-[15px] leading-[1.9] text-sr-ink">
                  I founded <strong>HoFin</strong> (Fintech/Health) and <strong>OrganicHub</strong>. I learned the hard way that a great product
                  without legal structure or capital strategy will fail. I lost deals because I didn&apos;t understand the &quot;Game of VC&quot;.
                </p>
              </Reveal>
              <Reveal delay={0.06} className="rounded-sr-panel border border-sr-saffron bg-white p-6">
                <h4 className="text-lg font-black text-sr-mulberry">The Success</h4>
                <p className="mt-2 text-[15px] leading-[1.9] text-sr-ink">
                  I turned those lessons into a methodology. <strong>VisaRoads</strong> (now VsiaRoads) was born from my own migration journey. I
                  realized the immigration industry was full of paperwork but void of strategy. I decided to fix that.
                </p>
              </Reveal>
            </div>
            <blockquote className="rounded-sr-panel bg-sr-mulberry p-6 text-white md:p-8">
              <p className="text-lg italic leading-[1.8] md:text-xl">
                &quot;Whether I am mentoring a young founder or structuring a multi-million dollar exit, my commitment remains the same:{' '}
                <strong className="not-italic text-sr-saffron-soft">Bridge the gap between technical brilliance and market reality.</strong>&quot;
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

      {/* Leadership: the link to the committee. */}
      <section aria-labelledby="about-leadership" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <div className="max-w-2xl">
            <span className={CHIP}>Leadership</span>
            <h2 id="about-leadership" className={`mt-4 ${H2}`}>
              Built by Builders.
            </h2>
            <p className="mt-3 text-base leading-[1.95] text-sr-ink md:text-[17px]">
              Our team is composed of individuals who have sat on both sides of the table: as founders seeking funding, and as committee members
              approving grants.
            </p>
            <Link href="/mentorship" className={`${textLink} mt-3`}>
              Meet the Committee <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <SrClosingEn
        id="about-closing"
        title="Join the ranks."
        body="We accept new clients by application only. Tell us about your project."
        primary={{ href: '/contact', label: 'Submit Application' }}
      />
    </article>
  );
}
