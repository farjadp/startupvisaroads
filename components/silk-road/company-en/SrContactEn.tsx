// ============================================================================
// Component: components/silk-road/company-en/SrContactEn.tsx
// /en/contact in website v2 (template 22, English). The live English page's
// seven blocks in its order, words and heading levels: the pale hero (h1,
// the appointment line, the cohort chip), the channels panel beside the
// form (main line, email with copy, Telegram, YouTube, B2B, office, hours,
// LinkedIn, Instagram), the protocol, the direct lines (members with a
// direct line, content/team.ts), the booking call, the clarifications and
// the closing line. Server component; the form and the copy buttons are the
// only client islands. Only the breadcrumb is new chrome. The team's photos
// fan beside the hero, as on /fa/contact (24 Dec 2026, Farjad's pick).
// ============================================================================
import React from 'react';
import { ArrowRight, Clock, FileSearch, Handshake, MapPin, MessageCircle, PenTool, Phone, Rocket, Send, Youtube } from 'lucide-react';
import { Link } from '@/navigation';
import Reveal from '@/components/fa/motion/Reveal';
import { MAIN_CONTACT } from '@/content/contact';
import { TEAM_MEMBERS, hasDirectLine } from '@/content/team';
import SrIceHero from '../SrIceHero';
import SrTeamRoster from '../SrTeamRoster';
import { textLink } from '../buttons';
import { SR_LTR_LEADING } from '../ltr-leading';
import { companyWordsEn as w } from './words';
import { SrBookingCtaEn } from './SrEnBands';
import SrContactFormEn from './SrContactFormEn';
import SrCopyEmail from './SrCopyEmail';
import SrPhotoStack from '../contact/SrPhotoStack';
import type { Moment } from '@/lib/team-photos';

const BAND = 'px-4 md:px-[5.5%]';
const H2 = 'text-[26px] font-black leading-[1.35] text-sr-mulberry md:text-[32px]';
const KICKER = 'text-[12.5px] font-extrabold text-sr-saffron';
const PANEL_ROW = 'border-b border-white/15 p-6 md:p-7';
const ON_NAVY =
  'inline-flex min-h-11 items-center gap-2 rounded-sm font-bold text-white hover:text-sr-saffron-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';
const NEW_TAB = <span className="sr-only"> {w.newWindow}</span>;

const PROTOCOL = [
  {
    Icon: FileSearch,
    phase: 'Phase 01',
    title: 'Forensic Audit',
    body: 'Our strategists review your profile against federal and provincial mandates. We identify "Red Flags" (Risk) and "Green Zones" (Opportunity) before we even speak.',
  },
  {
    Icon: PenTool,
    phase: 'Phase 02',
    title: 'Strategy Session',
    body: 'A free 45-minute deep dive. We construct your narrative. Is this a "National Interest" case? Is it a "Significant Benefit" play? We define the legal argument.',
  },
  {
    Icon: Rocket,
    phase: 'Phase 03',
    title: 'Deployment',
    body: 'Execution. Business Plan drafting, Financial Modeling, and Legal Submission via our partner law firms. We manage the architecture until you land.',
  },
];

const CLARIFICATIONS = [
  {
    q: 'Do you guarantee visas?',
    a: 'No. Anyone who does is lying or engaging in fraud. We guarantee the highest standard of documentation and strategy, maximizing your probability of success.',
  },
  {
    q: 'What are the fees?',
    a: 'We operate on a retainer basis. Fees vary by jurisdiction and complexity (e.g., SUV vs PNP). A detailed quote is provided after the initial Strategy Session, which is free.',
  },
  {
    q: 'Can I bring my co-founders?',
    a: 'Yes. Most startup visa programs (Canada, UK, Australia) allow teams of up to 5 founders. We structure the cap table to ensure everyone remains eligible.',
  },
];

export default function SrContactEn({ moments = [] }: { moments?: Moment[] }) {
  return (
    <article className={`font-sr ${SR_LTR_LEADING}`}>
      <SrIceHero
        crumbs={[{ label: w.home, href: '/' }, { label: w.nav.contact }]}
        navLabel={w.breadcrumb}
        title={
          <>
            MAKE <br />
            <span className="text-sr-gold-ink">CONTACT.</span>
          </>
        }
        titleId="contact-title"
        lead={
          <p>
            We operate by appointment only. Our focus is on high-impact founders building the next generation of digital infrastructure.
          </p>
        }
        meta={
          <span className="inline-flex items-center gap-2 rounded-full bg-sr-mulberry px-3 py-1 text-xs font-bold text-white">
            <span aria-hidden="true" className="size-2 rounded-full bg-sr-saffron motion-safe:animate-pulse" />
            Open for consultations · Mon–Fri
          </span>
        }
        wrap="wide"
        aside={moments.length > 0 ? <SrPhotoStack photos={moments} /> : undefined}
      />

      {/* Channels beside the form. */}
      <section className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide overflow-hidden rounded-sr-panel border border-sr-line-light lg:grid-cols-12">
          <div className="bg-sr-mulberry-deep text-white lg:col-span-5 xl:col-span-4">
            <div className={PANEL_ROW}>
              <span className={KICKER}>Main Line · Phone &amp; WhatsApp</span>
              <a href={MAIN_CONTACT.tel} dir="ltr" className={`${ON_NAVY} mt-1 text-2xl font-black`}>
                {MAIN_CONTACT.phone}
              </a>
              <div className="flex flex-wrap gap-x-6 text-sm">
                <a href={MAIN_CONTACT.tel} className={ON_NAVY}>
                  <Phone aria-hidden="true" className="h-4 w-4" /> Call
                </a>
                <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={ON_NAVY}>
                  <MessageCircle aria-hidden="true" className="h-4 w-4" /> WhatsApp
                  {NEW_TAB}
                </a>
              </div>
            </div>

            <div className={PANEL_ROW}>
              <span className={KICKER}>Email</span>
              <ul className="mt-1">
                {MAIN_CONTACT.emails.map((email) => (
                  <li key={email} className="flex items-center justify-between gap-3">
                    <a href={`mailto:${email}`} className={`${ON_NAVY} break-all text-xl font-black`}>
                      {email}
                    </a>
                    <SrCopyEmail email={email} />
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap gap-x-6 text-sm">
                <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={ON_NAVY}>
                  <Send aria-hidden="true" className="h-4 w-4" /> {MAIN_CONTACT.telegramHandle}
                  {NEW_TAB}
                </a>
                <a href={MAIN_CONTACT.youtube} target="_blank" rel="noopener noreferrer" className={ON_NAVY}>
                  <Youtube aria-hidden="true" className="h-4 w-4" /> {MAIN_CONTACT.youtubeHandle}
                  {NEW_TAB}
                </a>
              </div>
            </div>

            <div className={PANEL_ROW}>
              <span className={KICKER}>B2B Partnerships</span>
              <p className="mt-2 text-sm leading-[1.8] text-sr-blush">
                Accelerators, law firms, agencies and companies that want to work with us: choose &ldquo;B2B partnership&rdquo; in the form, or write
                directly.
              </p>
              <a href={`mailto:${MAIN_CONTACT.b2bEmail}?subject=B2B%20partnership`} className={`${ON_NAVY} text-sm underline decoration-sr-saffron underline-offset-4`}>
                <Handshake aria-hidden="true" className="h-4 w-4" /> {MAIN_CONTACT.b2bEmail}
              </a>
            </div>

            <div className={PANEL_ROW}>
              <span className={KICKER}>Global HQ</span>
              <div className="mt-2 flex items-start gap-3">
                <MapPin aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-sr-saffron" />
                <address className="not-italic leading-[1.7] text-sr-blush">
                  Ashavid Inc.
                  <br />
                  567 Davis Dr, Newmarket
                  <br />
                  Ontario, Canada
                </address>
              </div>
            </div>

            <div className="p-6 md:p-7">
              <span className={KICKER}>Operations</span>
              <p className="mt-2 flex items-center gap-3 text-sm text-sr-blush">
                <Clock aria-hidden="true" className="h-5 w-5 text-sr-saffron" />
                Mon-Fri: 09:00 - 17:00 EST
              </p>
              <div className="mt-4 flex flex-wrap gap-x-6 border-t border-white/15 pt-3 text-sm">
                <a href="https://www.linkedin.com/company/ashavid/" className={ON_NAVY}>
                  LinkedIn
                </a>
                <a href="https://www.instagram.com/ashavidgroup/#" className={ON_NAVY}>
                  Instagram
                </a>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 md:p-10 lg:col-span-7 xl:col-span-8">
            <h2 className={H2}>Initialize Strategy</h2>
            <p className="mb-8 mt-2 text-base leading-[1.8] text-sr-ink">
              This form is the first step in our due diligence process.{' '}
              <span className="rounded-sm bg-sr-saffron/40 px-1 font-bold text-sr-mulberry">Privacy is guaranteed.</span>
            </p>
            <SrContactFormEn />
          </div>
        </div>
      </section>

      {/* The protocol. */}
      <section className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className={H2}>
              The <br /> Protocol
            </h2>
            <span aria-hidden="true" className="mt-4 block h-1 w-12 rounded-full bg-sr-saffron" />
            <p className="mt-4 max-w-xs text-[15px] leading-[1.8] text-sr-ink">
              We don&apos;t sell visas; we engineer outcomes. Here is how our engagement unfolds after you press submit.
            </p>
          </div>
          <ol className="space-y-5 lg:col-span-8">
            {PROTOCOL.map(({ Icon, phase, title, body }, i) => (
              <Reveal as="li" key={title} delay={i * 0.06} className="flex items-start gap-5 rounded-sr-panel border border-sr-line-light bg-white p-6">
                <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full border-2 border-sr-saffron bg-sr-mulberry text-sr-saffron">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-[12.5px] font-extrabold text-sr-gold-ink">{phase}</span>
                  <h3 className="mt-0.5 text-xl font-black text-sr-mulberry">{title}</h3>
                  <p className="mt-2 text-[15px] leading-[1.85] text-sr-ink">{body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Direct lines. */}
      <section className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <span className="text-[12.5px] font-extrabold text-sr-gold-ink">Direct Lines</span>
          <h2 className={`mt-1 ${H2}`}>Talk to the team directly.</h2>
          <div className="mt-8">
            <SrTeamRoster variant="full" locale="en" members={TEAM_MEMBERS.filter(hasDirectLine)} />
          </div>
          <p className="mt-6 text-end">
            <Link href="/team" className={textLink}>
              Meet the full team <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </p>
        </div>
      </section>

      <SrBookingCtaEn />

      {/* Clarifications. */}
      <section className={`bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <span className="text-[12.5px] font-extrabold text-sr-gold-ink">Clarifications</span>
            <h2 className={`mt-1 ${H2}`}>
              Before you <br /> apply.
            </h2>
            <p className="mt-4 max-w-md text-base leading-[1.8] text-sr-ink">We value clarity over sales. Read this to understand our engagement model.</p>
          </div>
          <div className="space-y-4">
            {CLARIFICATIONS.map((c) => (
              <div key={c.q} className="rounded-sr-panel border border-sr-line-light bg-white p-6">
                <h4 className="text-lg font-black text-sr-mulberry">{c.q}</h4>
                <p className="mt-2 text-[15px] leading-[1.85] text-sr-ink">{c.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The closing line. */}
      <section className={`bg-white py-14 text-center lg:py-20 ${BAND}`}>
        <p className="mx-auto max-w-3xl text-2xl font-black leading-[1.4] text-sr-mulberry md:text-4xl">
          &quot;We build the bridges for the <span className="underline decoration-sr-saffron decoration-4 underline-offset-8">ambitious</span> to walk
          across.&quot;
        </p>
        <p className="mt-6 text-xs font-bold text-sr-ink-muted">Ashavid Inc. • Est. 2024</p>
      </section>
    </article>
  );
}
