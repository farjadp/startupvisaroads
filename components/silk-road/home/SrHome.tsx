// ============================================================================
// Component: components/silk-road/home/SrHome.tsx
// Website v2 (C04 Silk Road) Persian home page, behind NEXT_PUBLIC_SITE_V2.
// Spec: design/silk-road/specs/home-and-shell.md (§3 order, §4 atlas, §4‌الف
// team, §6 motion). The live page is components/fa/FaHome.tsx; every block of
// it is here — folded or re-framed, never dropped — and the three JSON-LD
// blocks are built by the same functions from the same data.
//
// Copy: content/fa/home.ts, content/fa/team.ts, content/team.ts, lib/nav.ts,
// and content/fa/silk-road.ts for the few approved new strings. The gold CTA
// band that replaces the old closing line lives in the layout (SrCtaBand).
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft, MessageCircle, Send } from 'lucide-react';
import { Link } from '@/navigation';
import JsonLd from '@/components/JsonLd';
import { faqJsonLd, faServiceJsonLd, faRoutesJsonLd } from '@/lib/fa/content';
import { faDate, isoDate } from '@/lib/fa/format';
import { faCategoryLabel } from '@/lib/fa/categories';
import { home, CONTACT } from '@/content/fa/home';
import { page as teamPage } from '@/content/fa/team';
import { TEAM_MEMBERS } from '@/content/team';
import { videosById } from '@/content/fa/videos';
import { imageAlt, liveHome, teamActions, ui } from '@/content/fa/silk-road';
import { assessmentCard, buildAtlas } from '@/lib/silk-road/atlas';
import VideoRail from '@/components/fa/VideoRail';
import Reveal from '@/components/fa/motion/Reveal';
import Faq from '@/components/fa/motion/Faq';
import { srBodyClass } from '@/lib/silk-road/fonts';
import SrHero from './SrHero';
import SrFolder from './SrFolder';
import SrAtlas from './SrAtlas';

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
const h2Dark = 'text-[clamp(30px,3.6vw,46px)] font-black leading-[1.3] text-sr-parchment [text-wrap:balance]';
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';
const textLinkLight = `group inline-flex min-h-11 items-center gap-2 border-b-2 border-sr-gold pb-0.5 font-bold text-sr-navy transition-colors duration-150 hover:border-sr-navy ${focusNavy}`;
const textLinkDark = `group inline-flex min-h-11 items-center gap-2 border-b-2 border-sr-gold pb-0.5 font-bold text-white transition-colors duration-150 hover:text-sr-gold ${focusGold}`;
const arrowNudge = 'h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1';
/** Stitch .sr-text-cta on a light ground (as in .sr-timeline-head): 14px / 700, mulberry rule. */
const textCtaLight = `group inline-flex min-h-11 items-center gap-2 border-b border-sr-mulberry px-[14px] py-2 text-sm font-bold text-sr-mulberry transition-colors duration-200 hover:border-sr-saffron ${focusNavy}`;

export default function SrHome({ articles }: { articles: SrHomeArticle[] }) {
  const h = home;
  const atlas = buildAtlas();
  const quiz = assessmentCard();

  return (
    <div className={`w-full bg-sr-parchment text-sr-mulberry ${srBodyClass}`}>
      <JsonLd
        data={[
          faServiceJsonLd(),
          faRoutesJsonLd(h.paths.cards.filter((c) => c.href !== '/which-path').map((c) => ({ name: c.title, path: c.href, description: c.body }))),
          faqJsonLd(h.faqs),
        ]}
      />

      {/* 1. HERO */}
      <SrHero />

      {/* 2. TICKER — the skills, a thin band under the hero (decorative, as live) */}
      <div className="overflow-hidden border-y border-sr-navy/10 bg-sr-mist py-4" dir="ltr" aria-hidden="true">
        <div className="flex animate-marquee gap-16 whitespace-nowrap motion-reduce:animate-none">
          {[...h.ticker, ...h.ticker].map((item, i) => (
            <span key={i} className="font-sr text-2xl font-black text-sr-navy/20 md:text-3xl">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 3. THE FOLDER — what we do, four sheets (Stitch .sr-journal) */}
      <section aria-labelledby="sr-service-heading" className="overflow-x-clip border-b border-sr-line-light bg-sr-blush px-[5.5%] pb-24 pt-[88px] text-sr-mulberry">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-14 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)]">
          <Reveal className="flex flex-col gap-[18px]">
            <h2 id="sr-service-heading" className="text-[clamp(32px,3.8vw,50px)] font-black leading-[1.28] text-sr-mulberry">
              {h.service.heading}
            </h2>
            <p className="max-w-[40ch] text-[15px] leading-[1.9] text-sr-mulberry-ink">{h.service.lead}</p>
            {/* Where Stitch has its sample-output note (.sr-journal-note), the live programme link. */}
            <div className="border-t border-dashed border-sr-mulberry/[0.28] pt-[14px]">
              <Link href={h.service.cta.href} className={textCtaLight}>
                {h.service.cta.label}
                <ArrowLeft aria-hidden="true" className={arrowNudge} />
              </Link>
            </div>
          </Reveal>
          <SrFolder items={h.service.items} label={ui.folderLabel} />
        </div>
      </section>

      {/* 4. DESTINATIONS ATLAS (Stitch .sr-atlas) — the strips run edge to edge, outside the 1180 column */}
      <section aria-labelledby="sr-paths-heading" className="bg-sr-mulberry-deep pb-[72px] pt-[84px] text-sr-parchment">
        <Reveal className="mx-auto mb-9 flex max-w-[1180px] flex-wrap items-end justify-between gap-5 px-[5.5%]">
          <h2 id="sr-paths-heading" className="text-[clamp(32px,4vw,52px)] font-black leading-[1.3] text-sr-parchment">
            {h.paths.heading_1}
            <br />
            <span className="text-white/60">{h.paths.heading_2}</span>
          </h2>
          <p className="max-w-[44ch] text-sm leading-[1.85] text-white/[0.82]">{h.paths.sub}</p>
        </Reveal>

        <SrAtlas entries={atlas} label={ui.atlasLabel} guidePrefix={ui.guidePrefix} />

        {/* The quiz card, as a thin band under the atlas (spec §4). */}
        <div className="mx-auto mt-7 max-w-[1180px] px-[5.5%]">
          <Reveal>
            <Link
              href={quiz.href}
              className={`group flex flex-col gap-3 rounded-sr-strip border border-sr-saffron/45 bg-sr-night/[0.65] p-6 transition-colors duration-200 hover:border-sr-saffron md:flex-row md:items-center md:justify-between md:gap-8 ${focusGold}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-sr-saffron">{quiz.eyebrow}</p>
                <h3 className="mt-1 text-xl font-black leading-[1.6]">{quiz.title}</h3>
                <p className="mt-1 max-w-[70ch] text-sm leading-[1.85] text-white/[0.82]">{quiz.body}</p>
              </div>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-sr-saffron px-[18px] text-[13px] font-black text-sr-mulberry-deep transition-colors duration-200 group-hover:bg-sr-saffron-soft md:self-auto">
                {h.hero.primary.label}
                <ArrowLeft aria-hidden="true" className={arrowNudge} />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 5. STEPS — the method (Stitch .sr-timeline): a mulberry rule, Fraunces numerals with a saffron line */}
      <section aria-labelledby="sr-method-heading" className="border-b border-sr-line-light bg-sr-parchment px-[5.5%] py-[88px] text-sr-mulberry">
        <div className="mx-auto max-w-[1180px]">
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className={eyebrowLight}>{h.method.label}</p>
              <h2 id="sr-method-heading" className="text-[clamp(30px,3.6vw,46px)] font-black leading-[1.3]">
                {h.method.heading}
              </h2>
              <p className="mt-4 max-w-[60ch] text-[15px] leading-[1.85] text-sr-mulberry-ink">{h.method.intro}</p>
            </div>
          </Reveal>
          <ol className="grid grid-cols-1 gap-7 border-t-2 border-sr-mulberry pt-7 md:grid-cols-3">
            {h.method.steps.map((s, i) => (
              <Reveal key={s.title} as="li" delay={i * 0.12} className="flex flex-col gap-[10px]">
                <span aria-hidden="true" className="inline-flex items-center gap-[10px] font-sr-num text-[40px] font-extrabold leading-none text-sr-mulberry after:h-[2px] after:flex-1 after:bg-sr-saffron after:content-['']">
                  {s.n}
                </span>
                <h3 className="text-[19px] font-black leading-[1.6]">{s.title}</h3>
                <p className="text-sm leading-[1.85] text-sr-ink-muted">{s.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. FOR IRANIAN APPLICANTS — the site's own content, navy band */}
      <section aria-labelledby="sr-iranian-heading" className="bg-sr-deep py-20 text-white lg:py-28">
        <div className={`${wrap} grid grid-cols-1 items-start gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <Reveal>
              <p className={eyebrowDark}>{h.iranian.label}</p>
              <h2 id="sr-iranian-heading" className={`mt-3 max-w-[20ch] ${h2Dark}`}>
                {h.iranian.heading}
              </h2>
            </Reveal>
            <div className="mt-12 space-y-10">
              {h.iranian.items.map((it, i) => (
                <Reveal key={it.title} delay={i * 0.08} className="border-s-2 border-sr-gold ps-6">
                  <h3 className="font-sr text-2xl font-bold leading-[1.5] text-sr-gold">{it.title}</h3>
                  <p className="mt-3 max-w-[60ch] leading-[1.95] text-white/80">{it.body}</p>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <Link href={h.iranian.cta.href} className={`mt-12 ${textLinkDark}`}>
                {h.iranian.cta.label}
                <ArrowLeft aria-hidden="true" className={arrowNudge} />
              </Link>
            </Reveal>
          </div>
          <Reveal className="relative hidden aspect-[4/5] overflow-hidden rounded-sr-arch lg:col-span-5 lg:block">
            <Image src="/fa/img/which-path.webp" alt={imageAlt.whichPath} fill sizes="40vw" className="object-cover" />
          </Reveal>
        </div>
      </section>

      {/* 7. TEAM — decided 13 Dec 2026: the team, not the founder (spec §4‌الف). Stitch .sr-team with the arch frame. */}
      <section aria-labelledby="sr-team-heading" className="bg-sr-mulberry px-[5.5%] py-[92px] text-sr-parchment">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {/* .sr-arch-frame: the gold outline sits 14px up and to the right of the photo. */}
          <Reveal className="relative mx-auto w-full max-w-[440px] pr-[14px] pt-[14px]">
            <span aria-hidden="true" className="pointer-events-none absolute bottom-[14px] left-[14px] right-0 top-0 rounded-sr-arch border-2 border-sr-saffron" />
            <div className="relative z-[1] h-[440px] w-full overflow-hidden rounded-sr-arch">
              <Image src="/fa/img/about.webp" alt={imageAlt.about} fill sizes="(min-width: 1024px) 440px, 100vw" className="object-cover" />
            </div>
          </Reveal>
          <div className="flex flex-col gap-5">
            <Reveal>
              <p className={eyebrowDark}>{teamPage.hero.eyebrow}</p>
              <h2 id="sr-team-heading" className="mt-2 text-[clamp(30px,3.6vw,48px)] font-black leading-[1.28]">
                {teamPage.hero.headline}
              </h2>
              <p className="mt-5 max-w-[52ch] text-base leading-[1.85] text-white/90">{teamPage.hero.sub}</p>
            </Reveal>

            <Reveal delay={0.08}>
              <ul aria-label={ui.teamListLabel} className="mt-[10px] grid grid-cols-1 gap-6 border-t border-white/20 pt-[22px] sm:grid-cols-2">
                {TEAM_MEMBERS.map((m) => (
                  <li key={m.id}>
                    <p className="mb-1 text-base font-black leading-[1.6] text-sr-saffron">{m.nameFa}</p>
                    <p className="text-[13px] leading-[1.7] text-white/80">{m.roleFa}</p>
                    {m.locationFa && <p className="mt-0.5 text-xs text-white/60">{m.locationFa}</p>}
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* The live founder note, kept word for word until Farjad approves a change (spec §4‌الف). */}
            <Reveal delay={0.12}>
              <figure className="mt-10 border-s-2 border-sr-gold ps-6">
                <blockquote>
                  <h3 className="font-sr text-2xl font-black leading-[1.6]">«{h.founder.quote}»</h3>
                  <div className="mt-4 space-y-4 leading-[1.95] text-white/80">
                    {h.founder.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </blockquote>
                <figcaption className="mt-5">
                  <span className="font-sr text-lg font-bold">{h.founder.name}</span>
                  <span className="ms-3 text-sm text-white/70">{h.founder.role}</span>
                </figcaption>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <a href={h.founder.telegram} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 font-bold text-white transition-colors duration-150 hover:text-sr-gold ${focusGold}`}>
                    <Send aria-hidden="true" className="h-4 w-4" />
                    {h.founder.telegramLabel}
                  </a>
                  <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center gap-2 text-white/75 transition-colors duration-150 hover:text-sr-gold ${focusGold}`}>
                    <MessageCircle aria-hidden="true" className="h-4 w-4" />
                    <span dir="ltr">{CONTACT.whatsappNumber}</span>
                  </a>
                </div>
              </figure>
            </Reveal>

            <Reveal delay={0.16} className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href={teamActions.talk.href} className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-sr-gold px-7 font-bold text-sr-navy transition-colors duration-150 hover:bg-white ${focusGold}`}>
                {teamActions.talk.label}
                <ArrowLeft aria-hidden="true" className={arrowNudge} />
              </Link>
              <Link href={teamActions.all.href} className={`inline-flex min-h-12 items-center justify-center rounded-full border-2 border-white/40 px-7 font-bold text-white transition-colors duration-150 hover:border-sr-gold hover:text-sr-gold ${focusGold}`}>
                {teamActions.all.label}
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. VIDEOS */}
      <div className={wrap}>
        <VideoRail heading={liveHome.videos.heading} intro={liveHome.videos.intro} videos={videosById([...liveHome.videos.ids])} variant="silk" />
      </div>

      {/* 9. JOURNAL — hidden when the database returns nothing */}
      {articles.length > 0 && (
        <section aria-labelledby="sr-journal-heading" className="bg-sr-mist py-20 lg:py-24">
          <div className={wrap}>
            <Reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className={eyebrowLight}>{h.journal.label}</p>
                <h2 id="sr-journal-heading" className={`mt-3 ${h2Light}`}>
                  {h.journal.heading_1} <span className="text-sr-navy/55">{h.journal.heading_2}</span>
                </h2>
              </div>
              <Link href="/blog" className={textLinkLight}>
                {h.journal.all}
                <ArrowLeft aria-hidden="true" className={arrowNudge} />
              </Link>
            </Reveal>
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {articles.map((post, i) => (
                <Reveal key={post.id} as="li" delay={i * 0.07}>
                  <Link href={`/blog/${post.slug}`} className={`group flex h-full flex-col overflow-hidden rounded-sr-card bg-white shadow-sm transition-shadow duration-150 hover:shadow-md ${focusNavy}`}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-sr-navy">
                      {post.coverImage ? (
                        <Image
                          src={post.coverImage}
                          alt={post.title}
                          fill
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-safe:group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div aria-hidden="true" className="grid h-full w-full place-items-center font-sr text-4xl font-black text-white/20">
                          {ui.journalCover}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="mb-3 flex items-center gap-3 text-xs text-sr-navy/70">
                        {post.category && (
                          <span className="rounded-full bg-sr-mist px-2.5 py-0.5 text-sr-navy">
                            {post.category.slug ? faCategoryLabel(post.category.slug, post.category.name) : post.category.name}
                          </span>
                        )}
                        <time dateTime={isoDate(post.createdAt)}>{faDate(post.createdAt)}</time>
                      </div>
                      <h3 className="font-sr text-xl font-bold leading-[1.6]">{post.title}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 10. FAQ — all six (Stitch .sr-faq: heading column, then the list) */}
      <section aria-labelledby="sr-faq-heading" className="bg-sr-blush px-[5.5%] py-[84px] text-sr-mulberry">
        <div className="mx-auto grid max-w-[1040px] grid-cols-1 items-start gap-12 md:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
          <Reveal className="flex flex-col items-start gap-5">
            <h2 id="sr-faq-heading" className="text-[clamp(28px,3.2vw,42px)] font-black leading-[1.3]">
              {liveHome.faqHeading}
            </h2>
            <Link href={liveHome.faqAll.href} className={textCtaLight}>
              {liveHome.faqAll.label}
              <ArrowLeft aria-hidden="true" className={arrowNudge} />
            </Link>
          </Reveal>
          <Faq items={h.faqs} idPrefix="home" variant="silk" />
        </div>
      </section>

      {/* 11. FIVE WAYS TO REACH US — every action on the page */}
      <section aria-labelledby="sr-channels-heading" className="bg-white py-20 lg:py-28">
        <div className={wrap}>
          <Reveal className="mb-12">
            <p className={eyebrowLight}>{h.channels.label}</p>
            <h2 id="sr-channels-heading" className={`mt-3 ${h2Light}`}>
              {h.channels.heading}
            </h2>
          </Reveal>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {h.channels.items.map((c, i) => {
              const inner = (
                <>
                  <div>
                    <h3 className="font-sr text-xl font-black leading-[1.6]">{c.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-sr-navy/75">{c.body}</p>
                  </div>
                  <span className="mt-8 inline-flex items-center gap-2 border-b-2 border-sr-gold pb-0.5 text-sm font-bold" dir="auto">
                    {c.cta.label}
                    <ArrowLeft aria-hidden="true" className={arrowNudge} />
                  </span>
                </>
              );
              const cls = `group flex h-full min-h-[14rem] flex-col justify-between rounded-sr-card border border-sr-navy/10 bg-sr-mist p-6 transition-colors duration-150 hover:border-sr-gold hover:bg-white ${focusNavy}`;
              return (
                <Reveal key={c.title} as="li" delay={i * 0.05}>
                  {c.external ? (
                    <a href={c.cta.href} target="_blank" rel="noopener noreferrer" className={cls}>
                      {inner}
                    </a>
                  ) : (
                    <Link href={c.cta.href} className={cls}>
                      {inner}
                    </Link>
                  )}
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>
    </div>
  );
}
