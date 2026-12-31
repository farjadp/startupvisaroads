// ============================================================================
// Component: components/silk-road/home/SrHero.tsx
// v2 home hero, line for line from the Stitch home frame's code
// (design/silk-road/stitch/home/code.html → .sr-hero): a full-bleed photograph
// on mulberry-deep under the design's two-layer scrim, min-height 760px with
// the (transparent) header over its top, the centred core — h1 at
// clamp(46px, 6.4vw, 84px) / 900 / 1.15 with a gold middle line, the lead at
// 16px / 1.95, the saffron pill and the underlined text button — and along
// the bottom the sweeping golden flight path with its three stations and the
// pause button (SrFlightPath).
//
// SEO: the h1 is the live three-line headline with its id, unchanged. The
// roadmap heading is an h2 and its steps h3, as on the live page; the
// assessment note, positioning line, programme link and route chips stay.
// The design's kicker («دفتر کار و سفر…») has no approved copy and is left out.
// Copy: content/fa/home.ts → hero; «گفت‌وگو با تیم» → /contact and the pause
// words from content/fa/silk-road.ts.
//
// Motion is CSS for what must show without JS: the headline lines rise once
// (off under reduced motion); the photo's slow zoom loops and is paused by
// the flight path's button (data-motion on this section) and under
// prefers-reduced-motion. The travelling dot is JS (SrFlightPath).
//
// locale="en" (the English v2 home): the copy of content/silk-road/home-en.ts,
// the live English h1 on two lines (the second in gold), arrows and nudges
// that point right. The Persian markup is unchanged.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight } from 'lucide-react';
import { Link } from '@/navigation';
import { home } from '@/content/fa/home';
import { heroSecondary, imageAlt, ui } from '@/content/fa/silk-road';
import { heroIntro, heroMapNote } from '@/content/fa/silk-road-home';
import * as HOME_EN from '@/content/silk-road/home-en';
import * as HOME_RU from '@/content/silk-road/home-en.ru';
import SrFlightPath from './SrFlightPath';

const rise = 'block animate-sr-rise motion-reduce:animate-none';
/** Looping motion: runs by default, paused under reduced motion, and the pause button's choice wins either way. */
const loop =
  'motion-reduce:[animation-play-state:paused] group-data-[motion=on]/hero:![animation-play-state:running] group-data-[motion=off]/hero:![animation-play-state:paused]';
const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';
const textCta = `group inline-flex min-h-11 items-center gap-2 border-b border-sr-saffron/50 px-[14px] py-2 text-sm font-bold text-sr-parchment transition-colors duration-200 hover:text-sr-saffron ${focusGold}`;

export default function SrHero({ locale = 'fa' }: { locale?: 'fa' | 'en' | 'ru' }) {
  // ru: the English layout with Russian words (content/silk-road/home-en.ru.ts).
  const en = locale !== 'fa';
  const { heroEn, uiEn } = locale === 'ru' ? HOME_RU : HOME_EN;
  const h = en ? heroEn : { ...home.hero, note: heroMapNote, imageAlt: imageAlt.home, secondary: heroSecondary };
  const r = en ? heroEn.roadmap : home.hero.roadmap;
  const Arrow = en ? ArrowRight : ArrowLeft;
  const ArrowOut = en ? ArrowUpRight : ArrowUpLeft;
  const headingId = en ? 'home-heading' : 'fa-home-heading';
  return (
    // -mt-20 / pt-20: the fixed header (h-20) sits over the photograph, as the design's .sr-nav does.
    <section
      aria-labelledby={headingId}
      data-sr-hero=""
      className="group/hero relative isolate -mt-20 flex min-h-[760px] flex-col justify-between overflow-hidden bg-sr-mulberry-deep pt-20 text-sr-parchment"
    >
      {/* .sr-hero-bg: object-position center 42%, scale 1.03 */}
      <div className="absolute inset-0 -z-20 scale-[1.03]">
        <Image src="/fa/img/home.webp" alt={h.imageAlt} fill priority sizes="100vw" className={`object-cover object-[center_42%] animate-sr-ken ${loop}`} />
      </div>
      {/* .sr-hero-scrim */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-sr-hero-scrim" />

      {/* .sr-hero-core */}
      <div className="mx-auto flex w-full max-w-[820px] flex-col items-center gap-[18px] px-6 pb-5 pt-11 text-center">
        <h1
          id={headingId}
          className="text-[clamp(46px,6.4vw,84px)] font-black leading-[1.15] text-sr-parchment [text-shadow:0_10px_34px_theme(colors.sr.night/72%)]"
        >
          {en ? (
            // The live English h1, «Startup Visa» / «mentorship.», the second line in gold. The space keeps the two words apart in its text.
            <>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className={rise}>{heroEn.headline[0]}</span>
              </span>{' '}
              <span className="block overflow-hidden pb-[0.1em]">
                <span className={`${rise} text-sr-saffron [animation-delay:90ms]`}>{heroEn.headline[1]}</span>
              </span>
            </>
          ) : (
            <>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className={rise}>{home.hero.headline_1}</span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <span className={`${rise} text-sr-saffron [animation-delay:90ms]`}>{home.hero.headline_2}</span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <span className={`${rise} [animation-delay:180ms]`}>{home.hero.headline_3}</span>
              </span>
            </>
          )}
        </h1>
        <p className="max-w-[56ch] text-base leading-[1.95] text-white/[0.92] [text-shadow:0_2px_12px_theme(colors.sr.night/70%)]">{h.sub}</p>

        {/* .sr-hero-actions */}
        <div className="mt-[6px] flex flex-wrap items-center justify-center gap-4">
          <Link
            href={h.primary.href}
            aria-describedby="hero-assessment-note"
            className={`group inline-flex min-h-[52px] items-center gap-[10px] rounded-full bg-sr-saffron px-[30px] py-3 text-[15px] font-black text-sr-mulberry-deep shadow-[0_12px_32px_theme(colors.sr.night/45%)] transition-[transform,background-color] duration-200 ease-[ease] hover:bg-sr-saffron-soft motion-safe:hover:-translate-y-0.5 ${focusGold}`}
          >
            {h.primary.label}
            <Arrow aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link href={h.secondary.href} className={textCta}>
            {h.secondary.label}
          </Link>
        </div>
        {/* English: the positioning line runs to two lines, so the two notes stack, centred, instead of sitting off-line side by side. */}
        <div
          className={
            en
              ? 'flex flex-col items-center justify-center gap-x-4 gap-y-1 text-xs leading-[1.85] text-white/75'
              : 'flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs leading-[1.85] text-white/75'
          }
        >
          <p id="hero-assessment-note">{h.note}</p>
          <p className="max-w-[60ch]">{h.positioning}</p>
        </div>
      </div>

      {/* .sr-flight-band */}
      <div className="relative mt-3 w-full px-[5.5%] pb-7 pt-[18px]">
        <SrFlightPath
          steps={r.steps}
          labels={en ? { pause: uiEn.motionPause, resume: uiEn.motionResume } : { pause: ui.motionPause, resume: ui.motionResume }}
          {...(en ? { dir: 'ltr' as const } : {})}
          head={
            <>
              <h2 className="text-sm font-black leading-[1.6] text-sr-parchment">{r.heading}</h2>
              <p className="text-xs leading-[1.6] text-white/75">{en ? heroEn.roadmap.intro : heroIntro}</p>
            </>
          }
        />

        {/* A hairline row under the flight path: the route chips (live) and the programme link. */}
        <div className="mx-auto mt-5 flex max-w-[1180px] flex-col gap-2 border-t border-white/[0.16] pt-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <nav aria-label={h.routesLabel} className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-6">
            <p className="text-[13px] text-white/75">{h.routesLabel}</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-0">
              {h.routes.map((route) => (
                <li key={route.href}>
                  <Link
                    href={route.href}
                    className={`group inline-flex min-h-11 items-center gap-2 text-[13px] font-bold text-sr-parchment transition-colors duration-200 hover:text-sr-saffron ${focusGold}`}
                  >
                    {route.label}
                    <ArrowOut
                      aria-hidden="true"
                      className={`h-3.5 w-3.5 text-sr-saffron transition-transform duration-150 ${en ? 'motion-safe:group-hover:translate-x-0.5' : 'motion-safe:group-hover:-translate-x-0.5'} motion-safe:group-hover:-translate-y-0.5`}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href={r.cta.href} className={`${textCta} self-start lg:self-auto`}>
            {r.cta.label}
            <ArrowOut aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
