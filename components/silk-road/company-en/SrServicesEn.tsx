// ============================================================================
// Component: components/silk-road/company-en/SrServicesEn.tsx
// /en/services in website v2 (English; /fa/services is its own Persian page,
// SrServicesPage). The live English page's blocks in its order, words and
// heading levels: the pale hero (eyebrow, h1, the line, the lead, "Start
// Project"), the six services, the five deliverables, the scope limits in the
// navy boundary card, the partner band, the booking call and the closing.
// Only the breadcrumb is new chrome. The live page has no JSON-LD of its own.
// ============================================================================
import React from 'react';
import { ArrowRight, FileText, Globe2, PieChart, Target, TrendingUp, Zap } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '../SrIceHero';
import SrMiniArc from '../guide/SrMiniArc';
import { goldPill, textLink } from '../buttons';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrBookingCtaEn, SrClosingEn, SrPartnerBandEn } from './SrEnBands';

const BAND = 'px-4 md:px-[5.5%]';
const H2 = 'text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]';

const SERVICES = [
  { label: 'Service 01', Icon: PieChart, title: 'Business Modeling', body: 'Transforming abstract ideas into concrete revenue models. We stress-test your assumptions before the visa officer does.', items: ['Value Prop Design', 'Revenue Streams', 'Customer Segments'] },
  { label: 'Service 02', Icon: FileText, title: 'The Plan', body: 'A 30-40 page comprehensive document written specifically for immigration intent, not just general investors.', items: ['Market Analysis', 'Risk Mitigation', 'Operational Roadmap'] },
  { label: 'Service 03', Icon: TrendingUp, title: 'Financials', body: '5-year pro-forma projections (P&L, Cash Flow, Balance Sheet) that justify your hiring plan and capital needs.', items: ['Unit Economics', 'Burn Rate Analysis', 'Valuation Modeling'] },
  { label: 'Service 04', Icon: Zap, title: 'Pitch Deck', body: 'Visual storytelling designed to secure the "Letter of Support" from Incubators and Angel Groups.', items: ['Narrative Arc', 'Data Visualization', 'Competitive Grid'] },
  { label: 'Service 05', Icon: Target, title: 'Market Intel', body: 'Evidence-based research proving your concept has traction potential in the destination country (Canada/UK/EU).', items: ['TAM/SAM/SOM', 'Competitor Deep Dive', 'Entry Strategy'] },
];

const DELIVERABLES = [
  { title: 'The Master Document', desc: '40+ page investor-grade business plan (PDF + Word).' },
  { title: 'Financial Engine', desc: 'Dynamic Excel model with modifiable assumptions (Revenue, OpEx, CapEx).' },
  { title: 'Pitch Assets', desc: '15-slide presentation deck + 1-page executive summary teaser.' },
  { title: 'Market Report', desc: 'Detailed citation list and market validation data sources.' },
  { title: 'Strategic Brief', desc: 'Consultation notes on interview prep and Q&A defense strategy.' },
];

const LIMITS = [
  { title: 'Legal Advice', body: 'We are not attorneys. We do not provide legal counsel, interpretation of immigration law, or representation in court.' },
  { title: 'Visa Guarantees', body: 'No one can guarantee a government outcome. We guarantee the quality of the business documents, not the visa decision.' },
  { title: 'Filing Forms', body: 'We do not fill out government forms (IMM 0008, etc.). Your lawyer handles the bureaucratic submission.' },
  { title: 'Finding Co-Founders', body: 'We do not "matchmake" co-founders for the sole purpose of immigration. Your team must be organic and genuine.' },
];

export default function SrServicesEn() {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.services }]}
        navLabel={w.breadcrumb}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">Scope of Work</p>}
        title={
          <>
            BUSINESS <br />
            <span className="text-sr-gold-ink">ARCHITECTURE.</span>
          </>
        }
        titleId="services-title"
        lead={
          <div className="space-y-3">
            <p className="text-lg font-extrabold leading-[1.5] text-sr-mulberry md:text-xl">
              We translate <span className="rounded-sm bg-sr-mulberry px-1 text-white">vision</span> into{' '}
              <span className="underline decoration-sr-saffron decoration-2 underline-offset-4">documentation</span>.
            </p>
            <p>
              Immigration officers are not visionaries; they are bureaucrats. We bridge the gap by converting your startup idea into the compliant,
              data-driven artifacts (Business Plans, Financial Models, IP Strategies) required for approval.
            </p>
          </div>
        }
        actions={
          <Link href="/contact" className={goldPill}>
            Start Project
          </Link>
        }
        wrap="wide"
      />

      {/* The six services (h3, as on the live page). */}
      <div className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <ul className="mx-auto grid max-w-sr-wide gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ label, Icon, title, body, items }, i) => (
            <Reveal as="li" key={title} delay={(i % 3) * 0.06} className="flex flex-col rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-6 md:p-7">
              <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{label}</p>
              <Icon aria-hidden="true" className="mt-4 h-9 w-9 text-sr-mulberry" />
              <h3 className="mt-4 text-xl font-black text-sr-mulberry">{title}</h3>
              <p className="mt-2 flex-1 text-[15px] leading-[1.9] text-sr-ink">{body}</p>
              <ul className="mt-4 space-y-1.5 border-t border-sr-line-light pt-4 text-[13.5px] font-bold text-sr-ink-muted">
                {items.map((x) => (
                  <li key={x}>— {x}</li>
                ))}
              </ul>
            </Reveal>
          ))}
          <Reveal as="li" delay={0.12} className="flex flex-col rounded-sr-panel bg-sr-mulberry p-6 text-white md:p-7">
            <p className="text-[12.5px] font-extrabold text-sr-saffron">Premium</p>
            <Globe2 aria-hidden="true" className="mt-4 h-9 w-9 text-sr-saffron" />
            <h3 className="mt-4 text-xl font-black">Advisory Retainer</h3>
            <p className="mt-2 flex-1 text-[15px] leading-[1.9] text-sr-blush">
              End-to-end strategic partner. We act as your temporary &quot;Co-Founder&quot; to navigate the entire ecosystem.
            </p>
            <Link
              href="/mentorship"
              className={`${textLink} mt-4 self-start text-sr-saffron-soft decoration-sr-saffron-soft hover:text-white focus-visible:outline-sr-saffron`}
            >
              View Mentorship <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Reveal>
        </ul>
      </div>

      {/* Deliverables. */}
      <section aria-labelledby="services-deliverables" className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-[960px]">
          <h2 id="services-deliverables" className={H2}>
            Deliverables
          </h2>
          <ol className="mt-8 border-t border-sr-line-light">
            {DELIVERABLES.map((d, i) => (
              <li key={d.title} className="flex flex-col gap-2 border-b border-sr-line-light py-6 md:flex-row md:items-baseline md:justify-between md:gap-8">
                <div className="flex items-baseline gap-4">
                  <span className="rounded-sm bg-sr-mulberry px-2 py-0.5 font-sr-num text-xs font-bold text-sr-saffron">0{i + 1}</span>
                  <h3 className="text-xl font-black text-sr-mulberry md:text-2xl">{d.title}</h3>
                </div>
                <p className="max-w-sm text-[15px] leading-[1.8] text-sr-ink md:text-end">{d.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Scope limits. */}
      <section className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide items-start gap-8 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,1fr)] lg:gap-12">
          {/* The navy boundary card's look, as a plain block: the heading labels the list beside it, so it stays in the page's main flow (an aside would take it out). */}
          <div className="relative self-start overflow-hidden rounded-sr-panel bg-sr-mulberry p-[22px] text-white shadow-sr-panel md:p-7">
            <h2 id="services-limits" className="text-[21px] font-black leading-[1.5] [text-wrap:balance]">
              Scope Limits
            </h2>
            <p className="mt-3 inline-block rounded-full border border-sr-saffron/50 bg-sr-saffron/20 px-3 py-1 text-[12.5px] font-extrabold text-sr-saffron-soft">
              What we do NOT do
            </p>
            <div aria-hidden="true" className="pointer-events-none relative ms-auto mt-4 aspect-[46/15] w-full max-w-[300px] -scale-x-100 opacity-90">
              <SrMiniArc />
            </div>
          </div>
          <ul className="grid gap-6 md:grid-cols-2">
            {LIMITS.map((l, i) => (
              <li key={l.title}>
                <h3 className="flex items-baseline gap-2 text-xl font-black text-sr-mulberry">
                  <span className="font-sr-num text-sr-ink-muted">0{i + 1}.</span> {l.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.9] text-sr-ink">{l.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SrPartnerBandEn />
      <SrBookingCtaEn />

      <SrClosingEn
        id="services-closing"
        title="Build the foundation."
        body="Secure the expertise needed to turn your concept into a bankable business case."
        primary={{ href: '/contact', label: 'Request Proposal' }}
        secondary={{ href: '/mentorship', label: 'Explore Mentorship' }}
      />
    </article>
  );
}
