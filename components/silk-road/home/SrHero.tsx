// ============================================================================
// Component: components/silk-road/home/SrHero.tsx
// v2 home hero. The h1 is the live three-line headline with its id, unchanged
// (SEO baseline). Copy: content/fa/home.ts → hero; the secondary button is the
// approved «گفت‌وگو با تیم» → /contact (content/fa/silk-road.ts).
//
// Motion (foundation §5, spec §6), all CSS so nothing waits for hydration:
// each headline line rises into its mask, the photograph settles from a
// slight zoom, the dashed route draws from right to left and its three gold
// stations appear in turn. motion-reduce shows the final state at once.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowUpLeft } from 'lucide-react';
import { Link } from '@/navigation';
import { home } from '@/content/fa/home';
import { heroSecondary, imageAlt } from '@/content/fa/silk-road';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-navy';
const rise = 'block animate-sr-rise motion-reduce:animate-none';
const ROUTE = 'M392 96 C 320 96, 300 30, 220 40 S 110 104, 8 30';

export default function SrHero() {
  const h = home.hero;
  return (
    <section aria-labelledby="fa-home-heading" className="bg-white">
      <div className="mx-auto max-w-[1320px] px-5 pb-10 pt-10 sm:px-8 lg:pb-14 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-7">
            <h1 id="fa-home-heading" className="font-estedad text-[clamp(2.5rem,7vw,4rem)] font-black leading-[1.35] text-sr-navy">
              <span className="block overflow-hidden pb-[0.08em]">
                <span className={rise}>{h.headline_1}</span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <span className={`${rise} [animation-delay:90ms]`}>{h.headline_2}</span>
              </span>
              <span className="block overflow-hidden pb-[0.12em]">
                <span className={`${rise} [animation-delay:180ms]`}>
                  <span className="relative isolate inline-block">
                    <span aria-hidden="true" className="absolute -inset-x-1 bottom-[0.14em] -z-10 h-[0.32em] rounded-full bg-sr-gold/60" />
                    {h.headline_3}
                  </span>
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-base leading-[1.95] text-sr-navy/80 sm:text-lg">{h.sub}</p>
            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href={h.primary.href}
                aria-describedby="hero-assessment-note"
                className={`group inline-flex min-h-14 items-center justify-center gap-4 rounded-full bg-sr-gold px-8 py-4 font-bold text-sr-navy transition-colors duration-150 hover:bg-sr-navy hover:text-white ${focusNavy}`}
              >
                {h.primary.label}
                <ArrowLeft aria-hidden="true" className="h-5 w-5 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
              </Link>
              <Link
                href={heroSecondary.href}
                className={`inline-flex min-h-14 items-center justify-center rounded-full border-2 border-sr-navy px-8 py-4 font-bold text-sr-navy transition-colors duration-150 hover:bg-sr-navy hover:text-white ${focusNavy}`}
              >
                {heroSecondary.label}
              </Link>
            </div>
            <p id="hero-assessment-note" className="mt-3 text-xs leading-6 text-sr-navy/70">
              {h.assessmentNote}
            </p>
            <p className="mt-7 max-w-[56ch] border-t border-sr-navy/15 pt-4 text-xs leading-6 text-sr-navy/75">{h.positioning}</p>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sr-arch bg-sr-navy sm:aspect-[16/11] lg:aspect-[4/5]">
              <Image
                src="/fa/img/home.webp"
                alt={imageAlt.home}
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="animate-sr-zoom object-cover motion-reduce:animate-none"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-sr-navy/70 via-sr-navy/10 to-transparent" />
              {/* The road: drawn right to left (RTL reading direction), three stations. */}
              <svg aria-hidden="true" viewBox="0 0 400 120" preserveAspectRatio="xMidYMid meet" className="absolute inset-x-6 bottom-8 h-24 w-[calc(100%-3rem)]">
                <defs>
                  <mask id="sr-hero-route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="120">
                    <path d={ROUTE} pathLength={1} fill="none" stroke="white" strokeWidth="8" strokeDasharray="1" className="animate-sr-route motion-reduce:animate-none" />
                  </mask>
                </defs>
                <path d={ROUTE} pathLength={1} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.012 0.014" mask="url(#sr-hero-route-mask)" className="text-sr-gold" />
                {[
                  { cx: 392, cy: 96, d: '[animation-delay:300ms]' },
                  { cx: 220, cy: 40, d: '[animation-delay:800ms]' },
                  { cx: 8, cy: 30, d: '[animation-delay:1300ms]' },
                ].map((s) => (
                  <circle key={s.cx} cx={s.cx} cy={s.cy} r="7" className={`origin-center fill-sr-gold [transform-box:fill-box] animate-sr-fade motion-reduce:animate-none ${s.d}`} />
                ))}
              </svg>
            </div>
          </div>
        </div>

        <nav aria-label={h.routesLabel} className="mt-12 flex flex-col gap-3 border-t border-sr-navy/15 pt-5 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
          <p className="text-sm text-sr-navy/75">{h.routesLabel}</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {h.routes.map((route) => (
              <li key={route.href}>
                <Link href={route.href} className={`group inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-bold text-sr-navy underline-offset-4 hover:underline ${focusNavy}`}>
                  {route.label}
                  <ArrowUpLeft aria-hidden="true" className="h-3.5 w-3.5 text-sr-gold-dark transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
