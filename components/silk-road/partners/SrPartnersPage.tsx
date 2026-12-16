// ============================================================================
// Component: components/silk-road/partners/SrPartnersPage.tsx
// Template 21, /fa/partners in v2 (spec 21; decisions of 14 Dec: one
// audience, no tabs, no form). Pale hero beside the boundary card; who it is
// for (the live «سهم شما / سهم ما» lists); the five steps as one ordered
// list; the routes with their official gates; scope; the partner calendar
// with email and Telegram; the people; the FAQ (native details, every answer
// in the HTML); the closing call. Every string is the live copy from
// content/partners.ts except the few in ./words.ts. JSON-LD stays in the
// route file.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Check, X, ArrowUpRight } from 'lucide-react';
import { Link } from '@/navigation';
import { MAIN_CONTACT } from '@/content/contact';
import { PARTNER_BOOKING_EMBED_URL, PARTNER_BOOKING_URL, type PartnerCopy } from '@/content/partners';
import { bookingLabels } from '@/content/fa/silk-road-labels';
import Reveal from '@/components/fa/motion/Reveal';
import BreathingImage from '@/components/partners/BreathingImage';
import SrIceHero from '../SrIceHero';
import SrBoundaryCard from '../SrBoundaryCard';
import SrLatin from '../guide/SrLatin';
import { goldPill, outlinePill, textLink } from '../buttons';
import { SrPartnerBooking, SrPartnerCta, SrPartnerStickyBar } from './SrPartnerIsland';
import { partnerWords as pw, partnerWordsEn } from './words';
import { SR_LTR_LEADING } from '../ltr-leading';

const H2 = 'text-[26px] font-black leading-[1.45] text-sr-mulberry md:text-[30px]';
const LEAD = 'mt-3 max-w-[62ch] text-base leading-[1.95] text-sr-ink md:text-[17px]';
const BAND = 'px-4 md:px-[5.5%]';

export default function SrPartnersPage({ copy, locale = 'fa' }: { copy: PartnerCopy; locale?: 'fa' | 'en' }) {
  const c = copy;
  // English v2 (/en/partners): same layout, left to right; the copy is content/partners.ts.
  const en = locale === 'en';
  const w = en ? partnerWordsEn : pw;
  const newWindow = en ? ` ${partnerWordsEn.newWindow}` : ' (در پنجره‌ی تازه)';
  const arrow = en ? 'h-4 w-4' : 'h-4 w-4 -scale-x-100';
  return (
    <article className={en ? `font-sr ${SR_LTR_LEADING}` : 'font-sr'}>
      <SrIceHero
        crumbs={[{ label: en ? partnerWordsEn.home : 'خانه', href: '/' }, { label: w.crumb }]}
        {...(en ? { navLabel: partnerWordsEn.breadcrumb } : {})}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">{c.eyebrow}</p>}
        title={
          <>
            {c.h1a}
            <br />
            <span className="text-sr-gold-ink">{c.h1b}</span>
          </>
        }
        titleId="pt-title"
        lead={c.lede}
        wrap="wide"
        actions={
          <>
            <SrPartnerCta label={c.ctaBook} placement="hero" locale={locale} className={goldPill} />
            <a href="#how" className={outlinePill}>
              {c.ctaHow}
            </a>
          </>
        }
        aside={<SrBoundaryCard id="pt-boundary" headingLevel="p" kicker={w.boundaryTag} title={c.scope.do.items[3] ?? c.scope.do.items[0]} locale={locale} />}
      />

      {/* Who it is for: one audience, the live two lists. */}
      <section aria-labelledby="pt-for" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <h2 id="pt-for" className="sr-only">
          {w.forHeading}
        </h2>
        <div className="mx-auto grid max-w-sr-wide gap-5 md:grid-cols-2">
          {[c.keep, c.build].map((l, k) => (
            <Reveal key={l.title} delay={k * 0.06} className={`rounded-sr-panel border p-6 md:p-7 ${k ? 'border-sr-saffron bg-sr-blush-tint' : 'border-sr-line-light bg-white'}`}>
              <h3 className="text-lg font-black text-sr-mulberry">{l.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {l.items.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px] leading-[1.9] text-sr-ink">
                    <span aria-hidden="true" className={`mt-[11px] size-2 shrink-0 rounded-full ${k ? 'bg-sr-saffron' : 'bg-sr-mulberry'}`} />
                    <span>
                      <SrLatin text={x} locale={locale} />
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works: all five steps visible, in order; lane as a pill. */}
      <section id="how" aria-labelledby="pt-how" className={`scroll-mt-28 border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="pt-how" className={H2}>
            {c.handoff.title}
          </h2>
          <p className={LEAD}>{c.handoff.intro}</p>
          <ol className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {c.handoff.steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 0.06} className="flex flex-col rounded-sr-panel border border-sr-line-light bg-white p-5">
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border-2 border-sr-saffron bg-sr-mulberry text-sm font-black text-sr-saffron">
                  {en ? String(i + 1) : (i + 1).toLocaleString('fa-IR')}
                </span>
                <h3 className="mt-3 text-base font-black leading-[1.6] text-sr-mulberry">{s.title}</h3>
                <p className="mt-1.5 flex-1 text-sm leading-[1.9] text-sr-ink">
                  <SrLatin text={s.body} locale={locale} />
                </p>
                <p className="mt-3 self-start rounded-full bg-sr-blush px-3 py-1 text-xs font-extrabold text-sr-gold-ink">
                  {s.lane === 'partner' ? c.handoff.partnerLane : s.lane === 'us' ? c.handoff.usLane : `${c.handoff.partnerLane}${en ? ' + ' : ' · '}${c.handoff.usLane}`}
                </p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Routes, each with its official gate. */}
      <section aria-labelledby="pt-routes" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="pt-routes" className={H2}>
            {c.routes.title}
          </h2>
          <p className={LEAD}>{c.routes.intro}</p>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {c.routes.items.map((r, i) => (
              <Reveal as="li" key={r.key} delay={i * 0.06} className="flex flex-col overflow-hidden rounded-sr-panel border border-sr-line-light bg-white">
                <div className="relative h-36 bg-sr-blush">
                  <Image src={r.image} alt={r.imageAlt} fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-black text-sr-mulberry">{r.name}</h3>
                  <p className="text-[13px] font-bold text-sr-ink-muted">
                    <SrLatin text={r.permit} locale={locale} />
                  </p>
                  <p className="mt-2 flex-1 text-sm leading-[1.9] text-sr-ink">
                    <SrLatin text={r.gate} locale={locale} />
                  </p>
                  <div className="mt-3 flex flex-col text-[13px]">
                    <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer" className={textLink}>
                      {c.routes.source}:&nbsp;<bdi dir="ltr">{r.sourceLabel}</bdi>
                      <span className="sr-only">{newWindow}</span>
                    </a>
                    <Link href={r.href} className={textLink}>
                      {c.routes.guide}
                      <ArrowUpRight aria-hidden="true" className={arrow} />
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl rounded-sr-row border-s-4 border-sr-saffron bg-sr-blush-tint px-4 py-3 text-[15px] leading-[1.9] text-sr-ink">
            <SrLatin text={c.routes.canada.text} locale={locale} />{' '}
            <a href={c.routes.canada.sourceUrl} target="_blank" rel="noopener noreferrer" className={textLink}>
              {c.routes.source}:&nbsp;<bdi dir="ltr">{c.routes.canada.sourceLabel}</bdi>
              <span className="sr-only">{newWindow}</span>
            </a>
          </p>
        </div>
      </section>

      {/* Scope. */}
      <section aria-labelledby="pt-scope" className={`bg-white pb-14 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="pt-scope" className={H2}>
            {c.scope.title}
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {[
              { l: c.scope.do, Icon: Check, cls: 'border-sr-saffron bg-sr-blush-tint', ic: 'text-sr-gold-ink' },
              { l: c.scope.dont, Icon: X, cls: 'border-sr-line-light bg-white', ic: 'text-sr-ink-muted' },
            ].map(({ l, Icon, cls, ic }) => (
              <div key={l.title} className={`rounded-sr-panel border p-6 ${cls}`}>
                <h3 className="text-lg font-black text-sr-mulberry">{l.title}</h3>
                <ul className="mt-3 space-y-3">
                  {l.items.map((x) => (
                    <li key={x} className="flex items-start gap-3 text-[15px] leading-[1.9] text-sr-ink">
                      <Icon aria-hidden="true" className={`mt-1 h-5 w-5 shrink-0 ${ic}`} />
                      <span>
                        <SrLatin text={x} locale={locale} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 max-w-[80ch] text-[13px] leading-[1.9] text-sr-ink-muted">
            <SrLatin text={c.disclaimer} locale={locale} />
          </p>
        </div>
      </section>

      {/* The partner calendar, behind a click, with email and Telegram. */}
      <section aria-labelledby="pt-book" className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-[860px]">
          <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{c.booking.label}</p>
          <h2 id="pt-book" className={`mt-1 ${H2}`}>
            {c.booking.title}
          </h2>
          <BreathingImage
            src="/fa/img/mentorship.webp"
            alt={c.heroImageAlt}
            sizes="(min-width: 900px) 860px, 100vw"
            className="mt-5 h-40 rounded-sr-panel bg-sr-blush md:h-52"
          />
          <div className="mt-5">
            <SrPartnerBooking
              embedUrl={PARTNER_BOOKING_EMBED_URL}
              pageUrl={PARTNER_BOOKING_URL}
              copy={{
                frameTitle: c.booking.frameTitle,
                open: c.booking.open,
                opening: en ? partnerWordsEn.opening : bookingLabels.opening,
                tag: c.booking.label,
                thirdParty: c.booking.note,
                slow: en ? partnerWordsEn.slow : bookingLabels.slow,
                newTab: c.booking.newTab,
                newWindow: en ? partnerWordsEn.newWindow : bookingLabels.newWindow,
                skipFrame: en ? partnerWordsEn.skipFrame : bookingLabels.skipFrame,
                telegram: c.booking.telegram,
              }}
              email={MAIN_CONTACT.b2bEmail}
              emailLabel={c.booking.email}
              telegramUrl={MAIN_CONTACT.telegram}
              telegramLabel={c.booking.telegram}
              telegramHandle={MAIN_CONTACT.telegramHandle}
              fallback={c.booking.fallback}
              locale={locale}
            />
          </div>
        </div>
      </section>

      {/* The people behind it. */}
      <section aria-labelledby="pt-who" className={`bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="pt-who" className={H2}>
            {c.who.title}
          </h2>
          <p className={LEAD}>{c.who.body}</p>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {c.who.people.map((p, i) => (
              <Reveal as="li" key={p.name} delay={i * 0.06} className="flex gap-4 rounded-sr-panel border border-sr-line-light bg-sr-blush-tint p-5">
                <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-sr-row bg-sr-mulberry text-xl font-black text-sr-saffron">
                  {p.name.charAt(0)}
                </span>
                <div>
                  <h3 className="text-[16.5px] font-black text-sr-mulberry">{p.name}</h3>
                  <p className="text-[13.5px] font-bold text-sr-ink-muted">{p.role}</p>
                  <p className="mt-2 text-sm leading-[1.9] text-sr-ink">
                    <SrLatin text={p.line} locale={locale} />
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
            <Link href="/team" className={textLink}>
              {c.who.teamLink}
              <ArrowUpRight aria-hidden="true" className={arrow} />
            </Link>
            <p className="text-sr-ink-muted">
              <SrLatin text={c.who.entity} locale={locale} />
            </p>
          </div>
        </div>
      </section>

      {/* FAQ: native details, every answer in the HTML (live). */}
      <section aria-labelledby="pt-faq" className={`border-t border-sr-line-light bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-[860px]">
          <h2 id="pt-faq" className={H2}>
            {c.faq.title}
          </h2>
          <div className="mt-6 flex flex-col gap-3">
            {c.faq.items.map((f) => (
              <details key={f.q} className="group rounded-sr-card border border-sr-line-light bg-sr-blush-tint px-5 open:border-sr-saffron open:bg-white">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-extrabold leading-[1.7] text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry [&::-webkit-details-marker]:hidden">
                  <SrLatin text={f.q} locale={locale} />
                  <span aria-hidden="true" className="font-sr-num text-2xl font-semibold text-sr-gold-ink transition-transform duration-150 group-open:rotate-45 motion-reduce:transition-none">
                    +
                  </span>
                </summary>
                <p className="pb-4 text-[15px] leading-[1.9] text-sr-ink">
                  <SrLatin text={f.a} locale={locale} />
                </p>
              </details>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-5 rounded-sr-ticket bg-sr-mulberry p-6 text-white md:flex-row md:items-end md:justify-between md:p-8">
            <div className="max-w-2xl">
              <h2 className="text-[24px] font-black leading-[1.5]">{c.final.title}</h2>
              <p className="mt-2 text-[15px] leading-[1.9] text-white/85">
                <SrLatin text={c.final.body} locale={locale} />
              </p>
            </div>
            <SrPartnerCta label={c.ctaBook} placement="final" locale={locale} className={`${goldPill} shrink-0 focus-visible:outline-sr-saffron`} />
          </div>
        </div>
      </section>
      <SrPartnerStickyBar label={c.sticky} heroId="pt-title" locale={locale} />
    </article>
  );
}
