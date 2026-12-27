'use client';

// ============================================================================
// Component: components/silk-road/idea/SrIdeaIslands.tsx
// The parts of /fa/idea-assessment with tabs: the sample answer (first /
// fuller), the tool's screens and the three versions of the form. All are ARIA
// tabs in a right-to-left list; every panel is in the server HTML, stacked in
// one grid cell so switching never changes the height.
// ============================================================================
import React, { useId, useRef, useState } from 'react';
import Image from 'next/image';
import { ideaPage } from '@/content/fa/idea-assessment';

/** Roving-focus tabs. In RTL the left arrow moves on, the right arrow goes back. */
function useTabs(count: number) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const tab = (i: number) => ({
    id: `${id}-t${i}`,
    role: 'tab' as const,
    type: 'button' as const,
    'aria-selected': active === i,
    'aria-controls': `${id}-p${i}`,
    tabIndex: active === i ? 0 : -1,
    ref: (el: HTMLButtonElement | null) => {
      refs.current[i] = el;
    },
    onClick: () => setActive(i),
    onKeyDown: (e: React.KeyboardEvent) => {
      const step = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key];
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? count - 1 : step ? (active + step + count) % count : null;
      if (next === null) return;
      e.preventDefault();
      setActive(next);
      refs.current[next]?.focus();
    },
  });
  const panel = (i: number) => ({
    id: `${id}-p${i}`,
    role: 'tabpanel' as const,
    'aria-labelledby': `${id}-t${i}`,
    className: `col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none ${active === i ? 'opacity-100' : 'invisible opacity-0'}`,
  });
  return { active, tab, panel };
}

export function SrIdeaSample() {
  const s = ideaPage.sample;
  const { active, tab, panel } = useTabs(s.versions.length);
  return (
    <div className="rounded-sr-panel border border-sr-line-light bg-white p-5 text-sr-ink sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <p className="text-[17px] font-black leading-[1.7] text-sr-mulberry sm:text-[19px]">{s.question}</p>
        <p className="mt-1 shrink-0 rounded-full bg-sr-blush px-3 py-0.5 text-xs font-bold text-sr-ink-muted">{s.note}</p>
      </div>
      <div role="tablist" aria-label={s.toggleLabel} className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-sr-blush p-1">
        {s.versions.map((v, i) => (
          <button
            key={v.key}
            {...tab(i)}
            className={`min-h-11 rounded-full px-3 text-sm font-extrabold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry ${
              active === i ? 'bg-sr-mulberry text-white' : 'text-sr-mulberry hover:bg-white'
            }`}
          >
            {v.tab}
          </button>
        ))}
      </div>
      <div className="mt-5 grid">
        {s.versions.map((v, i) => (
          <div key={v.key} {...panel(i)}>
            <p className="text-base lg:min-h-[3.8em] leading-[1.9]">{v.answer}</p>
            <div className="mt-4 border-t border-sr-line-light pt-4">
              <p className="text-sm font-black text-sr-gold-ink">{s.commentLabel}</p>
              <p className="mt-1 text-[15px] leading-[1.9] text-sr-mulberry">{v.comment}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SrIdeaDoors() {
  const d = ideaPage.doors;
  const { active, tab, panel } = useTabs(d.items.length);
  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-14">
      <div role="tablist" aria-label={d.listLabel} className="flex flex-col border-t border-sr-line-light">
        {d.items.map((it, i) => (
          <button
            key={it.key}
            {...tab(i)}
            className="group flex min-h-16 items-center gap-4 border-b border-sr-line-light py-4 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
          >
            <span aria-hidden="true" className={`size-3 shrink-0 rounded-full border-2 transition-colors duration-200 ${active === i ? 'border-sr-saffron bg-sr-saffron' : 'border-sr-control-edge bg-white group-hover:border-sr-mulberry'}`} />
            <span className={`text-lg font-black leading-[1.6] transition-colors duration-200 lg:text-[22px] ${active === i ? 'text-sr-mulberry' : 'text-sr-ink-muted group-hover:text-sr-mulberry'}`}>{it.tab}</span>
          </button>
        ))}
      </div>
      <div className="grid">
        {d.items.map((it, i) => (
          <div key={it.key} {...panel(i)}>
            <p className="text-base font-bold leading-[1.9] text-sr-gold-ink">{it.who}</p>
            <ul className="mt-2">
              {it.questions.map((q) => (
                <li key={q} className="border-b border-sr-line-light py-4 text-[17px] leading-[1.85] text-sr-ink last:border-b-0">
                  {q}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The sample report: a silent film of it, then its parts one by one. Phones get the tool's own phone layout, so the text stays readable. */
export function SrIdeaTour() {
  const t = ideaPage.tour;
  const { active, tab, panel } = useTabs(t.items.length);
  return (
    <div className="mt-8">
      <figure>
        {(['wide', 'tall'] as const).map((size) => (
          <video
            key={size}
            src={t.film[size].src}
            poster={t.film[size].poster}
            width={size === 'wide' ? 1600 : 864}
            height={size === 'wide' ? 900 : 1080}
            controls
            muted
            playsInline
            preload="none"
            aria-label={t.film.label}
            className={`h-auto w-full rounded-sr-panel bg-sr-mulberry-deep shadow-sr-panel ${size === 'wide' ? 'hidden md:block' : 'md:hidden'}`}
          />
        ))}
        <figcaption className="mt-3 text-sm leading-[1.8]">{t.film.note}</figcaption>
      </figure>
      <h3 className="mt-12 text-[22px] font-black leading-[1.5] text-sr-mulberry md:text-[26px]">{t.closer}</h3>
      <div role="tablist" aria-label={t.listLabel} className="mt-5 flex flex-wrap gap-2">
        {t.items.map((it, i) => (
          <button
            key={it.key}
            {...tab(i)}
            className={`min-h-11 rounded-full border px-5 text-[15px] font-extrabold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry ${
              active === i ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-mulberry'
            }`}
          >
            {it.tab}
          </button>
        ))}
      </div>
      <div className="mt-6 grid">
        {t.items.map((it, i) => (
          <figure key={it.key} {...panel(i)}>
            <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] lg:gap-12">
              <div className="overflow-hidden rounded-sr-panel border border-sr-line-light bg-white shadow-sr-panel">
                <Image src={it.src} alt={it.alt} width={1640} height={1200} sizes="(min-width: 1024px) 800px, 100vw" className="hidden h-auto w-full md:block" />
                <Image src={it.small} alt={it.alt} width={860} height={1040} sizes="100vw" className="h-auto w-full md:hidden" />
              </div>
              <figcaption className="text-lg font-bold leading-[1.95] text-sr-mulberry lg:text-[21px]">
                {it.text}
                <span className="mt-3 block text-[15px] font-extrabold text-sr-gold-ink">{it.plan}</span>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}
