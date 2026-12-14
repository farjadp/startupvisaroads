// ============================================================================
// Component: components/silk-road/contact/SrContactPage.tsx
// Template 22, /fa/contact in v2 (spec 22). Pale hero with the live
// disclaimer in the boundary card; the six live channels as cards (channel
// ۰۴ goes to /book-meeting, as 08 set); the live form beside its live intro;
// the team's direct lines; the free session opens with our own booking's
// step 1 (its first question; each answer continues on /book-meeting with
// that answer filled in). No Google calendar on this page: the visitor
// answers our questions first, then sees our calendar (spec 19-1). Copy is
// content/fa/contact.ts, content/fa/booking.ts and ./words.ts. Not built until Farjad approves
// the copy (spec 22 §6 Missing content): the expect card, context list,
// aside FAQ, follow-up strip, privacy notice and message hint.
// ============================================================================
import React from 'react';
import { ArrowLeft, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { Link } from '@/navigation';
import { contact } from '@/content/fa/contact';
import { MAIN_CONTACT } from '@/content/contact';
import { TEAM_MEMBERS, hasDirectLine } from '@/content/team';
import { assessmentLabels } from '@/content/fa/silk-road-labels';
import { contactChannelsV2 } from '@/lib/silk-road/booking';
import { flow } from '@/content/fa/booking';
import { ROUTE_OPTIONS, splitRoutes } from '@/content/fa/booking-options';
import TeamContactLinks from '@/components/TeamContactLinks';
import JsonLd from '@/components/JsonLd';
import Reveal from '@/components/fa/motion/Reveal';
import SrIceHero from '../SrIceHero';
import SrBoundaryCard from '../SrBoundaryCard';
import { CARD, OFF } from '../SrChoiceCard';
import SrLatin from '../guide/SrLatin';
import { goldPill, outlinePill, textLink } from '../buttons';
import SrContactForm from './SrContactForm';
import { contactWords as cw } from './words';
import { contactJsonLd } from '@/lib/silk-road/contact-json-ld';

const H2 = 'text-[26px] font-black leading-[1.45] text-sr-mulberry md:text-[30px]';
const BAND = 'px-4 md:px-[5.5%]';
const FA_DIGITS = ['۱', '۲', '۳', '۴'];
const NEW_TAB = <span className="sr-only"> (در پنجره‌ی تازه)</span>;

function ChannelLink({ href, label, primary }: { href: string; label: string; primary: boolean }) {
  const cls = primary ? `${textLink} text-[15px]` : `${textLink} text-[13.5px]`;
  if (href.startsWith('mailto:'))
    return (
      <a href={href} className={cls}>
        <Mail aria-hidden="true" className="h-4 w-4" />
        <bdi dir="ltr">{label}</bdi>
      </a>
    );
  if (/^https?:/.test(href))
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {href.includes('wa.me') ? <MessageCircle aria-hidden="true" className="h-4 w-4" /> : <Send aria-hidden="true" className="h-4 w-4 -scale-x-100" />}
        <bdi dir="ltr">{label}</bdi>
        {NEW_TAB}
      </a>
    );
  if (href.startsWith('#'))
    return (
      <a href={href} className={cls}>
        {label}
        <ArrowLeft aria-hidden="true" className="h-4 w-4" />
      </a>
    );
  return (
    <Link href={href} className={cls}>
      {label}
      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
    </Link>
  );
}

export default function SrContactPage() {
  const c = contact;
  const channels = contactChannelsV2(c.channels, assessmentLabels.contactQuizFix);
  const routes = splitRoutes(ROUTE_OPTIONS);
  return (
    <article className="font-sr">
      <JsonLd data={contactJsonLd()} />
      <SrIceHero
        crumbs={[{ label: 'خانه', href: '/' }, { label: cw.crumb }]}
        badge={<p className="text-[12.5px] font-extrabold text-sr-gold-ink">{c.hero.eyebrow}</p>}
        title={c.hero.headline}
        titleId="ct-title"
        lead={c.hero.sub}
        wrap="wide"
        actions={
          <>
            <Link href="/book-meeting" className={goldPill}>
              {c.booking.heading}
            </Link>
            <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className={outlinePill}>
              <Send aria-hidden="true" className="h-4 w-4 -scale-x-100" />
              <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
              {NEW_TAB}
            </a>
          </>
        }
        aside={<SrBoundaryCard id="ct-boundary" headingLevel="p" kicker={cw.boundaryTag} title={<SrLatin text={c.disclaimer} />} />}
      />

      {/* Six ways, live order. */}
      <section aria-labelledby="ct-channels" className={`bg-sr-blush-tint pb-10 ${BAND}`}>
        <h2 id="ct-channels" className="sr-only">
          {cw.channelsHeading}
        </h2>
        <ul className="mx-auto grid max-w-sr-wide gap-4 md:grid-cols-2 lg:grid-cols-3">
          {channels.map((ch, i) => (
            <Reveal
              as="li"
              key={ch.n}
              delay={i * 0.05}
              className="flex flex-col rounded-sr-panel border-[1.5px] border-sr-line-light bg-white p-6 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-sr-gold-dark hover:shadow-sr-card motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span aria-hidden="true" className="self-start rounded-full bg-sr-mulberry px-2.5 py-0.5 text-xs font-black text-sr-saffron">
                {ch.n}
              </span>
              <h3 className="mt-3 text-lg font-black text-sr-mulberry">{ch.title}</h3>
              <p className="mt-1.5 flex-1 text-[14.5px] leading-[1.9] text-sr-ink">
                <SrLatin text={ch.body} />
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5">
                <ChannelLink href={ch.cta.href} label={ch.cta.label} primary />
                {'secondary' in ch && ch.secondary && <ChannelLink href={ch.secondary.href} label={ch.secondary.label} primary={false} />}
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* The live form, its live intro beside it. */}
      <section id="form" aria-labelledby="ct-form" className={`scroll-mt-28 bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide gap-8 lg:grid-cols-12">
          <div className="rounded-sr-ticket border border-sr-line-light bg-white p-5 shadow-sr-card md:p-8 lg:col-span-8">
            <h2 id="ct-form" className={H2}>
              {c.form.heading}
            </h2>
            <p className="mb-6 mt-2 text-[15px] leading-[1.9] text-sr-ink">{c.form.body}</p>
            <SrContactForm />
          </div>
          <aside aria-label={c.teamSection.heading} className="self-start rounded-sr-panel bg-sr-mulberry p-6 text-white lg:col-span-4">
            <p className="text-[15px] font-bold leading-[1.9]">
              <SrLatin text={c.channels[0].body} />
            </p>
            <a href={MAIN_CONTACT.telegram} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 font-extrabold text-sr-saffron underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
              <Send aria-hidden="true" className="h-4 w-4 -scale-x-100" />
              <bdi dir="ltr">{MAIN_CONTACT.telegramHandle}</bdi>
              {NEW_TAB}
            </a>
          </aside>
        </div>
      </section>

      {/* Team direct lines (live). */}
      <section aria-labelledby="ct-team" className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="ct-team" className={H2}>
            {c.teamSection.heading}
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-[1.95] text-sr-ink">{c.teamSection.body}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {TEAM_MEMBERS.filter(hasDirectLine).map((m) => (
              <li key={m.id} className="flex flex-col justify-between gap-3 rounded-sr-panel border border-sr-line-light bg-white p-5">
                <div>
                  <h3 className="text-[17px] font-black text-sr-mulberry">{m.nameFa}</h3>
                  <p className="text-[13.5px] font-bold text-sr-ink-muted">{m.roleFa}</p>
                  {m.locationFa && (
                    <p className="mt-2 flex items-center gap-2 text-[13.5px] text-sr-ink">
                      <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                      {m.locationFa}
                    </p>
                  )}
                </div>
                <TeamContactLinks member={m} locale="fa" tone="silk" />
              </li>
            ))}
          </ul>
          <Link href="/team" className={`mt-5 ${textLink}`}>
            {c.teamSection.teamPageLink}
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Free session: our booking's step 1 here; every answer continues on /book-meeting (spec 19-1). */}
      <section id="booking" aria-labelledby="ct-booking" className={`scroll-mt-28 bg-white py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-[960px]">
          <h2 id="ct-booking" className={H2}>
            {c.booking.heading}
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-[1.95] text-sr-ink">{flow.intake.lead}</p>
          <ol aria-label={flow.railLabel} className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-bold text-sr-ink-muted">
            {flow.steps.map((label, i) => (
              <li key={label} aria-current={i === 0 ? 'step' : undefined} className={`flex items-center gap-2 ${i === 0 ? 'text-sr-mulberry' : ''}`}>
                <span aria-hidden="true" className={`grid size-6 place-items-center rounded-full text-xs font-black ${i === 0 ? 'bg-sr-mulberry text-sr-saffron' : 'border border-sr-line-light'}`}>
                  {FA_DIGITS[i]}
                </span>
                <span className="sr-only">{flow.stepN(i + 1)}: </span>
                {label}
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-sr-ticket border border-sr-line-light bg-white p-5 shadow-sr-card md:p-8">
            <p className="text-[13px] font-extrabold text-sr-gold-ink">{flow.intake.counter(1, 3)}</p>
            <h3 id="ct-booking-q" className="mt-1 text-lg font-black text-sr-mulberry">
              {flow.intake.route}
            </h3>
            <ul aria-labelledby="ct-booking-q" className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {[...routes.top, ...routes.unsure].map((o) => (
                <li key={o.value}>
                  <Link href={`/book-meeting?route=${o.value}`} className={`${CARD} ${OFF} items-center justify-between focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry`}>
                    <span className="text-[15px] font-bold leading-[1.7] text-sr-mulberry-ink">{o.label}</span>
                    <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 text-sr-ink-muted" />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-4">
              <Link href="/book-meeting" className={textLink}>
                {flow.intake.moreRoutes} ({flow.intake.moreRoutesCount(routes.rest.length)})
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </Link>
            </p>
          </div>
          <p className="mt-4 flex items-start gap-2 text-[13px] font-bold leading-[1.8] text-sr-mulberry-ink">
            <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-sr-gold-dark" />
            {flow.notice}
          </p>
        </div>
      </section>
    </article>
  );
}
