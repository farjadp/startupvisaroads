'use client';
// ============================================================================
// Component: components/silk-road/guide/SrRouteAccordion.tsx
// The country overview's route accordion (spec 02 §5.3, Stitch 02 «routes»):
// one row per route, exactly one open at a time (pressing the open row keeps
// it open; spec 02 QA). The open row shows its live note,
// its figures (when the page has them) and the link to its own guide; at lg
// a preview card beside the list cross-fades to the open route (paper tab
// with the route's code, the picture when there is one).
//
// Hash-aware: /fa/usa#routes-o-1a opens that row. Closed rows use
// grid-rows-[0fr] + inert, never `hidden`, so every word stays in the HTML.
// Each row's button sits inside its h3, with aria-expanded/aria-controls.
// Reduced motion: no height or fade transition (the rows open at once).
// Every row's photo (with its live alt) is in the row's panel, so all of them
// are in the server HTML; the lg preview repeats the open one, decorative.
// ============================================================================
import React, { useEffect, useId, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { Link } from '@/navigation';
import { openIndex } from '@/lib/silk-road/specialist';
import SrLatin from './SrLatin';

export type SrRoute = {
  key: string;
  title: string;
  note?: string;
  href: string;
  /** Latin programme code for the paper tab (O-1A, SUV, BC …), when there is one. */
  code?: string | null;
  image?: { src: string; alt: string } | null;
  /** Figures from live content, label → value. */
  meta?: { label: string; value: string }[];
  /** A Latin line under the note (the province's stream name). */
  sub?: string;
  /** A short live status word (e.g. «پذیرش فعال»). */
  badge?: string;
  /** Link text (live CTA wording when the content has one). */
  cta: string;
};

const ease = 'duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none';

export default function SrRouteAccordion({ routes, idBase }: { routes: SrRoute[]; idBase: string }) {
  const uid = useId().replace(/:/g, '');
  const [open, setOpen] = useState(0);
  const keys = routes.map((r) => `${idBase}-${r.key}`);

  useEffect(() => {
    const sync = () => {
      const k = openIndex(keys, window.location.hash);
      if (k >= 0) setOpen(k);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
    // keys derive from props that do not change for a page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = routes[open] ?? routes[0];

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
      <ul className="m-0 list-none divide-y divide-sr-line-light overflow-hidden rounded-sr-panel border border-sr-line-light bg-white p-0">
        {routes.map((r, i) => {
          const on = i === open;
          const panel = `${uid}-p${i}`;
          const btn = `${uid}-b${i}`;
          return (
            <li key={r.key} id={keys[i]} className={`relative m-0 scroll-mt-40 p-0 transition-colors ${ease} ${on ? 'bg-sr-blush-tint' : ''}`}>
              {/* The open row's saffron rule on the start side. */}
              <span aria-hidden="true" className={`absolute inset-y-0 start-0 w-[3px] bg-sr-saffron transition-transform ${ease} ${on ? 'scale-y-100' : 'scale-y-0'}`} />
              {/* The h3 names the route only (live heading text); number, badge and the
                  plus sign sit beside it, outside the heading. */}
              <div className="relative flex min-h-14 items-center">
                <span aria-hidden="true" className={`pointer-events-none absolute start-5 w-6 text-xs font-black ${on ? 'text-sr-mulberry' : 'text-sr-ink-muted'}`}>
                  {String(i + 1).padStart(2, '0').replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)])}
                </span>
                <h3 className="m-0 min-w-0 flex-1">
                  <button
                    id={btn}
                    type="button"
                    aria-expanded={on}
                    aria-controls={panel}
                    onClick={() => setOpen(i)}
                    className="flex min-h-14 w-full items-center py-3 pe-14 ps-14 text-start text-base font-black leading-[1.6] text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sr-mulberry sm:pe-48"
                  >
                    <SrLatin text={r.title} />
                  </button>
                </h3>
                {r.badge && <span className="pointer-events-none absolute end-14 hidden shrink-0 rounded-full bg-sr-mulberry px-2.5 py-0.5 text-[11px] font-bold text-white sm:inline">{r.badge}</span>}
                {/* Exactly one row is open and it cannot be closed, so the open row shows
                    a still gold dot (where it is), not a × that would promise a close. */}
                <span aria-hidden="true" className={`pointer-events-none absolute end-5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-sr-mulberry ${on ? 'border-sr-saffron' : 'border-sr-line-light'}`}>
                  {on ? (
                    <span className="h-2.5 w-2.5 rounded-full bg-sr-saffron" />
                  ) : (
                    <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                      <path d="M6 1v10M1 6h10" />
                    </svg>
                  )}
                </span>
              </div>
              <div id={panel} role="region" aria-labelledby={btn} inert={!on} className={`grid transition-[grid-template-rows] ${ease} ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="overflow-hidden">
                  <div className="flex flex-col gap-3 px-5 pb-5 ps-14">
                    {r.note && (
                      <p className="m-0 text-sm leading-[1.9] text-sr-mulberry-ink">
                        <SrLatin text={r.note} />
                      </p>
                    )}
                    {/* Every row's photograph is in the server HTML with its real alt
                        (the live page has all of them); lazy, sized, shown in the open
                        row below lg. At lg the preview card shows it instead. */}
                    {r.image && (
                      <Image
                        src={r.image.src}
                        alt={r.image.alt}
                        width={640}
                        height={360}
                        loading="lazy"
                        sizes="(min-width: 1024px) 1px, 90vw"
                        className="h-32 w-full rounded-sr-row object-cover sm:h-40 lg:hidden"
                      />
                    )}
                    {r.sub && (
                      <p dir="ltr" className="m-0 text-end text-xs font-bold text-sr-ink-muted">
                        {r.sub}
                      </p>
                    )}
                    {r.meta && r.meta.length > 0 && (
                      <dl className="m-0 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2 lg:hidden">
                        {r.meta.map((m) => (
                          <div key={m.label} className="flex gap-2 text-sm">
                            <dt className="font-bold text-sr-ink-muted">{m.label}:</dt>
                            <dd className="m-0 text-sr-mulberry">
                              <SrLatin text={m.value} />
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    <Link
                      href={r.href}
                      className="group inline-flex min-h-11 w-fit items-center gap-2 text-sm font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] hover:text-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
                    >
                      <SrLatin text={r.cta} />
                      <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Preview (lg): decorative echo of the open row; its words and link are in the row itself. */}
      {active && (
        <div aria-hidden="true" className="sticky top-40 hidden pt-6 lg:block">
          <div key={active.key} className="relative rounded-sr-card border border-sr-line-light border-t-[3px] border-t-sr-saffron bg-white shadow-sr-paper motion-safe:animate-sr-panel">
            <span className="absolute -top-[25px] start-5 rounded-t-sr-tab border border-b-0 border-sr-parchment-edge bg-sr-parchment px-3 pb-0.5 pt-1 text-xs font-black text-sr-mulberry">
              <SrLatin text={active.code ?? active.title} />
            </span>
            {active.image && (
              <div className="relative h-40 overflow-hidden rounded-t-[inherit]">
                <Image src={active.image.src} alt="" fill sizes="30vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-sr-mulberry-deep/50 to-transparent" />
              </div>
            )}
            <div className="p-6">
              <p className="m-0 text-xl font-black leading-[1.5] text-sr-mulberry">
                <SrLatin text={active.title} />
              </p>
              {active.meta && active.meta.length > 0 ? (
                <dl className="m-0 mt-4 divide-y divide-sr-line-light border-y border-sr-line-light">
                  {active.meta.map((m) => (
                    <div key={m.label} className="flex items-baseline justify-between gap-4 py-2.5 text-sm">
                      <dt className="text-sr-ink-muted">{m.label}</dt>
                      <dd className="m-0 text-end font-bold text-sr-mulberry">
                        <SrLatin text={m.value} />
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                active.note && (
                  <p className="m-0 mt-2 text-sm leading-[1.9] text-sr-ink-muted">
                    <SrLatin text={active.note} />
                  </p>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
