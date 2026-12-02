'use client';
// ============================================================================
// components/pnp/fges/PointsCalculator.tsx
// Alberta's 200-point grid for the Foreign Graduate Entrepreneur Stream, as
// something a reader can fill in. The sums live in lib/fges/points.ts.
// The ring shows each section as an arc as long as its share of the 200:
// dark for what the person already has, red for what they would be promising
// (investment, hiring). State stays in this component; nothing is stored.
// ============================================================================
import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { Link } from '@/navigation';
import { type Lang, display, eyebrow, num, text } from '@/components/guide/visual/kit';
import { withLeadSource } from '@/lib/lead-source';
import {
  BUSINESS, CLB, DEGREE, EMPTY, EXPERIENCE, EXTRA, INVEST, JOBS, MAX_TOTAL, MINIMUM_TOTAL, OWNER, PLAN, PROMISES, RECENT, SECTIONS, SECTION_MAX, STEM,
  hints, score, type Answers, type Section,
} from '@/lib/fges/points';
import { Bar, Chips, Tick } from './ui';
import { COPY } from './calculator-copy';

const R = 52;
const CIRC = 2 * Math.PI * R;
const GAP = 3;

/** Start of each section's arc along the ring. */
const STARTS = SECTIONS.reduce<Record<string, number>>((acc, s, i) => {
  acc[s] = i === 0 ? 0 : acc[SECTIONS[i - 1]] + (SECTION_MAX[SECTIONS[i - 1]] / MAX_TOTAL) * CIRC;
  return acc;
}, {});

function Ring({ sections }: { sections: Record<Section, number> }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full -rotate-90 rtl:-scale-y-100">
      {SECTIONS.map((s) => {
        const len = (SECTION_MAX[s] / MAX_TOTAL) * CIRC - GAP;
        const fill = (sections[s] / SECTION_MAX[s]) * len;
        return (
          <g key={s} fill="none" strokeWidth="9">
            <circle cx="60" cy="60" r={R} className="stroke-[#1a1a1a]/10" strokeDasharray={`${len} ${CIRC}`} strokeDashoffset={-STARTS[s]} />
            <circle
              cx="60" cy="60" r={R}
              strokeDasharray={`${fill} ${CIRC}`}
              strokeDashoffset={-STARTS[s]}
              className={`motion-safe:transition-[stroke-dasharray] motion-safe:duration-500 ${PROMISES.includes(s) ? 'stroke-[var(--ra)]' : 'stroke-[var(--rp)]'}`}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function PointsCalculator({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [a, setA] = useState<Answers>(EMPTY);
  const set = (patch: Partial<Answers>) => setA((p) => ({ ...p, ...patch }));
  const s = useMemo(() => score(a), [a]);
  const up = useMemo(() => hints(a), [a]);
  const n = (x: number) => num(x, lang);
  const pts = (x: number) => (lang === 'fa' ? `${n(x)} امتیاز` : `${x} pts`);
  /** Chip options from a points table; labels are keyed, or listed in the table's order. */
  const opts = <T extends Record<string, number>>(table: T, labels: { [K in keyof T]: string } | readonly string[]) =>
    (Object.keys(table) as (keyof T & string)[]).map((value, i) => ({
      value,
      label: Array.isArray(labels) ? (labels as readonly string[])[i] : (labels as { [K in keyof T]: string })[value],
      points: pts(table[value]),
    }));

  const below: Section[] = [
    a.clb === 'below' && 'language',
    a.degree === 'none' && 'education',
    a.experience === 'less' && 'experience',
    a.plan === false && 'plan',
    a.invest === 'i0' && 'invest',
  ].filter((x): x is Section => !!x);

  const Arrow = lang === 'fa' ? ArrowLeft : ArrowRight;
  const sep = lang === 'fa' ? '، ' : ', ';
  const belowText = below.length > 0 ? `${t.belowShort} ${below.map((k) => t.names[k]).join(sep)}` : '';
  const block = 'border-t border-[#1a1a1a]/15 py-6 first:border-t-0 first:pt-0 last:pb-0';

  return (
    <div role="group" aria-label={t.region} id="points" className={`relative scroll-mt-28 ${text(lang)}`}>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-[#1a1a1a]/15 bg-white p-5 md:p-7">
          <div className={block}>
            <Chips name="fges-area" legend={t.area} help={t.areaHelp} value={a.area} onChange={(area) => set({ area })}
              options={(['urban', 'regional'] as const).map((value) => ({ value, label: t.areas[value] }))} />
          </div>
          <div className={block}>
            <Chips name="fges-clb" legend={t.clb} help={t.clbHelp} value={a.clb} onChange={(clb) => set({ clb })} options={opts(CLB, t.clbOpts)} />
          </div>
          <div className={block}>
            <Chips name="fges-degree" legend={t.degree} help={t.degreeHelp} value={a.degree} onChange={(degree) => set({ degree })} options={opts(DEGREE, t.degreeOpts)} />
            <div className="mt-3">
              {([['recent', RECENT], ['stem', STEM], ['business', BUSINESS]] as const).map(([k, p]) => (
                <Tick key={k} label={t[k]} points={`+${n(p)}`} checked={a[k] && !!a.degree && a.degree !== 'none'} disabled={!a.degree || a.degree === 'none'} onChange={(v) => set({ [k]: v })} />
              ))}
            </div>
          </div>
          <div className={block}>
            <Chips name="fges-exp" legend={t.exp} help={t.expHelp} value={a.experience} onChange={(experience) => set({ experience })} options={opts(EXPERIENCE, t.expOpts)} />
            <div className="mt-3">
              <Tick label={t.owner} points={`+${n(OWNER)}`} checked={a.owner && !!a.experience && a.experience !== 'less'} disabled={!a.experience || a.experience === 'less'} onChange={(owner) => set({ owner })} />
            </div>
          </div>
          <div className={block}>
            <Chips name="fges-plan" legend={t.plan} help={t.planHelp} value={a.plan === null ? null : a.plan ? 'yes' : 'no'} onChange={(v) => set({ plan: v === 'yes' })}
              options={[{ value: 'yes', label: t.planOpts.yes, points: pts(PLAN) }, { value: 'no', label: t.planOpts.no, points: pts(0) }]} />
          </div>
          <div className={block}>
            <Chips name="fges-invest" legend={t.invest} help={t.investHelp} value={a.invest} onChange={(invest) => set({ invest })} options={opts(INVEST, t.investOpts[a.area])} />
          </div>
          <div className={block}>
            <Chips name="fges-extra" legend={t.extra} value={a.extra} onChange={(extra) => set({ extra })} options={opts(EXTRA, t.extraOpts[a.area])} />
          </div>
          <div className={block}>
            <Chips name="fges-jobs" legend={t.jobs} help={t.jobsHelp} value={a.jobs} onChange={(jobs) => set({ jobs })} options={opts(JOBS, t.jobsOpts)} />
          </div>
        </div>

        <div className={`grid content-start gap-5 self-start lg:sticky ${lang === 'fa' ? 'lg:top-44' : 'lg:top-28'}`}>
          <div className="rounded-2xl border border-[#1a1a1a]/15 bg-white p-5 md:p-6">
            <p className={`text-[var(--ra-text)] ${eyebrow(lang)}`}>{t.total}</p>
            <div className="mt-4 grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-5">
              <div className="relative aspect-square">
                <Ring sections={s.sections} />
                <p className="absolute inset-0 grid place-content-center text-center">
                  <span className={`text-4xl leading-none ${display(lang)}`}>{n(s.total)}</span>
                  <span className="mt-1 text-xs text-[#1a1a1a]/65">{t.of}</span>
                </p>
              </div>
              <div className="text-sm leading-relaxed">
                <p className="font-bold">{t.answered(n(s.answered), n(SECTIONS.length))}</p>
                <p className="mt-2 flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm bg-[var(--rp)]" />{t.facts}: <b>{n(s.total - s.promised)}</b></p>
                <p className="flex items-center gap-2"><span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm bg-[var(--ra)]" />{t.promises}: <b>{n(s.promised)}</b></p>
              </div>
            </div>
            <p className="sr-only" role="status">{`${n(s.total)} ${t.of}. ${t.answered(n(s.answered), n(SECTIONS.length))}. ${belowText}`}</p>

            <ul className="mt-5 grid gap-2.5">
              {SECTIONS.map((k) => (
                <li key={k}>
                  <p className="mb-1 flex justify-between gap-3 text-sm lg:text-xs">
                    <span>{t.names[k]}</span>
                    <span className="text-[#1a1a1a]/70"><b className="text-[#1a1a1a]">{n(s.sections[k])}</b> / {n(SECTION_MAX[k])}</span>
                  </p>
                  <Bar value={s.sections[k]} max={SECTION_MAX[k]} tone={PROMISES.includes(k) ? 'accent' : 'primary'} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed lg:text-xs text-[#1a1a1a]/65">{t.minimum(n(MINIMUM_TOTAL))}</p>
            {below.length > 0 && (
              <p className="mt-4 rounded-xl bg-[#FBEBDD] p-4 text-sm leading-relaxed text-[#8F3A0E]">
                {t.belowMinimum} <b>{below.map((k) => t.names[k]).join(sep)}</b>
              </p>
            )}
            {s.promised > 0 && (
              <p className="mt-4 rounded-xl bg-[var(--rs)] p-4 text-sm leading-relaxed">{t.promiseWarning(n(s.promised))}</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#1a1a1a]/15 bg-white p-5 md:p-6">
            <h3 className={`text-xl leading-snug ${display(lang)}`}>{t.hintsTitle}</h3>
            {s.answered === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-[#1a1a1a]/65">{t.hintsEmpty}</p>
            ) : up.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-[#1a1a1a]/65">{s.answered === SECTIONS.length ? t.hintsDone : t.hintsEmpty}</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {up.slice(0, 4).map((h) => (
                  <li key={h.section} className="flex items-start gap-3 text-sm leading-relaxed">
                    <span dir="ltr" className={`mt-0.5 min-w-11 rounded-full px-2 py-0.5 text-center text-xs font-bold text-white ${h.promise ? 'bg-[var(--ra)]' : 'bg-[var(--rp)]'}`}>+{n(h.gain)}</span>
                    <span>
                      {t.hintText[h.section]}
                      {h.promise && <span className="text-[var(--ra-text)]"> ({t.hintPromise})</span>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Phones: the total stays in view while the questions scroll. */}
      <div aria-hidden="true" className={`sticky z-10 mt-4 rounded-3xl border border-white/10 bg-[#1a1a1a] px-5 py-3 text-white shadow-lg lg:hidden ${lang === 'fa' ? 'bottom-20' : 'bottom-3'}`}>
        <p className="flex items-center gap-4 text-sm">
          <b className={`text-2xl leading-none ${display(lang)}`}>{n(s.total)}</b>
          <span className="shrink-0 text-white/70">{t.of}</span>
          <span className={`ms-auto text-end ${belowText ? 'font-bold' : 'text-white/70'}`}>{belowText || t.answered(n(s.answered), n(SECTIONS.length))}</span>
        </p>
      </div>

      <p className="mt-5 max-w-[75ch] text-sm leading-relaxed text-[#1a1a1a]/75">{t.disclaimer}</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link href={withLeadSource('/which-path', 'alberta-fges', 'calculator')} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--rp)] px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[var(--ra)]">
          {t.cta}<Arrow aria-hidden="true" className="h-4 w-4" />
        </Link>
        <Link href={withLeadSource('/contact', 'alberta-fges', 'calculator')} className="inline-flex min-h-11 items-center rounded-full border border-[#1a1a1a]/30 px-6 py-2.5 text-sm font-bold transition-colors hover:border-[#1a1a1a]">
          {t.ctaSecondary}
        </Link>
        <button type="button" onClick={() => setA(EMPTY)} className="inline-flex min-h-11 items-center gap-2 px-3 text-sm underline underline-offset-4">
          <RotateCcw aria-hidden="true" className="h-4 w-4" />{t.reset}
        </button>
      </div>
    </div>
  );
}
