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
import { ArrowLeft, ArrowUpLeft, MessageCircle, Send } from 'lucide-react';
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
import SrHero from './SrHero';
import SrFolder from './SrFolder';
import SrAtlas from './SrAtlas';
import SrRule from './SrRule';

export type SrHomeArticle = {
  id: string;
  slug: string;
  title: string;
  coverImage: string | null;
  createdAt: Date;
  category: { name: string; slug?: string | null } | null;
};

const wrap = 'mx-auto max-w-[1320px] px-5 sm:px-8';
const eyebrowLight = 'text-xs font-bold text-sr-navy/70';
const eyebrowDark = 'text-xs font-bold text-sr-gold';
const h2Light = 'font-estedad text-[clamp(2rem,4.4vw,3.25rem)] font-black leading-[1.35] text-sr-navy [text-wrap:balance]';
const h2Dark = 'font-estedad text-[clamp(2rem,4.4vw,3.25rem)] font-black leading-[1.35] text-white [text-wrap:balance]';
const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';
const textLinkLight = `group inline-flex min-h-11 items-center gap-2 border-b-2 border-sr-gold pb-0.5 font-bold text-sr-navy transition-colors duration-150 hover:border-sr-navy ${focusNavy}`;
const textLinkDark = `group inline-flex min-h-11 items-center gap-2 border-b-2 border-sr-gold pb-0.5 font-bold text-white transition-colors duration-150 hover:text-sr-gold ${focusGold}`;
const arrowNudge = 'h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1';

export default function SrHome({ articles }: { articles: SrHomeArticle[] }) {
  const h = home;
  const atlas = buildAtlas();
  const quiz = assessmentCard();

  return (
    <div className="w-full bg-white font-vazir text-sr-navy">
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
            <span key={i} className="font-estedad text-2xl font-black text-sr-navy/20 md:text-3xl">
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* 3. THE FOLDER — what we do, four tabs */}
      <section aria-labelledby="sr-service-heading" className="bg-sr-mist py-20 lg:py-28">
        <div className={`${wrap} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
          <Reveal className="lg:col-span-5">
            <h2 id="sr-service-heading" className={h2Light}>
              {h.service.heading}
            </h2>
            <p className="mt-6 max-w-[46ch] text-lg leading-[1.95] text-sr-navy/80">{h.service.lead}</p>
            <Link href={h.service.cta.href} className={`mt-8 ${textLinkLight}`}>
              {h.service.cta.label}
              <ArrowLeft aria-hidden="true" className={arrowNudge} />
            </Link>
          </Reveal>
          <div className="lg:col-span-7">
            <SrFolder items={h.service.items} label={ui.folderLabel} />
          </div>
        </div>
      </section>

      {/* 4. DESTINATIONS ATLAS */}
      <section aria-labelledby="sr-paths-heading" className="bg-sr-deep py-20 text-white lg:py-28">
        <div className={wrap}>
          <Reveal className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 id="sr-paths-heading" className={h2Dark}>
              {h.paths.heading_1}
              <br />
              <span className="text-white/60">{h.paths.heading_2}</span>
            </h2>
            <p className="max-w-[46ch] leading-[1.95] text-white/75">{h.paths.sub}</p>
          </Reveal>

          <SrAtlas entries={atlas} label={ui.atlasLabel} guidePrefix={ui.guidePrefix} />

          {/* The quiz card, as a thin band under the atlas (spec §4). */}
          <Reveal className="mt-6">
            <Link
              href={quiz.href}
              className={`group flex flex-col gap-3 rounded-sr-card border border-sr-gold/40 bg-white/[0.04] p-6 transition-colors duration-150 hover:border-sr-gold hover:bg-white/[0.08] md:flex-row md:items-center md:justify-between md:gap-8 ${focusGold}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-sr-gold">{quiz.eyebrow}</p>
                <h3 className="mt-1 font-estedad text-xl font-black leading-[1.6]">{quiz.title}</h3>
                <p className="mt-1 max-w-[70ch] text-sm leading-7 text-white/75">{quiz.body}</p>
              </div>
              <span className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full bg-sr-gold px-5 text-sm font-bold text-sr-navy md:self-auto">
                {h.hero.primary.label}
                <ArrowLeft aria-hidden="true" className={arrowNudge} />
              </span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 5. STEPS — the method, with the hero roadmap folded in */}
      <section aria-labelledby="sr-method-heading" className="bg-white py-20 lg:py-28">
        <div className={wrap}>
          <Reveal className="max-w-3xl">
            <p className={eyebrowLight}>{h.method.label}</p>
            <h2 id="sr-method-heading" className={`mt-3 ${h2Light}`}>
              {h.method.heading}
            </h2>
            <p className="mt-6 text-lg leading-[1.95] text-sr-navy/80">{h.method.intro}</p>
          </Reveal>

          <div className="mt-14">
            <SrRule className="mb-8 h-[2px] w-full" />
            <ol className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {h.method.steps.map((s, i) => {
                const r = h.hero.roadmap.steps[i];
                return (
                  <Reveal key={s.title} as="li" delay={i * 0.12} className="flex flex-col rounded-sr-card border border-sr-navy/10 bg-white p-7 shadow-sm">
                    <span aria-hidden="true" className="grid h-12 w-12 place-items-center rounded-full border-2 border-sr-gold bg-white font-estedad text-lg font-black text-sr-navy">
                      {s.n}
                    </span>
                    <h3 className="mt-6 font-estedad text-2xl font-black leading-[1.5]">{s.title}</h3>
                    <p className="mt-3 leading-[1.95] text-sr-navy/80">{s.body}</p>
                    {r && (
                      <div className="mt-auto border-t border-sr-navy/10 pt-5">
                        <h4 className="mt-5 font-bold leading-7">{r.title}</h4>
                        <p className="mt-1 text-sm leading-7 text-sr-navy/75">{r.body}</p>
                        <p className="mt-3 flex items-start gap-2 text-sm font-bold leading-7 text-sr-navy">
                          <ArrowLeft aria-hidden="true" className="mt-1.5 h-4 w-4 shrink-0 text-sr-gold-dark" />
                          {r.output}
                        </p>
                      </div>
                    )}
                  </Reveal>
                );
              })}
            </ol>
          </div>

          <Reveal className="mt-10 flex flex-col gap-4 rounded-sr-card bg-sr-mist p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-estedad text-xl font-black leading-[1.6]">{h.hero.roadmap.heading}</h3>
              <p className="mt-1 text-sm leading-7 text-sr-navy/75">{h.hero.roadmap.intro}</p>
            </div>
            <Link href={h.hero.roadmap.cta.href} className={`shrink-0 ${textLinkLight}`}>
              {h.hero.roadmap.cta.label}
              <ArrowUpLeft aria-hidden="true" className="h-4 w-4" />
            </Link>
          </Reveal>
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
                  <h3 className="font-estedad text-2xl font-bold leading-[1.5] text-sr-gold">{it.title}</h3>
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

      {/* 7. TEAM — decided 13 Dec 2026: the team, not the founder (spec §4‌الف) */}
      <section aria-labelledby="sr-team-heading" className="border-t border-sr-gold/30 bg-sr-navy py-20 text-white lg:py-28">
        <div className={`${wrap} grid grid-cols-1 items-start gap-12 lg:grid-cols-12`}>
          <Reveal className="relative aspect-[4/5] overflow-hidden rounded-sr-arch lg:col-span-4">
            <Image src="/fa/img/about.webp" alt={imageAlt.about} fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />
          </Reveal>
          <div className="lg:col-span-8">
            <Reveal>
              <p className={eyebrowDark}>{teamPage.hero.eyebrow}</p>
              <h2 id="sr-team-heading" className={`mt-3 ${h2Dark}`}>
                {teamPage.hero.headline}
              </h2>
              <p className="mt-6 max-w-[62ch] text-lg leading-[1.95] text-white/80">{teamPage.hero.sub}</p>
            </Reveal>

            <Reveal delay={0.08}>
              <ul aria-label={ui.teamListLabel} className="mt-10 grid grid-cols-1 gap-x-8 border-t border-white/10 sm:grid-cols-2">
                {TEAM_MEMBERS.map((m) => (
                  <li key={m.id} className="border-b border-white/10 py-4">
                    <p className="font-estedad text-lg font-bold">{m.nameFa}</p>
                    <p className="mt-1 text-sm leading-6 text-white/75">{m.roleFa}</p>
                    {m.locationFa && <p className="mt-1 text-xs text-sr-gold">{m.locationFa}</p>}
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* The live founder note, kept word for word until Farjad approves a change (spec §4‌الف). */}
            <Reveal delay={0.12}>
              <figure className="mt-10 border-s-2 border-sr-gold ps-6">
                <blockquote>
                  <h3 className="font-estedad text-2xl font-black leading-[1.6]">«{h.founder.quote}»</h3>
                  <div className="mt-4 space-y-4 leading-[1.95] text-white/80">
                    {h.founder.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </blockquote>
                <figcaption className="mt-5">
                  <span className="font-estedad text-lg font-bold">{h.founder.name}</span>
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
        <VideoRail heading={liveHome.videos.heading} intro={liveHome.videos.intro} videos={videosById([...liveHome.videos.ids])} />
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
                        <div aria-hidden="true" className="grid h-full w-full place-items-center font-estedad text-4xl font-black text-white/20">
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
                      <h3 className="font-estedad text-xl font-bold leading-[1.6]">{post.title}</h3>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 10. FAQ — all six, two columns */}
      <section aria-labelledby="sr-faq-heading" className="bg-sr-mist py-20 lg:py-24">
        <div className={wrap}>
          <Reveal className="mb-10">
            <h2 id="sr-faq-heading" className={h2Light}>
              {liveHome.faqHeading}
            </h2>
          </Reveal>
          <Faq items={h.faqs} idPrefix="home" variant="silk" />
          <Link href={liveHome.faqAll.href} className={`mt-10 ${textLinkLight}`}>
            {liveHome.faqAll.label}
            <ArrowLeft aria-hidden="true" className={arrowNudge} />
          </Link>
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
                    <h3 className="font-estedad text-xl font-black leading-[1.6]">{c.title}</h3>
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
