// ============================================================================
// Component: components/silk-road/contact/SrContactPage.tsx
// Template 22, /fa/contact in v2 (spec 22), laid out as 22-1 (spec 22-1,
// folded in: no new route). Pale hero with the live disclaimer in the
// boundary card; the direct channels (main line featured with call and
// WhatsApp, general email, B2B email, Telegram); the route chooser
// (assessment, free session, webinar, partnership — live channel copy)
// beside the live form; the team's direct lines; the free session opens with
// our own booking's step 1 (spec 19-1). Copy is content/fa/contact.ts,
// content/fa/booking.ts, content/partners.ts and ./words.ts. Not built until
// Farjad approves the copy: 22's expect card, context list, aside FAQ,
// follow-up strip, privacy notice, message hint; 22-1's FAQ, brand panel
// and context strip.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft, CalendarDays, Clock, Mail, MapPin, MessageCircle, Phone, Send, Video } from 'lucide-react';
import { Link } from '@/navigation';
import { contact } from '@/content/fa/contact';
import { MAIN_CONTACT } from '@/content/contact';
import { hasDirectLine } from '@/content/team';
import type { TeamMember } from '@/content/team';
import type { Moment } from '@/lib/team-photos';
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
import SrPhotoStack from './SrPhotoStack';
import SrStickyBook from './SrStickyBook';
import { contactWords as cw } from './words';
import { contactJsonLd } from '@/lib/silk-road/contact-json-ld';
import { chooserOptions } from '@/lib/silk-road/contact-chooser';
import { PARTNER_COPY } from '@/content/partners';
import SrContactDesk from './SrContactDesk';

const H2 = 'text-[26px] font-black leading-[1.45] text-sr-mulberry md:text-[30px]';
const BAND = 'px-4 md:px-[5.5%]';
const FA_DIGITS = ['۱', '۲', '۳', '۴'];
const NEW_TAB = <span className="sr-only"> (در پنجره‌ی تازه)</span>;
const CARD_BASE = 'flex flex-col rounded-sr-panel border-[1.5px] p-6 transition-[border-color,background-color,box-shadow] duration-200 motion-reduce:transition-none';
const CARD_SOFT = 'border-sr-line-light bg-sr-blush-tint hover:border-sr-gold-dark hover:bg-white hover:shadow-sr-card';
const LABEL = 'text-[12.5px] font-extrabold text-sr-gold-ink';
const VALUE =
  'mt-1 self-start rounded-sm font-sr-num text-[19px] font-bold text-sr-mulberry underline decoration-sr-saffron decoration-1 underline-offset-[6px] hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';
const NAVY_PILL =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-sr-mulberry px-6 py-2 text-sm font-black text-white transition-[background-color,transform] duration-150 hover:bg-sr-mulberry-deep active:translate-y-px sm:w-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';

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


export default function SrContactPage({ moments, team }: { moments: Moment[]; team: TeamMember[] }) {
  const c = contact;
  const callPhoto = moments.find((m) => m.url.includes('call')) ?? moments[0];
  const channels = contactChannelsV2(c.channels, assessmentLabels.contactQuizFix);
  const routes = splitRoutes(ROUTE_OPTIONS);
  const byHref = (h: string) => channels.find((ch) => ch.cta.href.startsWith(h));
  const main = byHref(MAIN_CONTACT.whatsapp);
  const b2b = byHref(`mailto:${MAIN_CONTACT.b2bEmail}`);
  const tg = byHref(MAIN_CONTACT.telegram);
  const p = PARTNER_COPY.fa;
  const options = chooserOptions(channels, { title: b2b?.title ?? p.eyebrow, sub: p.eyebrow, cta: p.ctaHow });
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
        aside={<SrPhotoStack photos={moments} />}
      />

      {/* Free session, right under the hero (15 Dec 2026: the page's main job, was last). Our booking's step 1; every answer continues on /book-meeting (spec 19-1). */}
      <section id="booking" aria-labelledby="ct-booking" className={`scroll-mt-28 bg-sr-blush-tint pb-12 pt-4 lg:pb-16 ${BAND}`}>
        <div className="mx-auto grid max-w-sr-wide overflow-hidden rounded-sr-ticket border border-sr-line-light bg-white shadow-sr-card lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal className="relative flex flex-col gap-5 bg-sr-mulberry p-6 text-white md:p-8">
            <p className="inline-flex items-center gap-2 self-start rounded-full bg-sr-saffron px-3 py-1 text-[12.5px] font-black text-sr-mulberry-deep">
              <span aria-hidden="true" className="relative flex size-2"><span className="absolute inline-flex size-full rounded-full bg-sr-mulberry opacity-60 motion-safe:animate-ping" /><span className="relative inline-flex size-2 rounded-full bg-sr-mulberry" /></span>
              {cw.bookingKicker}
            </p>
            <h2 id="ct-booking" className="text-[26px] font-black leading-[1.45] md:text-[30px]">
              {c.booking.heading}
            </h2>
            <ul className="grid gap-2.5 text-[14.5px] font-bold">
              <li className="flex items-center gap-2.5"><Clock aria-hidden="true" className="h-[18px] w-[18px] text-sr-saffron" />{cw.bookingFacts[0]}</li>
              <li className="flex items-center gap-2.5"><Video aria-hidden="true" className="h-[18px] w-[18px] text-sr-saffron" />{cw.bookingFacts[1]}</li>
              <li className="flex items-center gap-2.5"><CalendarDays aria-hidden="true" className="h-[18px] w-[18px] text-sr-saffron" />{cw.bookingFacts[2]}</li>
            </ul>
            {callPhoto && (
              <figure className="relative mt-auto overflow-hidden rounded-sr-panel border-2 border-white/15">
                <div className="relative aspect-[16/9]">
                  <Image src={callPhoto.url} alt={callPhoto.caption} fill sizes="(min-width: 1024px) 420px, 90vw" className="object-cover transition-transform duration-[1200ms] ease-out hover:scale-105 motion-reduce:transition-none" unoptimized={!callPhoto.url.startsWith('/')} />
                </div>
                {callPhoto.caption && <figcaption className="bg-sr-mulberry-deep/80 px-3 py-1.5 text-[12.5px] text-white/85">{callPhoto.caption}</figcaption>}
              </figure>
            )}
            <Link href="/book-meeting" className={`${goldPill} self-start`}>
              {cw.bookingCta}
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Reveal>
          <div className="p-5 md:p-8">
            <ol aria-label={flow.railLabel} className="flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-bold text-sr-ink-muted">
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
            <p className="mt-5 text-[13px] font-extrabold text-sr-gold-ink">{flow.intake.counter(1, 3)}</p>
            <h3 id="ct-booking-q" className="mt-1 text-lg font-black text-sr-mulberry">
              {flow.intake.route}
            </h3>
            <ul aria-labelledby="ct-booking-q" className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {[...routes.top, ...routes.unsure].map((o, i) => (
                <Reveal as="li" key={o.value} delay={0.04 * i}>
                  <Link href={`/book-meeting?route=${o.value}`} className={`${CARD} ${OFF} group items-center justify-between focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry`}>
                    <span className="text-[15px] font-bold leading-[1.7] text-sr-mulberry-ink">{o.label}</span>
                    <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 text-sr-ink-muted transition-transform group-hover:-translate-x-1 motion-reduce:transition-none" />
                  </Link>
                </Reveal>
              ))}
            </ul>
            <p className="mt-4">
              <Link href="/book-meeting" className={textLink}>
                {flow.intake.moreRoutes} ({flow.intake.moreRoutesCount(routes.rest.length)})
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </Link>
            </p>
            <p className="mt-4 flex items-start gap-2 text-[13px] font-bold leading-[1.8] text-sr-mulberry-ink">
              <span aria-hidden="true" className="mt-[7px] size-2 shrink-0 rounded-full bg-sr-gold-dark" />
              {flow.notice}
            </p>
          </div>
        </div>
      </section>

      {/* 22-1: direct channels first (main line featured), then the chooser beside the form. */}
      <section aria-labelledby="ct-channels" className={`bg-sr-blush-tint pb-10 pt-9 lg:pt-5 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="ct-channels" className="mb-5 text-xl font-black text-sr-mulberry">
            {cw.directHeading}
          </h2>
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {main && (
              <Reveal as="li" className={`${CARD_BASE} border-sr-saffron bg-white md:col-span-full md:flex-row md:items-center md:justify-between md:gap-8`}>
                <div className="min-w-0 flex-1">
                  <h3 className={LABEL}>{main.title}</h3>
                  <p className="mt-1 font-sr-num text-[23px] font-bold text-sr-mulberry">
                    <bdi dir="ltr">{MAIN_CONTACT.phone}</bdi>
                  </p>
                  <p className="mt-2 text-[14.5px] leading-[1.9] text-sr-ink">
                    <SrLatin text={main.body} />
                  </p>
                </div>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row md:mt-0 md:shrink-0">
                  <a href={MAIN_CONTACT.tel} className={NAVY_PILL}>
                    <Phone aria-hidden="true" className="h-4 w-4" />
                    {cw.call}
                  </a>
                  <a href={MAIN_CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={goldPill}>
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    {cw.whatsapp}
                    {NEW_TAB}
                  </a>
                </div>
              </Reveal>
            )}
            <Reveal as="li" delay={0.05} className={`${CARD_BASE} ${CARD_SOFT}`}>
              <h3 className={LABEL}>{cw.generalEmail}</h3>
              <a href={`mailto:${MAIN_CONTACT.email}`} className={VALUE}>
                <bdi dir="ltr">{MAIN_CONTACT.email}</bdi>
              </a>
            </Reveal>
            {b2b && (
              <Reveal as="li" delay={0.1} className={`${CARD_BASE} ${CARD_SOFT}`}>
                <h3 className={LABEL}>{b2b.title}</h3>
                <a href={b2b.cta.href} className={VALUE}>
                  <bdi dir="ltr">{b2b.cta.label}</bdi>
                </a>
                <p className="mt-2 flex-1 text-[14px] leading-[1.85] text-sr-ink">
                  <SrLatin text={b2b.body} />
                </p>
                {b2b.secondary && (
                  <div className="mt-3 border-t border-sr-line-light pt-2">
                    <ChannelLink href={b2b.secondary.href} label={b2b.secondary.label} primary={false} />
                  </div>
                )}
              </Reveal>
            )}
            {tg && (
              <Reveal as="li" delay={0.15} className={`${CARD_BASE} ${CARD_SOFT} md:col-span-2 lg:col-span-1`}>
                <h3 className={LABEL}>{tg.title}</h3>
                <a href={tg.cta.href} target="_blank" rel="noopener noreferrer" className={VALUE}>
                  <bdi dir="ltr">{tg.cta.label}</bdi>
                  {NEW_TAB}
                </a>
                <p className="mt-2 flex-1 text-[14px] leading-[1.85] text-sr-ink">
                  <SrLatin text={tg.body} />
                </p>
                {tg.secondary && (
                  <div className="mt-3 border-t border-sr-line-light pt-2">
                    <ChannelLink href={tg.secondary.href} label={tg.secondary.label} primary={false} />
                  </div>
                )}
              </Reveal>
            )}
          </ul>
          <div className="mt-6">
            <SrBoundaryCard id="ct-boundary" headingLevel="p" kicker={cw.boundaryTag} title={<SrLatin text={c.disclaimer} />} />
          </div>
        </div>
      </section>

      {/* The route chooser beside the live form (spec 22-1 §5). */}
      <section id="form" aria-labelledby="ct-form" className={`scroll-mt-28 bg-white py-12 lg:py-16 ${BAND}`}>
        <SrContactDesk options={options} objectives={c.form.objectives} formHeading={c.form.heading} formBody={c.form.body} />
      </section>

      {/* Team direct lines (live). */}
      <section aria-labelledby="ct-team" className={`border-y border-sr-line-light bg-sr-blush-tint py-12 lg:py-16 ${BAND}`}>
        <div className="mx-auto max-w-sr-wide">
          <h2 id="ct-team" className={H2}>
            {c.teamSection.heading}
          </h2>
          <p className="mt-3 max-w-[62ch] text-base leading-[1.95] text-sr-ink">{c.teamSection.body}</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {team.filter(hasDirectLine).map((m, i) => (
              <Reveal as="li" key={m.id} delay={0.05 * i} className="flex flex-col justify-between gap-3 rounded-sr-panel border border-sr-line-light bg-white p-5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-sr-card motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <div className="flex items-start gap-4">
                  <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-sr-saffron bg-sr-blush text-xl font-black text-sr-mulberry">
                    {m.photo ? <Image src={m.photo} alt={m.nameFa} fill sizes="64px" className="object-cover" unoptimized={!m.photo.startsWith('/')} /> : <span aria-hidden="true">{m.nameFa.slice(0, 1)}</span>}
                  </span>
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
                </div>
                <TeamContactLinks member={m} locale="fa" tone="silk" />
              </Reveal>
            ))}
          </ul>
          <Link href="/team" className={`mt-5 ${textLink}`}>
            {c.teamSection.teamPageLink}
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <SrStickyBook label={cw.bookingCta} targetId="booking" alsoHideOn={["form"]} />
    </article>
  );
}
