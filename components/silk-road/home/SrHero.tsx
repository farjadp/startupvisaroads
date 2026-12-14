// ============================================================================
// Component: components/silk-road/home/SrHero.tsx
// v2 home hero, as the Stitch home frame draws it: a full-bleed photograph on
// navy (navy scrim, slow zoom), the headline centred in white, the sub line
// and the two buttons centred under it, and along the bottom the three
// roadmap steps as stations on a dashed gold route drawn right to left, with
// a gold dot that travels between them.
//
// SEO: the h1 is the live three-line headline with its id, unchanged. The
// roadmap heading is an h2 and its steps h3, as on the live page.
// Copy: content/fa/home.ts → hero (headline, sub, buttons, note, positioning,
// roadmap, route chips); «گفت‌وگو با تیم» → /contact and the motion toggle
// words come from content/fa/silk-road.ts.
//
// Motion is CSS only, so the h1 and the photograph are on screen without JS:
// headline lines rise once, the route draws once (one-off, off under reduced
// motion); the photo's slow zoom and the travelling dot loop and are paused
// by SrHeroMotionToggle (data-motion on this section) and start paused under
// prefers-reduced-motion.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowUpLeft, Compass, FileText, Mic } from 'lucide-react';
import { Link } from '@/navigation';
import { home } from '@/content/fa/home';
import { heroSecondary, imageAlt } from '@/content/fa/silk-road';
import SrHeroMotionToggle from './SrHeroMotionToggle';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-gold';
const rise = 'block animate-sr-rise motion-reduce:animate-none';
/** Looping motion: runs by default, paused under reduced motion, and the toggle's choice wins either way. */
const loop =
  'motion-reduce:[animation-play-state:paused] group-data-[motion=on]/hero:![animation-play-state:running] group-data-[motion=off]/hero:![animation-play-state:paused]';
const STATION_ICONS = [Compass, FileText, Mic];

export default function SrHero() {
  const h = home.hero;
  const r = h.roadmap;
  return (
    <section aria-labelledby="fa-home-heading" data-sr-hero="" className="group/hero relative isolate overflow-hidden bg-sr-navy text-white">
      <Image
        src="/fa/img/home.webp"
        alt={imageAlt.home}
        fill
        priority
        sizes="100vw"
        className={`-z-20 object-cover animate-sr-ken ${loop}`}
      />
      {/* Navy scrim: even over the photo, heavier at the bottom under the stations. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-sr-navy/75" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-sr-deep via-sr-deep/30 to-sr-navy/40" />

      <div className="mx-auto flex min-h-[calc(100svh-5rem)] max-w-[1320px] flex-col px-5 pb-8 pt-14 sm:px-8 lg:pt-20">
        {/* Headline block, centred */}
        <div className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center text-center">
          <h1 id="fa-home-heading" className="font-estedad text-[clamp(2.5rem,7vw,4.5rem)] font-black leading-[1.3] text-white">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className={rise}>{h.headline_1}</span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className={`${rise} text-sr-gold [animation-delay:90ms]`}>{h.headline_2}</span>
            </span>
            <span className="block overflow-hidden pb-[0.12em]">
              <span className={`${rise} [animation-delay:180ms]`}>{h.headline_3}</span>
            </span>
          </h1>
          <p className="mt-6 max-w-[56ch] text-base leading-[1.95] text-white/85 sm:text-lg">{h.sub}</p>
          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <Link
              href={h.primary.href}
              aria-describedby="hero-assessment-note"
              className={`group inline-flex min-h-14 items-center justify-center gap-4 rounded-full bg-sr-gold px-8 py-4 font-bold text-sr-navy transition-colors duration-150 hover:bg-white ${focusGold}`}
            >
              {h.primary.label}
              <ArrowLeft aria-hidden="true" className="h-5 w-5 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
            </Link>
            <Link
              href={heroSecondary.href}
              className={`inline-flex min-h-14 items-center justify-center rounded-full border-2 border-white/70 px-8 py-4 font-bold text-white transition-colors duration-150 hover:border-sr-gold hover:text-sr-gold ${focusGold}`}
            >
              {heroSecondary.label}
            </Link>
          </div>
          <p id="hero-assessment-note" className="mt-3 text-xs leading-6 text-white/75">
            {h.assessmentNote}
          </p>
          <p className="mt-4 max-w-[60ch] text-xs leading-6 text-white/75">{h.positioning}</p>
        </div>

        {/* Roadmap: three stations on a dashed gold route, right to left */}
        <div className="mt-14 lg:mt-16">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-estedad text-lg font-black leading-8 text-white">{r.heading}</h2>
              <p className="text-xs leading-6 text-white/75">{r.intro}</p>
            </div>
            <SrHeroMotionToggle />
          </div>

          <div className="relative">
            {/* Route line between the station centres (md+), drawn from the first station. */}
            <div aria-hidden="true" className="absolute inset-x-[16.667%] top-6 hidden md:block">
              <div className="h-0 origin-right animate-sr-route-x border-t-2 border-dashed border-sr-gold/70 motion-reduce:animate-none" />
              {/* The travelling dot: the track is the line; it rests on station 1 when paused. */}
              <div className={`absolute inset-0 animate-sr-travel ${loop}`}>
                <span className="absolute -top-[5px] right-0 h-3 w-3 translate-x-1/2 rounded-full bg-sr-gold shadow-[0_0_0_4px_rgba(201,161,91,0.25)]" />
              </div>
            </div>
            {/* Below md the route runs down the start side, through the station icons. */}
            <div aria-hidden="true" className="absolute bottom-6 start-6 top-6 border-s-2 border-dashed border-sr-gold/60 md:hidden" />

            <ol className="relative grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
              {r.steps.map((s, i) => {
                const Icon = STATION_ICONS[i] ?? Compass;
                return (
                  <li key={s.n} className="flex items-start gap-4 md:flex-col md:items-center md:text-center">
                    <span
                      aria-hidden="true"
                      className={`relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-sr-gold bg-sr-navy text-sr-gold animate-sr-fade motion-reduce:animate-none ${
                        ['[animation-delay:300ms]', '[animation-delay:800ms]', '[animation-delay:1300ms]'][i] ?? ''
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 md:mt-3">
                      <p className="text-xs font-bold text-sr-gold">{s.n}</p>
                      <h3 className="font-estedad text-lg font-black leading-8">{s.title}</h3>
                      <p className="mt-1 max-w-[34ch] text-sm leading-7 text-white/80">{s.body}</p>
                      <p className="mt-2 inline-flex items-start gap-2 text-sm font-bold leading-7 text-sr-gold">
                        <ArrowLeft aria-hidden="true" className="mt-1.5 h-4 w-4 shrink-0" />
                        {s.output}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="mt-6 flex justify-center">
            <Link href={r.cta.href} className={`group inline-flex min-h-11 items-center gap-2 border-b-2 border-sr-gold pb-0.5 text-sm font-bold text-white transition-colors duration-150 hover:text-sr-gold ${focusGold}`}>
              {r.cta.label}
              <ArrowUpLeft aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Route chips */}
        <nav aria-label={h.routesLabel} className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <p className="text-sm text-white/75">{h.routesLabel}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {h.routes.map((route) => (
              <li key={route.href}>
                <Link href={route.href} className={`group inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-bold text-white underline-offset-4 hover:text-sr-gold hover:underline ${focusGold}`}>
                  {route.label}
                  <ArrowUpLeft aria-hidden="true" className="h-3.5 w-3.5 text-sr-gold transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
