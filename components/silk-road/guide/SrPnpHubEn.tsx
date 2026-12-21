// ============================================================================
// Component: components/silk-road/guide/SrPnpHubEn.tsx
// /en/pnp in website v2 (template 'pnpHub', English). The live English hub
// (app/[locale]/(public)/pnp/page.tsx, v1 branch) block for block, in its
// order, with its words, headings (levels and order) and links, redrawn in
// Silk:
//   hero (label, h1, statement) → the two stream types (h3s) → live status
//   board, net-worth gate and entrepreneur comparison (same components,
//   restyled by SR_INK_HEX_REMAP) → "The Territories" directory + Quebec →
//   the Jurisdiction Finder (same component) → "Execution Protocol" →
//   the "Active Management" note → "Find your jurisdiction." → FAQ.
// The Persian v2 hub (SrPnpHub) has blocks with no English source (photo
// bands, "our service", other provinces, sources); they are not here. The
// page JSON-LD (GuideJsonLd: WebPage + BreadcrumbList) is the v1 node,
// emitted by the route for both designs. lib/silk-road/__tests__/pnp-hub-en
// checks that every v1 sentence, heading and link is here.
// ============================================================================
import React from 'react';
import { ArrowDownRight, ArrowRight, Check, ExternalLink } from 'lucide-react';
import { Link } from '@/routing';
import srTokens from '@/design/silk-road/tokens.json';
import PNPMasterAssessment from '@/components/PNPMasterAssessment';
import EntrepreneurComparison from '@/components/pnp/EntrepreneurComparison';
import PnpStatusBoard from '@/components/pnp/PnpStatusBoard';
import NetWorthGate from '@/components/pnp/NetWorthGate';
import { SR_LTR_LEADING } from '../ltr-leading';
import { SR_INK_HEX_REMAP } from '../ink-remap';

const wrap = 'mx-auto w-full max-w-sr-programme px-5 md:px-8 lg:px-[5.5%]';
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';
const gold =
  'group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full bg-sr-saffron px-[26px] py-2.5 text-[15px] font-black text-sr-mulberry-deep transition-[transform,background-color] duration-200 hover:bg-sr-saffron-soft motion-safe:hover:-translate-y-0.5';
const ghost =
  'group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white/[0.48] px-[22px] py-2.5 text-sm font-extrabold text-white transition-colors duration-200 hover:border-sr-saffron hover:text-sr-saffron';

/** The live directory, word for word. */
const PROVINCES = [
  { name: 'Ontario', code: 'OINP', focus: 'Entrepreneur closed; Workforce Priority only', link: '/pnp/ontario' },
  { name: 'British Columbia', code: 'BC PNP', focus: 'Entrepreneur Base and Regional', link: '/pnp/bc' },
  { name: 'Alberta', code: 'AAIP', focus: 'Rural Entrepreneur: 2026 places all issued, EOIs open', link: '/pnp/alberta' },
  { name: 'Alberta: foreign graduates', code: 'AAIP FGES', focus: 'Degree from outside Canada, no net worth minimum', link: '/pnp/alberta/foreign-graduate-entrepreneur' },
  { name: 'Saskatchewan', code: 'SINP', focus: 'Entrepreneur and Farm closed (2025)', link: '/pnp/saskatchewan' },
  { name: 'Manitoba', code: 'MPNP', focus: 'Entrepreneur Pathway: no business draws', link: '/pnp/manitoba' },
  { name: 'Nova Scotia', code: 'NSNP', focus: 'Entrepreneur: by invitation', link: '/pnp/nova-scotia' },
  { name: 'New Brunswick', code: 'NBPNP', focus: 'Business Immigration Stream', link: '/pnp/new-brunswick' },
  { name: 'PEI', code: 'PEI PNP', focus: 'Business Work Permit: no 2026 invitations', link: '/pnp/pei' },
  { name: 'Newfoundland', code: 'NLPNP', focus: 'International Entrepreneur: EOI open', link: '/pnp/newfoundland' },
];

const STEPS = [
  {
    title: 'Consultation & Audit',
    body: 'We analyze your NOC code, CRS score, and ties to specific provinces to identify which PNP stream offers the highest probability of nomination.',
  },
  {
    title: 'Expression of Interest (EOI)',
    body: "We submit your profile to the province's pool. This is separate from your federal Express Entry profile.",
  },
  {
    title: 'Nomination & PR',
    body: 'Upon receiving the "Notification of Interest", we submit the full application. Once nominated, you receive +600 points (Enhanced) or apply via portal (Base).',
  },
];

const inlineLink = `font-bold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry rounded-sm ${focusNavy}`;

/** The live FAQ (no FAQPage JSON-LD on the live page; none added). */
const FAQ: { q: string; a: React.ReactNode; danger?: boolean }[] = [
  {
    q: 'Can I just invest money and wait for PR?',
    a: (
      <>
        <strong>Absolutely not.</strong> This is the most common reason for rejection. PNP Entrepreneur streams require &quot;Active Management&quot;. This means you must be physically present at the
        business premises, making day-to-day operational decisions. You cannot simply be a board member or a passive investor living in another city.
      </>
    ),
  },
  {
    q: 'Is it safer to buy an existing business?',
    a: (
      <>
        It can be, but it comes with strict &quot;Succession Rules&quot;. Usually, you must keep all existing staff employed. You cannot buy a business from a family member. Also, the business must
        have been in operation by the same owner for at least 3-5 years (depending on the province) to be eligible for purchase.
      </>
    ),
  },
  {
    q: 'Why choose PNP over the Start-Up Visa?',
    a: (
      <>
        Today it is less a choice than the only door. IRCC paused the federal{' '}
        <Link href="/startup-visa-canada" className={inlineLink}>
          Start-Up Visa
        </Link>{' '}
        on 30 June 2026, and its 2026–2028 levels plan gives federal business immigration 500 places a year. Provincial entrepreneur streams are now the main business route to permanent residence.
        They suit owner-operated businesses that serve the local economy: you hold a real share, live in the province and run the business day to day.
      </>
    ),
  },
  {
    q: 'How strict is the Net Worth audit?',
    a: (
      <>
        Extremely strict. You must hire a designated third-party forensic accountant (like KPMG or MNP) to verify the source of funds for 100% of your declared assets. Crypto assets are often
        difficult to verify unless there is a clear fiat-to-crypto paper trail.
      </>
    ),
  },
  {
    q: 'What happens if I fail to meet the performance agreement?',
    danger: true,
    a: (
      <>
        <span className="mb-2 block font-black text-sr-danger">The Danger Zone.</span>
        If you do not meet the terms of your Performance Agreement (investment amount, job creation, etc.) within the specified timeframe (usually 2 years), you will NOT receive the provincial
        nomination. Your path to PR ends, and you may have to leave Canada when your work permit expires.
      </>
    ),
  },
];

function Rule() {
  return <span aria-hidden="true" className="mb-5 block h-[3px] w-12 origin-left rounded-full bg-sr-saffron motion-safe:animate-sr-route-x" />;
}

export default function SrPnpHubEn() {
  return (
    <article dir="ltr" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink [--font-serif:var(--font-sr-text)] [--font-space:var(--font-sr-text)] ${SR_LTR_LEADING}`}>
      {/* HERO */}
      <div data-sr-overhero="" className="relative isolate -mt-20 overflow-hidden bg-sr-mulberry-deep pt-20 text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-sr-mulberry via-sr-mulberry-deep to-sr-night" />
        <div className={`${wrap} pb-16 pt-16 md:pb-20 md:pt-24`}>
          <p className="inline-flex items-center gap-2 rounded-full border border-sr-saffron/45 bg-white/[0.06] px-3 py-1 text-xs font-bold text-white">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sr-saffron" />
            Canada • Regional Streams
          </p>
          <h1 className="mt-6 overflow-hidden pb-[0.08em] text-[clamp(44px,8vw,104px)] font-black leading-[0.95] text-white">
            <span className="block motion-safe:animate-sr-rise">
              PROVINCIAL <br />
              <span className="text-sr-saffron">NOMINATION.</span>
            </span>
          </h1>
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <p className="text-[clamp(24px,3vw,36px)] font-black leading-[1.25] lg:col-span-7">
              You don&apos;t just move to Canada. <br />
              You move to an <span className="rounded-sm bg-sr-saffron px-2 text-sr-mulberry-deep">economy.</span>
            </p>
            <p className="border-s-2 border-sr-saffron ps-6 text-base leading-[1.65] text-white/[0.86] lg:col-span-5">
              The Provincial Nominee Program (PNP) allows Canadian provinces to hand-pick individuals who match their specific economic needs. It is the most targeted architectural route to Permanent
              Residency.
            </p>
          </div>
        </div>
      </div>

      {/* THE TWO ARCHITECTURES */}
      <section aria-label="Enhanced and base streams" className="bg-white py-16 md:py-[72px]">
        <div className={`${wrap} grid grid-cols-1 gap-5 lg:grid-cols-2`}>
          <div className="flex flex-col rounded-sr-panel bg-sr-mulberry-deep p-7 text-white md:p-10">
            <span className="w-fit rounded-full bg-sr-saffron px-3 py-1 text-xs font-extrabold text-sr-mulberry-deep">Enhanced Stream</span>
            <h3 className="mt-5 text-[clamp(26px,3vw,36px)] font-black leading-[1.2]">Express Entry Linked</h3>
            <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-white/[0.82]">
              The &quot;Digital Highway&quot;. You apply online through the Express Entry system. If a province nominates you, the reward is substantial.
            </p>
            <div className="mt-7 rounded-sr-card border border-white/15 bg-white/[0.05] p-6">
              <p className="font-sr-num text-5xl font-extrabold text-sr-saffron">+600</p>
              <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-white/[0.86]">CRS Points Guaranteed</p>
            </div>
            <ul className="mt-7 space-y-3 text-[15px] text-white/90">
              <li className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-sr-saffron p-0.5 text-sr-mulberry-deep" /> Faster processing (approx. 6 months)
              </li>
              <li className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-sr-saffron p-0.5 text-sr-mulberry-deep" /> 100% Guarantee of ITA in next draw
              </li>
            </ul>
          </div>

          <div className="flex flex-col rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-7 md:p-10">
            <span className="w-fit rounded-full border border-sr-mulberry px-3 py-1 text-xs font-extrabold text-sr-mulberry">Base Stream</span>
            <h3 className="mt-5 text-[clamp(26px,3vw,36px)] font-black leading-[1.2] text-sr-mulberry">Non-Express Entry</h3>
            <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-sr-mulberry-ink">
              The &quot;Legacy Route&quot;. You apply directly to the province first. Once nominated, you apply to the federal government via the paper-based portal.
            </p>
            <div className="mt-7 rounded-sr-card bg-sr-mulberry p-6 text-white">
              <p className="font-sr-num text-5xl font-extrabold">Flexible</p>
              <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-sr-saffron-soft">Lower Eligibility Criteria</p>
            </div>
            <ul className="mt-7 space-y-3 text-[15px] text-sr-mulberry-ink">
              <li className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 rounded-full border border-sr-mulberry p-0.5 text-sr-mulberry" /> Ideal for intermediate language scores
              </li>
              <li className="flex gap-3">
                <Check aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 rounded-full border border-sr-mulberry p-0.5 text-sr-mulberry" /> Slower processing (12-20 months)
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Live status board, net-worth gate and comparison, unchanged in content. */}
      <div className={`${SR_INK_HEX_REMAP} bg-sr-blush [&>section]:mx-auto [&>section]:max-w-sr-programme [&>section]:md:px-8 [&>section]:lg:px-[5.5%]`}>
        <PnpStatusBoard lang="en" />
        <NetWorthGate lang="en" fill={srTokens.color.saffron.$value} />
        <EntrepreneurComparison />
      </div>

      {/* THE TERRITORIES */}
      <section className="bg-white py-16 md:py-[72px]">
        <div className={wrap}>
          <div className="mb-10">
            <Rule />
            <h2 className="text-[clamp(30px,4vw,48px)] font-black leading-[1.15] text-sr-mulberry">The Territories</h2>
            <p className="mt-4 max-w-xl text-base leading-[1.65] text-sr-mulberry-ink">
              Each province operates like a separate entity with unique labor market needs. Select a jurisdiction to analyze its streams.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {PROVINCES.map((prov) => (
              <Link
                href={prov.link}
                key={prov.link + prov.name}
                className={`group flex flex-col rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-6 transition-[border-color,background-color,transform] duration-200 hover:border-sr-saffron hover:bg-white motion-safe:hover:-translate-y-0.5 md:p-7 ${focusNavy}`}
              >
                <div className="mb-6 flex items-start justify-between">
                  <span className="rounded-full bg-sr-mulberry px-2.5 py-0.5 text-xs font-extrabold text-white">{prov.code}</span>
                  <ArrowDownRight aria-hidden="true" className="h-5 w-5 text-sr-gold-ink transition-transform motion-safe:group-hover:translate-x-0.5" />
                </div>
                <h3 className="text-2xl font-black text-sr-mulberry">{prov.name}</h3>
                <p className="mt-2 text-sm leading-[1.6] text-sr-ink-muted">Target: {prov.focus}</p>
              </Link>
            ))}

            {/* Quebec */}
            <div className="flex flex-col justify-between gap-6 rounded-sr-panel bg-sr-mulberry-deep p-7 text-white md:col-span-2 md:flex-row md:items-center md:p-9 lg:col-span-3">
              <div>
                <h3 className="text-3xl font-black text-sr-saffron">Quebec</h3>
                <p className="mt-2 max-w-2xl text-[15px] leading-[1.65] text-white/[0.86]">
                  Quebec does not have a PNP. It selects its own business immigrants, who receive a Québec Selection Certificate (CSQ). Its entrepreneur programme needs spoken French at level 7 on the
                  Québec scale, a CAD 600,000 net worth for a start-up, and accepts applications at any time.
                </p>
              </div>
              <a
                href="https://www.quebec.ca/en/immigration/permanent/immigrate-business/entrepreneurs/start-acquire-business/conditions"
                target="_blank"
                rel="noopener noreferrer"
                className={`${ghost} shrink-0 ${focusGold}`}
              >
                Quebec&rsquo;s conditions
                <ExternalLink aria-hidden="true" className="h-4 w-4" />
                <span className="sr-only"> (opens in a new window)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* THE MASTER ASSESSMENT TOOL */}
      <section className="bg-sr-blush py-16 md:py-[72px]">
        <div className={`${wrap} ${SR_INK_HEX_REMAP} [&>div]:rounded-sr-panel [&>div]:border-sr-line-light [&>div]:shadow-sr-panel`}>
          <PNPMasterAssessment />
        </div>
      </section>

      {/* THE PROCESS */}
      <section className="bg-white py-16 md:py-[72px]">
        <div className={`${wrap} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Rule />
              <h2 className="text-[clamp(30px,4vw,48px)] font-black leading-[1.15] text-sr-mulberry">
                Execution <br /> Protocol
              </h2>
            </div>
          </div>
          <ol className="relative m-0 list-none space-y-4 p-0 lg:col-span-8">
            <span aria-hidden="true" className="absolute bottom-6 start-[27px] top-6 border-s-2 border-dotted border-sr-saffron/70" />
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-5">
                <span aria-hidden="true" className="relative grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-sr-saffron bg-white font-sr-num text-lg font-extrabold text-sr-mulberry">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 rounded-sr-card border border-sr-line-light bg-sr-blush-tint p-5">
                  <h3 className="text-xl font-black leading-[1.3] text-sr-mulberry">{s.title}</h3>
                  <p className="mt-2 max-w-lg text-[15px] leading-[1.65] text-sr-mulberry-ink">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* THE ACTIVE-MANAGEMENT NOTE */}
      <section className="border-t border-sr-line-light bg-white pb-16 md:pb-[72px]">
        <div className={wrap}>
          <div className="flex flex-col items-start gap-6 rounded-sr-panel border-[1.5px] border-sr-danger/40 bg-sr-danger-tint p-7 md:flex-row md:p-10">
            <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-sr-danger text-xl font-black text-white">
              !
            </span>
            <div>
              <h4 className="text-2xl font-black text-sr-mulberry">The &quot;Active Management&quot; Reality</h4>
              <p className="mt-3 text-[15px] leading-[1.65] text-sr-mulberry-ink">
                Unlike the SUV program which leads to direct PR, most PNP streams are &quot;Work Permit Performance&quot; streams. <strong>This is a risk.</strong> You must arrive, launch the business,
                and run it daily for 12-24 months. If the business fails or audits show you were not actively managing it, you do <u>not</u> get the nomination for PR.
              </p>
              <p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-sr-danger">Conclusion: Do not treat this as a passive investment.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative isolate overflow-hidden bg-sr-mulberry-deep text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-tr from-sr-night via-sr-mulberry-deep to-sr-mulberry" />
        <div className={`${wrap} py-20 text-center md:py-24`}>
          <h2 className="text-[clamp(32px,4.6vw,56px)] font-black leading-[1.15]">Find your jurisdiction.</h2>
          <Link href="/contact" className={`${gold} mt-8 ${focusGold}`}>
            Start Assessment
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-sr-blush py-16 md:py-[72px]">
        <div className={`${wrap} grid grid-cols-1 gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <span className="inline-block rounded-full bg-sr-mulberry px-3 py-1 text-xs font-extrabold text-sr-saffron">THE REALITY CHECK</span>
            <h2 className="mt-5 text-[clamp(30px,4vw,48px)] font-black leading-[1.15] text-sr-mulberry">
              Critical <br /> Queries
            </h2>
            <p className="mt-4 max-w-xs text-[15px] leading-[1.65] text-sr-ink-muted">
              The glossy brochures won&apos;t tell you the failure rates. We do. Here are the most common misconceptions about Provincial Nominee Programs.
            </p>
          </div>
          <div className="lg:col-span-8">
            <div className="divide-y divide-sr-line-light overflow-hidden rounded-sr-panel border border-sr-line-light bg-white">
              {FAQ.map((f) => (
                <details key={f.q} className="group">
                  <summary className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 px-5 py-5 transition-colors hover:bg-sr-blush-tint md:px-7 [&::-webkit-details-marker]:hidden ${focusNavy}`}>
                    <h3 className="text-lg font-black leading-[1.35] text-sr-mulberry md:text-xl">{f.q}</h3>
                    <span aria-hidden="true" className="text-2xl font-black text-sr-gold-ink transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <div className="px-5 pb-6 md:px-7">
                    <p className={`max-w-2xl border-s-2 ps-5 text-[15px] leading-[1.65] text-sr-mulberry-ink ${f.danger ? 'border-sr-danger' : 'border-sr-saffron'}`}>{f.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </article>
  );
}
