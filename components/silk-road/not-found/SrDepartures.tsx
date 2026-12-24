'use client';
// ============================================================================
// Component: components/silk-road/not-found/SrDepartures.tsx
// The 404 page as an airport departures board (concept B, 24 Dec 2026).
// Row one is the page the reader asked for, cancelled. If its address is
// close to a real page (lib/not-found/closest.ts), that page is the next row,
// boarding. The rest are the site's main pages, "on time". Each cell flips
// through a few destinations before it settles (off under reduced motion).
// A blog search and the two exits sit under the board; the night airfield
// (SrSky) runs behind it.
// ============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowLeft, ArrowRight, Search } from 'lucide-react';
import { NOT_FOUND_COPY, type NfLocale } from '@/content/not-found';
import { closestPath, EN_CANDIDATES, FA_CANDIDATES } from '@/lib/not-found/closest';
import SrSky from './SrSky';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron';

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/** A board cell that flips through `pool` for `flips` turns, then shows `text`. */
function Flap({ text, pool, delay, reduced, className = '' }: { text: string; pool: string[]; delay: number; reduced: boolean; className?: string }) {
  const [shown, setShown] = useState(text);
  useEffect(() => {
    if (reduced || pool.length === 0) {
      setShown(text);
      return;
    }
    let turn = 0;
    const flips = 5 + Math.floor(delay / 120);
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      turn += 1;
      if (turn >= flips) {
        setShown(text);
        return;
      }
      setShown(pool[(turn * 7 + delay) % pool.length]);
      timer = setTimeout(tick, 90);
    };
    timer = setTimeout(tick, delay);
    return () => clearTimeout(timer);
  }, [text, pool, delay, reduced]);
  return (
    <span className={`inline-block [perspective:300px] ${className}`}>
      <span key={shown} className="inline-block motion-safe:animate-sr-flap">
        {shown}
      </span>
    </span>
  );
}

function clock(locale: NfLocale, base: Date, plusMin: number): string {
  const d = new Date(base.getTime() + plusMin * 60_000);
  return new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
}

type Row = {
  key: string;
  time: number;
  code: string;
  to: string;
  toLatin: boolean;
  gate: string;
  status: 'cancelled' | 'boarding' | 'onTime';
  href?: string;
  note?: string;
};

export default function SrDepartures({ locale }: { locale: NfLocale }) {
  const c = NOT_FOUND_COPY[locale];
  const pathname = usePathname() ?? '';
  const reduced = useReducedMotion();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);

  const rows = useMemo<Row[]>(() => {
    const prefix = `/${locale}`;
    const asked = pathname.replace(/^\/(fa|en)(?=\/|$)/, '') || '/';
    let askedText = asked;
    try {
      askedText = decodeURIComponent(asked);
    } catch {
      // keep it raw
    }
    const guess = closestPath(pathname, locale === 'fa' ? FA_CANDIDATES : EN_CANDIDATES);
    const out: Row[] = [
      { key: 'asked', time: 0, code: 'VR 404', to: askedText, toLatin: true, gate: locale === 'fa' ? '۴۰۴' : '404', status: 'cancelled', note: c.yourPage },
    ];
    if (guess && !c.flights.some((f) => f.path === guess)) {
      out.push({ key: 'guess', time: 5, code: 'VR 405', to: guess, toLatin: true, gate: locale === 'fa' ? '۲' : 'A2', status: 'boarding', href: `${prefix}${guess}`, note: c.guess });
    }
    c.flights.forEach((f, i) => {
      const isGuess = guess !== null && f.path === guess;
      out.push({
        key: f.code,
        time: 10 + i * 15,
        code: f.code,
        to: f.label,
        toLatin: false,
        gate: f.gate,
        status: isGuess ? 'boarding' : 'onTime',
        href: `${prefix}${f.path}`,
        note: isGuess ? c.guess : undefined,
      });
    });
    return out;
  }, [pathname, locale, c]);

  const statusText = { cancelled: c.cancelled, boarding: c.boarding, onTime: c.onTime };
  const statusClass = {
    cancelled: 'text-[#E8836B]',
    boarding: 'text-sr-saffron motion-safe:animate-sr-blink',
    onTime: 'text-white/70',
  };
  const Arrow = locale === 'fa' ? ArrowLeft : ArrowRight;

  return (
    <div className="relative isolate flex min-h-screen flex-col overflow-hidden bg-sr-mulberry-deep text-white">
      <title>{c.title}</title>
      <SrSky />

      <header className="relative z-10 flex items-center justify-between px-5 py-5 md:px-10">
        <a href={`/${locale}`} className={`rounded-sm ${focusRing}`}>
          <img src="/brand/visaroads-horizontal-reverse.svg" alt="VisaRoads" width={236} height={50} className="h-8 w-auto sm:h-9" />
        </a>
        {c.other && (
          <a href={c.other.href} lang="fa" dir="rtl" className={`rounded-sm text-sm text-sr-saffron-soft underline-offset-4 hover:underline ${focusRing}`}>
            {c.other.label}
          </a>
        )}
      </header>

      <main id="main-content" className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 pb-40 pt-4 md:px-8 md:pb-56 md:pt-10">
        <p className="text-sm text-sr-saffron-soft">{c.kicker}</p>
        <h1 className="mt-2 text-3xl font-black leading-tight md:text-5xl">{c.heading}</h1>
        <p className="mt-4 max-w-2xl text-base leading-8 text-white/75">{c.lede}</p>

        <div className="mt-8 overflow-hidden rounded-sr-card border border-white/10 bg-sr-mulberry-deep/95">
          <table className="w-full table-fixed border-collapse text-start">
            <caption className="sr-only">{c.caption}</caption>
            <thead>
              <tr className="bg-sr-mulberry text-xs text-sr-saffron-soft">
                <th scope="col" className="hidden w-20 px-4 py-3 text-start font-normal sm:table-cell">{c.cols.time}</th>
                <th scope="col" className="hidden w-24 px-2 py-3 text-start font-normal md:table-cell">{c.cols.flight}</th>
                <th scope="col" className="px-4 py-3 text-start font-normal">{c.cols.to}</th>
                <th scope="col" className="hidden w-20 px-2 py-3 text-start font-normal sm:table-cell">{c.cols.gate}</th>
                <th scope="col" className="w-28 px-4 py-3 text-start font-normal">{c.cols.status}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const cell = (
                  <>
                    {r.note && <span className="mb-0.5 block font-sr text-[11px] text-white/50">{r.note}</span>}
                    <span aria-hidden="true" className={`block truncate ${r.toLatin ? 'font-sr-num [direction:ltr] [unicode-bidi:isolate] text-start' : ''} ${r.status === 'cancelled' ? 'line-through decoration-[#E8836B]/70' : ''}`}>
                      <Flap text={r.to} pool={r.toLatin ? [] : c.flapPool} delay={i * 140} reduced={reduced} />
                    </span>
                    <span className="sr-only">{r.to}</span>
                  </>
                );
                return (
                  <tr key={r.key} className={`border-t border-white/10 ${r.status === 'boarding' ? 'bg-sr-saffron/10' : ''}`}>
                    <td className="hidden px-4 py-3 align-middle font-sr-num text-sm tabular-nums text-sr-saffron-soft sm:table-cell">{now ? clock(locale, now, r.time) : '--:--'}</td>
                    <td className="hidden px-2 py-3 align-middle font-sr-num text-sm [direction:ltr] text-white/70 md:table-cell">{r.code}</td>
                    <td className="px-4 py-3 align-middle text-[15px] md:text-base">
                      {r.href ? (
                        <a href={r.href} className={`group flex items-center gap-2 rounded-sm hover:text-sr-saffron-soft ${focusRing}`}>
                          <span className="min-w-0 flex-1">{cell}</span>
                          <Arrow aria-hidden="true" className="h-4 w-4 shrink-0 opacity-50 group-hover:opacity-100" />
                        </a>
                      ) : (
                        cell
                      )}
                    </td>
                    <td className="hidden px-2 py-3 align-middle text-sm text-white/70 sm:table-cell">{r.gate}</td>
                    <td className={`px-4 py-3 align-middle font-sr text-sm ${statusClass[r.status]}`}>{statusText[r.status]}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form action={`/${locale}/blog`} method="get" role="search" className="mt-8 flex max-w-xl flex-col gap-2">
          <label htmlFor="nf-q" className="text-sm text-white/75">{c.searchLabel}</label>
          <div className="flex gap-2">
            <input
              id="nf-q"
              name="q"
              type="search"
              placeholder={c.searchPlaceholder}
              className="min-w-0 flex-1 rounded-sr-card border border-white/20 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/40 focus:border-sr-saffron focus:outline-none"
            />
            <button type="submit" className={`inline-flex items-center gap-2 rounded-sr-card border border-white/25 px-4 py-3 text-sm hover:bg-white/10 ${focusRing}`}>
              <Search aria-hidden="true" className="h-4 w-4" />
              {c.searchButton}
            </button>
          </div>
        </form>

        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`/${locale}`} className={`inline-flex items-center gap-2 rounded-sr-card bg-sr-saffron px-5 py-3 font-bold text-sr-mulberry-deep hover:bg-sr-saffron-soft ${focusRing}`}>
            {c.home}
            <Arrow aria-hidden="true" className="h-4 w-4" />
          </a>
          <a href={`/${locale}/contact`} className={`inline-flex items-center rounded-sr-card border border-white/25 px-5 py-3 hover:bg-white/10 ${focusRing}`}>
            {c.contact}
          </a>
        </div>
      </main>
    </div>
  );
}
