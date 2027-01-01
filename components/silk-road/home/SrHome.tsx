// ============================================================================
// Component: components/silk-road/home/SrHome.tsx
// Website v2 (C04 Silk Road) Persian home page, behind NEXT_PUBLIC_SITE_V2.
// Spec: design/silk-road/specs/home-and-shell.md (§3 order, §4 atlas, §4‌الف
// team, §6 motion). The live page is components/fa/FaHome.tsx; every block of
// it is here — folded or re-framed, never dropped — and the three JSON-LD
// blocks are built by the same functions from the same data.
//
// Copy: content/fa/home.ts, content/fa/team.ts, content/team.ts, lib/nav.ts,
// content/fa/silk-road.ts, and content/fa/silk-road-home.ts for the wording
// changed after Farjad's review of 14 Dec 2026 (journey timeline, atlas head,
// founder note, the Iranian questions folded into the FAQ, the channels, the
// closing band). The closing band is SrHomeClosing, which the layout's
// SrCtaBand shows on / in place of the shell's gold band.
//
// locale="en" — the English v2 home (siteV2TemplateFor('en', 'home'), see
// app/[locale]/(public)/page.tsx): the same sections in the same order, with
// content/silk-road/home-en.ts for the words, lib/silk-road/atlas-en.ts for
// the atlas, English articles and dates, Latin digits and arrows that point
// right. It emits no JSON-LD of its own: the page keeps the /en home's
// WebPage + FAQPage nodes, and the visible FAQ is the same HOME_FAQ_EN. No
// video band (the channel's videos are in Persian). The Canada provinces row
// of the live English home stays, under the atlas. Persian is the default
// and its output is unchanged.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, Linkedin, MessageCircle, Send } from 'lucide-react';
import type { TeamMember } from '@/content/team';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import { faqJsonLd, faServiceJsonLd, faRoutesJsonLd } from '@/lib/fa/content';
import { faDate, isoDate } from '@/lib/fa/format';
import { faCategoryLabel } from '@/lib/fa/categories';
import { home, CONTACT } from '@/content/fa/home';
import { page as teamPage } from '@/content/fa/team';
import { TEAM_MEMBERS } from '@/content/team';
import { videosById } from '@/content/fa/videos';
import { atlasHead, channels, founderNote, homeFaqs, journey, mapBand, proof, teamPhotoAlt, videoLabels } from '@/content/fa/silk-road-home';
import { liveHome, teamActions, ui } from '@/content/fa/silk-road';
import { assessmentCard, homeAtlas } from '@/lib/silk-road/atlas';
import Reveal from '@/components/fa/motion/Reveal';
import Faq from '@/components/fa/motion/Faq';
import { srBodyClass } from '@/lib/silk-road/fonts';
import SrHero from './SrHero';
import SrAtlas from './SrAtlas';
import SrJourney from './SrJourney';
import SrProofBand from './SrProofBand';
import SrChannels from './SrChannels';
import SrVideoFeature from './SrVideoFeature';
import type { FeedVideo } from '@/lib/silk-road/youtube-feed';
import SrQuizBand from '../SrQuizBand';
import { destinationsLabels } from '@/content/fa/silk-road-labels';
import * as HOME_EN from '@/content/silk-road/home-en';
import * as HOME_RU from '@/content/silk-road/home-en.ru';
import { homeAtlasEn } from '@/lib/silk-road/atlas-en';
import { homeAtlasRu } from '@/lib/silk-road/atlas-ru';
import { SR_LTR_LEADING, srBodyClassLtr } from '../ltr-leading';
import { TEAM_RU } from '@/content/team.ru';

export type SrHomeArticle = {
  id: string;
  slug: string;
  title: string;
  coverImage: string | null;
  createdAt: Date;
  category: { name: string; slug?: string | null } | null;
};

/** The design's column: 5.5% side margins, 1180px at most. */
const wrap = 'mx-auto w-[89%] max-w-[1180px]';
const eyebrowLight = 'text-xs font-extrabold text-sr-ink-muted';
const eyebrowDark = 'text-xs font-extrabold text-sr-saffron';
const h2Light = 'text-[clamp(30px,3.6vw,46px)] font-black leading-[1.3] text-sr-mulberry [text-wrap:balance]';
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';
const textLinkLight = `group inline-flex min-h-11 items-center gap-2 border-b-2 border-sr-gold pb-0.5 font-bold text-sr-navy transition-colors duration-150 hover:border-sr-navy ${focusNavy}`;
const arrowNudge = 'h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1';
const arrowNudgeLtr = 'h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-1';
/** English dates on the journal cards: «Sep 5, 2026». */
const enDate = (d: Date, dateLocale = 'en-US') => new Date(d).toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
/** Stitch .sr-text-cta on a light ground (as in .sr-timeline-head): 14px / 700, mulberry rule. */
const textCtaLight = `group inline-flex min-h-11 items-center gap-2 border-b border-sr-mulberry px-[14px] py-2 text-sm font-bold text-sr-mulberry transition-colors duration-200 hover:border-sr-saffron ${focusNavy}`;

/**
 * A team member's mark in the team band: the real photograph when content/team.ts
 * has one, otherwise the first letter of the Persian name, both in a plain
 * rounded square with a thin gold hairline (no arches: Farjad, 14 Dec 2026).
 * Never a stock, generated or borrowed face.
 */
function TeamMark({ m, en, H = HOME_EN }: { m: TeamMember; en?: boolean; H?: typeof HOME_EN | typeof HOME_RU }) {
  const tile = 'relative size-[72px] shrink-0 overflow-hidden rounded-2xl border border-sr-saffron/60';
  const name = en ? m.name : m.nameFa;
  if (m.photo)
    return (
      <span className={`${tile} bg-sr-mulberry-deep`}>
        <Image src={m.photo} alt={en ? H.teamEn.photoAlt(m.name) : teamPhotoAlt(m.nameFa)} fill sizes="72px" className="object-cover object-top" />
      </span>
    );
  return (
    <span aria-hidden="true" className={`${tile} grid place-items-center bg-sr-mulberry-deep font-sr text-2xl font-black text-sr-saffron`}>
      {name.charAt(0)}
    </span>
  );
}

export default function SrHome({
  articles,
  videos,
  locale = 'fa',
}: {
  articles: SrHomeArticle[];
  videos?: FeedVideo[] | null;
  /** 'en': the English v2 home (content/silk-road/home-en.ts). */
  locale?: 'fa' | 'en' | 'ru';
}) {
  // ru (31 Dec 2026): the English layout with Russian words (content/silk-road/home-en.ru.ts).
  const en = locale !== 'fa';
  const ru = locale === 'ru';
  const H = ru ? HOME_RU : HOME_EN;
  const h = home;
  const atlas = ru ? homeAtlasRu() : en ? homeAtlasEn() : homeAtlas();
  const quiz = en ? H.quizBandEn.card : { ...assessmentCard(), ...mapBand };
  const Arrow = en ? ArrowRight : ArrowLeft;
  const nudgeArrow = en ? arrowNudgeLtr : arrowNudge;
  const t = {
    ticker: en ? H.tickerEn : h.ticker,
    journey: en ? H.journeyEn : journey,
    atlasHead: en ? H.atlasHeadEn : atlasHead,
    quizAction: en ? H.quizBandEn.action : h.hero.primary.label,
    team: en
      ? { eyebrow: H.teamEn.eyebrow, headline: H.teamEn.headline, sub: H.teamEn.sub, listLabel: H.teamEn.listLabel, talk: H.teamEn.talk, all: H.teamEn.all }
      : { eyebrow: teamPage.hero.eyebrow, headline: teamPage.hero.headline, sub: teamPage.hero.sub, listLabel: ui.teamListLabel, talk: teamActions.talk, all: teamActions.all },
    founder: en ? H.teamEn.founder : { ...founderNote, name: h.founder.name, role: h.founder.role },
    journal: en ? H.journalEn : { ...h.journal, cover: ui.journalCover },
    faq: en ? { heading: H.faqHeadEn.heading, all: H.faqHeadEn.all, items: H.HOME_FAQ_EN } : { heading: liveHome.faqHeading, all: liveHome.faqAll, items: homeFaqs },
    channels: en ? H.channelsEn : channels,
  };

  return (
    // English: Latin line spacing (components/silk-road/ltr-leading.ts); the Persian root is unchanged.
    <div className={en ? `w-full bg-sr-parchment text-sr-mulberry ${srBodyClassLtr} ${SR_LTR_LEADING}` : `w-full bg-sr-parchment text-sr-mulberry ${srBodyClass}`}>
      {/* English: the page emits the /en home's own WebPage + FAQPage (H.HOME_FAQ_EN). */}
      {!en && (
        <JsonLd
          data={[
            faServiceJsonLd(),
            faRoutesJsonLd(h.paths.cards.filter((c) => c.href !== '/which-path').map((c) => ({ name: c.title, path: c.href, description: c.body }))),
            // The visible FAQ below (homeFaqs): the live six, then the three Iranian questions.
            faqJsonLd(homeFaqs.map(({ q, a }) => ({ q, a }))),
          ]}
        />
      )}

      {/* 1. HERO */}
      {en ? <SrHero locale={ru ? 'ru' : 'en'} /> : <SrHero />}

      {/* 2. TICKER — the skills, a thin band under the hero (decorative, as live) */}
      <div className="overflow-hidden border-y border-sr-navy/10 bg-sr-mist py-4" dir="ltr" aria-hidden="true">
        <div className="flex animate-marquee gap-16 whitespace-nowrap hover:[animation-play-state:paused] motion-reduce:animate-none [[data-sr-motion=off]_&]:[animation-play-state:paused]">
          {[...t.ticker, ...t.ticker].map((item, i) => (
            <span key={i} className="font-sr text-2xl font-black text-sr-navy/20 md:text-3xl">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 2b. WHO WE ARE — Farjad's positioning and figures (15 Dec 2026) */}
      {en ? (
        <SrProofBand eyebrow={H.proofEn.eyebrow} heading={H.proofEn.heading} lead={H.proofEn.lead} stats={H.proofEn.stats} declined={H.proofEn.declined} numberLocale={ru ? 'ru-RU' : 'en-US'} />
      ) : (
        <SrProofBand eyebrow={proof.eyebrow} heading={proof.heading} lead={proof.lead} stats={proof.stats} declined={proof.declined} />
      )}

      {/* 3. THE JOURNEY — what we do, as five ordered stops on one road (Farjad's pick, 14 Dec 2026) */}
      <section aria-labelledby="sr-service-heading" className="border-b border-sr-line-light bg-sr-blush px-[5.5%] pb-24 pt-[88px] text-sr-mulberry">
        <div className="mx-auto max-w-[1180px]">
          <Reveal className="mb-14 flex max-w-3xl flex-col gap-[18px]">
            <h2 id="sr-service-heading" className="text-[clamp(32px,3.8vw,50px)] font-black leading-[1.28] text-sr-mulberry">
              {t.journey.heading}
            </h2>
            <p className="max-w-[62ch] text-[15px] leading-[1.9] text-sr-mulberry-ink">{t.journey.lead}</p>
          </Reveal>
          {en ? (
            <SrJourney
              steps={H.journeyEn.steps}
              labels={{ bring: H.journeyEn.bringLabel, get: H.journeyEn.getLabel, list: H.journeyEn.listLabel, stepOf: H.journeyEn.stepOf }}
              cta={H.journeyEn.cta}
              locale="en"
            />
          ) : (
            <SrJourney steps={journey.steps} labels={{ bring: journey.bringLabel, get: journey.getLabel, list: journey.listLabel, stepOf: journey.stepOf }} cta={journey.cta} />
          )}
        </div>
      </section>

      {/* 4. DESTINATIONS ATLAS (Stitch .sr-atlas) — heading, strips and quiz band share the page column */}
      <section aria-labelledby="sr-paths-heading" className="bg-sr-mulberry-deep pb-[72px] pt-[84px] text-sr-parchment">
        <div className={wrap}>
          <Reveal className="mb-10 grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <h2 id="sr-paths-heading" className="text-[clamp(32px,4vw,52px)] font-black leading-[1.3] text-sr-parchment">
              {t.atlasHead.heading_1}
              <br />
              <span className="text-white/60">{t.atlasHead.heading_2}</span>
            </h2>
            <div className="flex flex-col items-start gap-3 border-s border-sr-saffron/40 ps-6">
              <p className="max-w-[52ch] text-sm leading-[1.9] text-white/[0.82]">{t.atlasHead.sub}</p>
              {/* The atlas head's way to the full list (spec 01 §8‌ج). Persian only: /en/destinations does not exist. */}
              {!en && (
              <Link
                href="/destinations"
                className="group inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-sr-saffron underline decoration-sr-saffron/50 decoration-2 underline-offset-[6px] transition-colors duration-150 hover:text-sr-saffron-soft hover:decoration-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold"
              >
                {destinationsLabels.atlasAll}
                <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" />
              </Link>
              )}
            </div>
          </Reveal>

          {/* One slot for both languages, so the Persian tree (and its useId values) stays as it was. */}
          {en ? (
            <>
              <SrAtlas entries={atlas} label={H.atlasHeadEn.label} scrollLabels={{ back: H.atlasHeadEn.scrollBack, more: H.atlasHeadEn.scrollMore }} locale="en" />
              {/* The live English home's Canada row, its five provincial guides. */}
              <nav aria-label={H.canadaProvincesEn.ariaLabel} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
              <span className="text-xs font-extrabold text-sr-saffron">{H.canadaProvincesEn.label}</span>
              {H.canadaProvincesEn.links.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="inline-flex min-h-11 items-center font-bold text-sr-parchment underline decoration-sr-saffron/50 decoration-2 underline-offset-[6px] transition-colors duration-150 hover:text-sr-saffron hover:decoration-sr-saffron focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold"
                >
                  {p.label}
                </Link>
              ))}
              </nav>
            </>
          ) : (
            <SrAtlas entries={atlas} label={ui.atlasLabel} scrollLabels={{ back: atlasHead.scrollBack, more: atlasHead.scrollMore }} />
          )}

          {/* The quiz card, as a thin band under the atlas (spec §4). */}
          <div className="mt-7">
            {en ? <SrQuizBand card={quiz} action={t.quizAction} tone="dark" dir="ltr" /> : <SrQuizBand card={quiz} action={h.hero.primary.label} tone="dark" />}
          </div>
        </div>
      </section>

      {/* 7. TEAM — decided 13 Dec 2026: the team, not the founder (spec §4‌الف).
          No stock photo beside it (Farjad, 14 Dec 2026): the team's own faces carry the band. */}
      <section aria-labelledby="sr-team-heading" className="bg-sr-mulberry px-[5.5%] py-[92px] text-sr-parchment">
        <div className="mx-auto max-w-[1180px]">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
            <Reveal>
              <p className={eyebrowDark}>{t.team.eyebrow}</p>
              <h2 id="sr-team-heading" className="mt-2 text-[clamp(30px,3.6vw,48px)] font-black leading-[1.28] [text-wrap:balance]">
                {t.team.headline}
              </h2>
              <p className="mt-5 max-w-[52ch] text-base leading-[1.85] text-white/90">{t.team.sub}</p>
            </Reveal>

            {/* The founder note: Farjad's new line (14 Dec 2026) and the live body in plainer words. */}
            <Reveal delay={0.12}>
              <figure className="border-s-2 border-sr-gold ps-6">
                <blockquote>
                  <h3 className="font-sr text-2xl font-black leading-[1.6]">{en ? '“' : '«'}{t.founder.quote}{en ? '”' : '»'}</h3>
                  <div className="mt-4 space-y-4 leading-[1.95] text-white/80">
                    {t.founder.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </blockquote>
                <figcaption className="mt-5">
                  <span className="font-sr text-lg font-bold">{t.founder.name}</span>
                  <span className="ms-3 text-sm text-white/70">{t.founder.role}</span>
                </figcaption>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  {en ? (
                    <a href={H.teamEn.founder.linkedin.href} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 font-bold text-white transition-colors duration-150 hover:text-sr-gold ${focusGold}`}>
                      <Linkedin aria-hidden="true" className="h-4 w-4" />
                      {H.teamEn.founder.linkedin.label}
                    </a>
                  ) : (
                  <a href={h.founder.telegram} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 font-bold text-white transition-colors duration-150 hover:text-sr-gold ${focusGold}`}>
                    <Send aria-hidden="true" className="h-4 w-4" />
                    {h.founder.telegramLabel}
                  </a>
                  )}
                  <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 text-white/75 transition-colors duration-150 hover:text-sr-gold ${focusGold}`}>
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    <span dir="ltr">{CONTACT.whatsappNumber}</span>
                  </a>
                </div>
              </figure>
            </Reveal>

          </div>

          <Reveal delay={0.08}>
            <ul aria-label={t.team.listLabel} className="mt-14 grid grid-cols-1 gap-x-8 gap-y-7 border-t border-white/20 pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_MEMBERS.map((m) => (
                <li key={m.id} className="flex items-center gap-4">
                  {en ? <TeamMark m={m} en H={H} /> : <TeamMark m={m} />}
                  <div className="min-w-0">
                    <p className="mb-0.5 text-base font-black leading-[1.6] text-sr-saffron">{en ? m.name : m.nameFa}</p>
                    <p className="text-[13px] leading-[1.7] text-white/80">{ru ? (TEAM_RU[m.id]?.role ?? m.role) : en ? m.role : m.roleFa}</p>
                    {(ru ? (TEAM_RU[m.id]?.location ?? m.location) : en ? m.location : m.locationFa) && (
                      <p className="mt-0.5 text-xs text-white/60">{ru ? (TEAM_RU[m.id]?.location ?? m.location) : en ? m.location : m.locationFa}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.16} className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link href={t.team.talk.href} className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sr-gold px-7 font-bold text-sr-navy transition-colors duration-150 hover:bg-white ${focusGold}`}>
              {t.team.talk.label}
              <Arrow aria-hidden="true" className={nudgeArrow} />
            </Link>
            <Link href={t.team.all.href} className={`inline-flex min-h-12 items-center justify-center rounded-full border-2 border-white/40 px-7 font-bold text-white transition-colors duration-150 hover:border-sr-gold hover:text-sr-gold ${focusGold}`}>
              {t.team.all.label}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 8. VIDEOS — one featured, the others beside it; iframes load on click only */}
      {/* The live intro names three specific videos, so it shows only with that hand-kept list (feed unreadable). */}
      {/* English: no video band — the channel's videos are in Persian. */}
      {!en && (
        <SrVideoFeature
          feed={videos ?? null}
          fallback={videosById([...liveHome.videos.ids])}
          labels={{ ...videoLabels, heading: liveHome.videos.heading, intro: videos ? undefined : liveHome.videos.intro }}
        />
      )}

      {/* 9. JOURNAL — hidden when the database returns nothing */}
      {articles.length > 0 && (
        <section aria-labelledby="sr-journal-heading" className="bg-sr-mist py-20 lg:py-24">
          <div className={wrap}>
            <Reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className={eyebrowLight}>{t.journal.label}</p>
                <h2 id="sr-journal-heading" className={`mt-3 ${h2Light}`}>
                  {t.journal.heading_1} <span className="text-sr-navy/55">{t.journal.heading_2}</span>
                </h2>
              </div>
              <Link href="/blog" className={textLinkLight}>
                {t.journal.all}
                <Arrow aria-hidden="true" className={nudgeArrow} />
              </Link>
            </Reveal>
            {/* Journal cards (light polish, 14 Dec): one hairline frame, a 16:9 mat for the cover,
                the category chip before the date, the title clamped to three lines, and a hover that
                warms the frame and underlines the title — no shadow, no lift. */}
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {articles.map((post, i) => (
                <Reveal key={post.id} as="li" delay={i * 0.07}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-sr-navy/10 bg-white transition-colors duration-200 hover:border-sr-gold/70 ${focusNavy}`}
                  >
                    <div className={`relative aspect-[16/9] overflow-hidden border-b border-sr-navy/10 ${post.coverImage ? 'bg-sr-blush' : 'bg-sr-navy'}`}>
                      {post.coverImage ? (
                        // Covers print their own title: shown whole on a tinted mat, never cropped (QA 14 Dec).
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div aria-hidden="true" className="grid h-full w-full place-items-center font-sr text-4xl font-black text-white/20">
                          {t.journal.cover}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-6">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                        {post.category && (
                          <span className="rounded-full border border-sr-navy/15 px-2.5 py-0.5 font-bold text-sr-navy">
                            {!en && post.category.slug ? faCategoryLabel(post.category.slug, post.category.name) : post.category.name}
                          </span>
                        )}
                        <time dateTime={isoDate(post.createdAt)} className="text-sr-ink-muted">
                          {en ? enDate(post.createdAt, ru ? 'ru-RU' : 'en-US') : faDate(post.createdAt)}
                        </time>
                      </div>
                      <h3 className="line-clamp-3 font-sr text-lg font-bold leading-[1.7] text-sr-navy underline decoration-transparent decoration-2 underline-offset-[7px] transition-colors duration-200 group-hover:decoration-sr-gold lg:text-xl">
                        {post.title}
                      </h3>
                      <Arrow
                        aria-hidden="true"
                        className={`mt-auto h-4 w-4 text-sr-gold-ink transition-transform duration-150 ${en ? 'motion-safe:group-hover:translate-x-1' : 'motion-safe:group-hover:-translate-x-1'}`}
                      />
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 10. FAQ — the live six and the three Iranian questions (Stitch .sr-faq: heading column, then the list) */}
      <section aria-labelledby="sr-faq-heading" className="bg-sr-blush px-[5.5%] py-[84px] text-sr-mulberry">
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 items-start gap-12 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <Reveal className="flex flex-col items-start gap-5">
            <h2 id="sr-faq-heading" className="text-[clamp(28px,3.2vw,42px)] font-black leading-[1.3]">
              {t.faq.heading}
            </h2>
            <Link href={t.faq.all.href} className={textCtaLight}>
              {t.faq.all.label}
              <Arrow aria-hidden="true" className={nudgeArrow} />
            </Link>
          </Reveal>
          <Faq items={t.faq.items} idPrefix="home" variant="silk" />
        </div>
      </section>

      {/* 11. FIVE WAYS TO REACH US — every action on the page */}
      <section aria-labelledby="sr-channels-heading" className="bg-white px-[5.5%] py-20 lg:py-28">
        <div className="mx-auto max-w-[1180px]">
          <Reveal className="mb-12">
            <p className={eyebrowLight}>{t.channels.label}</p>
            <h2 id="sr-channels-heading" className={`mt-3 ${h2Light}`}>
              {t.channels.heading}
            </h2>
          </Reveal>
          {en ? <SrChannels items={H.channelsEn.items} locale={ru ? 'ru' : 'en'} /> : <SrChannels items={channels.items} />}
        </div>
      </section>
    </div>
  );
}
