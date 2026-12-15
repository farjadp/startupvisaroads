'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrRouteMap.tsx
// /fa/which-path with website v2 on, from 14 Dec 2026 (spec design/silk-road/
// specs/tools.md §2): the route map replaces the stepwise finder. Filters on
// the start side (each «نمی‌دانم» by default), every route of lib/routes-v2
// on the end side, placed at once in «شرط‌ها را دارید / نزدیک / فعلاً نه /
// هنوز سنجیده نشده / بسته / متوقف» by lib/fa/route-map. Closed and paused
// routes show their reason only; nothing reads as a chance of approval.
// The filters live in the URL hash (shareable, never a crawlable URL) and
// leave the page only if the reader sends the lead form.
// ============================================================================
import React, { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { ArrowLeft, RotateCcw, Send, SlidersHorizontal } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { toUsdExact, fromUsd } from '@/lib/fx';
import { OPTIONS, PERSONAS, SKIP, bookingHrefFromFinder, type FinderRoute, type Persona } from '@/lib/fa/route-finder';
import { MAP_FILTERS, filtersFromHash, findMapLever, mapFormFields, mapHash, runMap, setCount, type MapFilter, type MapFilters, type MapRow, type MapStatus } from '@/lib/fa/route-map';
import { CHECK_SLUG_FOR, checkPath } from '@/lib/fa/tool-paths';
import { finder as F, finderQuestion, ui } from '@/content/fa/which-path';
import { mapCopy as M, toolsCommon as T } from '@/content/fa/tools';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import { hasErrors, runLead, validateWhichPathLead, type WhichPathLeadErrors } from '@/lib/silk-road/quiz-flow';
import { sendWhichPathLead } from '@/app/[locale]/(public)/which-path/actions';
import { trackLead, trackToolResult } from '@/lib/analytics';
import { attachLeadSource } from '@/lib/lead-source';
import { toPersianDigits as fa } from '@/lib/fa/format';
import Flag from '@/components/fa/Flag';
import SrField from '../SrField';
import SrLeadCard from '../SrLeadCard';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';
import SrToolLink from '../tools/SrToolLink';
import { SrSegment, SrSelect, SrStatusChip, ringMul, type ChipTone } from '../tools/SrToolParts';
import { flagOf } from './SrFinderResult';
import SrTeamMatch from './SrTeamMatch';
import { showTeamMatch } from '@/lib/team-match/options';

const EMPTY: MapFilters = { answers: {} };
const TONE: Record<MapStatus, ChipTone> = { fits: 'met', near: 'near', partial: 'neutral', notNow: 'miss', unchecked: 'neutral', closed: 'closed', paused: 'closed' };

type Cur = 'USD' | 'EUR';

/** USD → EUR, rounded to a clean step («حدود»): 5k under 100k, 25k under 1m, then 100k. */
function cleanEur(usd: number): string {
  const e = fromUsd(usd, 'EUR');
  const step = e < 100_000 ? 5_000 : e < 1_000_000 ? 25_000 : 100_000;
  const v = Math.max(step, Math.round(e / step) * step);
  return v >= 1_000_000 ? `${fa(v / 1_000_000)} میلیون` : `${fa(v / 1000)} هزار`;
}

/** A money band's label; in EUR, its edges converted from the bands' USD and rounded (liquid cash, business revenue). */
function bandLabel(q: 'liquid' | 'business', id: string, cur: Cur): string {
  const base = (finderQuestion(q).options as Record<string, { label: string }>)[id]?.label ?? id;
  if (cur === 'USD') return base;
  const o = OPTIONS[q].find((x) => x.id === id);
  const field = q === 'liquid' ? 'liquid' : 'revenue';
  const range = o?.profile?.[field] as [number, number] | undefined;
  if (!Array.isArray(range)) return base;
  const pre = q === 'business' ? 'درآمد ۱۲ ماه گذشته ' : '';
  const [lo, hi] = range;
  if (lo === 0) return `${pre}حدود زیر ${cleanEur(hi)} یورو`;
  if (!Number.isFinite(hi)) return `${pre}حدود بیش از ${cleanEur(lo)} یورو`;
  return `${pre}حدود ${cleanEur(lo)} تا ${cleanEur(hi)} یورو`;
}

function optionsFor(q: MapFilter, cur: Cur) {
  const copy = finderQuestion(q).options as Record<string, { label: string }>;
  return [{ id: SKIP, label: T.unknown }, ...OPTIONS[q].map((o) => ({ id: o.id, label: q === 'liquid' || q === 'business' ? bandLabel(q, o.id, cur) : copy[o.id]?.label ?? o.id }))];
}

function Row({ r, size }: { r: MapRow; size: number }) {
  const flag = flagOf(r.country);
  const slug = CHECK_SLUG_FOR[r.key];
  const c = r.card;
  const t = r.tally;
  return (
    <li className="rounded-sr-panel border border-sr-line-light bg-white px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h4 className="flex min-w-0 flex-wrap items-center gap-2 text-[16px] font-black leading-[1.5] text-sr-mulberry">
          {flag && <Flag code={flag} className="h-4 w-auto shrink-0" />}
          <span>
            <SrLatin text={r.name} />
          </span>
        </h4>
        <SrStatusChip tone={TONE[r.status]}>{r.closed ? M.closedWhy[r.closed.why] : M.status[r.status]}</SrStatusChip>
      </div>

      {r.closed ? (
        <p className="mt-2 text-[13.5px] leading-[1.85] text-sr-mulberry-ink">
          <SrLatin text={r.closed.why === 'not-needed' ? F.closed.notNeeded : r.closed.reason} />
        </p>
      ) : r.status === 'unchecked' ? (
        <p className="mt-2 text-[13px] leading-[1.8] text-sr-ink-muted">{M.uncheckedLine}</p>
      ) : (
        <div className="mt-2 grid gap-1 text-[13.5px] leading-[1.8]">
          {t && t.scoreable > 0 && (
            <p className="font-bold text-sr-mulberry">
              {M.tallyLine(t.met, t.scoreable)}
              {t.unanswered > 0 && <span className="font-medium text-sr-ink-muted"> · {M.unansweredLine(t.unanswered)}</span>}
            </p>
          )}
          {t && t.judged > 0 && (
            <p className="text-[12.5px] text-sr-ink-muted">
              <SrLatin text={M.judgedLine(t.judged, r.agency)} />
            </p>
          )}
          {r.status === 'partial' && <p className="text-[12.5px] font-bold text-sr-gold-ink">{M.partialPrompt}</p>}
          {r.gaps.slice(0, 2).map((g) => (
            <p key={g.key}>
              <SrLatin text={g.state === 'close' ? M.near(g.label) : M.gap(g.label)} />
            </p>
          ))}
          {r.team && <p>{r.team.min !== undefined && r.team.founders < r.team.min ? F.closed.teamMin(r.team.min, r.team.founders) : F.closed.teamMax(r.team.max ?? 0)}</p>}
          {c?.means === 'household' && <p className="text-[12.5px] text-sr-ink-muted">{F.result.means.household(size)}</p>}
          {c?.means === 'single-only' && <p className="text-[12.5px] text-sr-ink-muted">{F.result.means['single-only']}</p>}
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-0">
        {r.guide ? (
          <SrTrackedLink href={r.guide} area="page" className={`inline-flex min-h-11 items-center rounded-sm text-[13.5px] font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry ${ringMul}`}>
            {T.guide}
          </SrTrackedLink>
        ) : (
          <>
            <span className="rounded-full bg-sr-blush-tint px-2.5 py-0.5 text-[12px] font-bold text-sr-ink-muted">{T.noGuide}</span>
            {r.source && (
              <a href={r.source} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center rounded-sm text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                {T.source}
              </a>
            )}
          </>
        )}
        {slug && !r.closed && (
          <SrToolLink href={checkPath(slug)} tool={`check:${slug}`} placement="which-path" className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
            {M.check}
            <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          </SrToolLink>
        )}
      </div>
    </li>
  );
}

function Group({ status, rows, size, folded }: { status: MapStatus; rows: MapRow[]; size: number; folded?: string }) {
  if (!rows.length) return null;
  const list = (
    <ul className="m-0 mt-3 grid list-none gap-2.5 p-0">
      {rows.map((r) => (
        <Row key={r.key} r={r} size={size} />
      ))}
    </ul>
  );
  return (
    <section aria-labelledby={`map-g-${status}`} className="mt-6 first:mt-0">
      <h3 id={`map-g-${status}`} className="flex items-center gap-2 text-[18px] font-black text-sr-mulberry">
        <SrStatusChip tone={TONE[status]}>{fa(rows.length)}</SrStatusChip>
        {M.groups[status]}
      </h3>
      <p className="mt-1 text-[12.5px] leading-[1.75] text-sr-ink-muted">{M.groupNote[status]}</p>
      {folded ? (
        <details className="mt-1">
          <summary className={`inline-flex min-h-11 cursor-pointer items-center rounded-sm text-[13.5px] font-extrabold text-sr-mulberry underline underline-offset-4 ${ringMul}`}>{folded}</summary>
          {list}
        </details>
      ) : (
        list
      )}
    </section>
  );
}

export default function SrRouteMap({ routes, fxDate, teamCountries = [] }: { routes: FinderRoute[]; fxDate: string; teamCountries?: { code: string; name: string }[] }) {
  const [f, setF] = useState<MapFilters>(EMPTY);
  const [cur, setCur] = useState<Cur>('USD');
  // Closed from the server HTML on: below lg the filters sit behind «show filters», and
  // from lg the panel shows regardless (lg:block). Opening it after hydration on
  // tablets and phones moved the results by up to 0.41 CLS at 768px.
  const [panelOpen, setPanelOpen] = useState(false);
  const hydrated = useRef(false);

  // The hash is the shareable state: read once, then kept in step (replaceState: no history spam).
  useEffect(() => {
    const fromHash = filtersFromHash(window.location.hash);
    if (setCount(fromHash)) setF(fromHash);
    hydrated.current = true;
  }, []);
  useEffect(() => {
    if (!hydrated.current) return;
    const h = mapHash(f);
    window.history.replaceState(null, '', h || window.location.pathname + window.location.search);
  }, [f]);

  const result = useMemo(() => runMap(f, routes, toUsdExact), [f, routes]);
  const lever = useMemo(() => findMapLever(f, routes, toUsdExact), [f, routes]);
  const n = setCount(f);
  const household = OPTIONS.household.find((o) => o.id === f.answers.household)?.who;
  const size = 1 + (household?.spouse ? 1 : 0) + (household?.children ?? 0);
  const by = (s: MapStatus) => result.rows.filter((r) => r.status === s);
  const firstOpen = result.rows.find((r) => r.status === 'fits' || r.status === 'near');

  const [said, setSaid] = useState('');
  const tracked = useRef(false);
  useEffect(() => {
    if (!n) return;
    const t = setTimeout(() => {
      setSaid(M.live(result.counts.fits, result.counts.near));
      if (!tracked.current) {
        tracked.current = true;
        trackToolResult('map');
      }
    }, 600);
    return () => clearTimeout(t);
  }, [n, result]);

  const setAnswer = (q: MapFilter, v: string) => setF((s) => ({ ...s, answers: { ...s.answers, [q]: v === SKIP ? undefined : v } }));
  const setPersona = (v: string) => setF((s) => ({ ...s, persona: (PERSONAS as readonly string[]).includes(v) ? (v as Persona) : undefined }));

  // ------------------------------------------------------------- lead form
  const [leadState, setLeadState] = useState<'idle' | 'done' | 'error'>('idle');
  const [errors, setErrors] = useState<WhichPathLeadErrors>({});
  const [pending, startTransition] = useTransition();
  const reduced = useReducedMotion();
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (leadState === 'done') doneRef.current?.focus();
  }, [leadState]);
  const submitLead = (form: FormData) => {
    const e = validateWhichPathLead({ name: String(form.get('name') ?? ''), email: String(form.get('email') ?? ''), telegram: String(form.get('telegram') ?? '') });
    setErrors(e);
    if (hasErrors(e)) {
      (e.name ? nameRef.current : contactRef.current)?.focus();
      return;
    }
    for (const [k, v] of mapFormFields(f)) form.set(k, v);
    const source = attachLeadSource(form);
    startTransition(async () => {
      try {
        const { state: s } = await runLead(form, sendWhichPathLead, (r) => trackLead('path_quiz', 'fa', r.eventId, source));
        setLeadState(s);
      } catch {
        setLeadState('error');
      }
    });
  };
  const contactError = errors.contact === 'email' ? L.errors.contactEmail : errors.contact ? L.errors.contact : undefined;
  const booking = bookingHrefFromFinder({ persona: f.persona, answers: f.answers }, firstOpen?.country);

  // ----------------------------------------------------------------- panel
  const panel = (
    <form onSubmit={(e) => e.preventDefault()} className="grid gap-5">
      <SrSelect
        id="map-persona"
        label={M.persona}
        hint={M.personaNote}
        options={[{ id: SKIP, label: T.unknown }, ...PERSONAS.map((p) => ({ id: p, label: F.persona.options[p].label }))]}
        value={f.persona ?? SKIP}
        onChange={setPersona}
        set={!!f.persona}
      />
      {MAP_FILTERS.map((q) => {
        const copy = finderQuestion(q);
        const opts = optionsFor(q, cur);
        const v = f.answers[q] ?? SKIP;
        return (
          <div key={q} className="grid gap-2">
            {opts.length <= 4 ? (
              <SrSegment name={`map-${q}`} legend={<SrLatin text={copy.title} />} options={opts.map((o) => ({ id: o.id, label: <SrLatin text={o.label} /> }))} value={v} onChange={(x) => setAnswer(q, x)} />
            ) : (
              <SrSelect id={`map-${q}`} label={<SrLatin text={copy.title} />} options={opts} value={v} onChange={(x) => setAnswer(q, x)} set={v !== SKIP} />
            )}
            {q === 'liquid' && (
              <SrSegment
                name="map-cur"
                legend={<span className="text-[12.5px] font-bold text-sr-ink-muted">{M.currency}</span>}
                options={[
                  { id: 'USD', label: <bdi dir="ltr">USD</bdi> },
                  { id: 'EUR', label: <bdi dir="ltr">EUR</bdi> },
                ]}
                value={cur}
                onChange={(x) => setCur(x as Cur)}
              />
            )}
          </div>
        );
      })}
      {cur === 'EUR' && <p className="text-[12px] leading-[1.7] text-sr-ink-muted">{T.fx(fxDate)}</p>}
      <button
        type="button"
        onClick={() => setF(EMPTY)}
        disabled={!n}
        className={`inline-flex min-h-11 w-fit items-center gap-2 rounded-full border-[1.5px] border-sr-line-light bg-white px-4 text-[13.5px] font-extrabold text-sr-mulberry hover:border-sr-mulberry disabled:cursor-not-allowed disabled:opacity-45 ${ringMul}`}
      >
        <RotateCcw aria-hidden="true" className="h-4 w-4" />
        {M.reset}
      </button>
    </form>
  );

  return (
    <>
      <div id="assessment" className="mx-auto grid max-w-sr-desk scroll-mt-24 gap-5 lg:grid-cols-[340px_1fr] lg:items-start">
        <noscript>
          <p className="rounded-sr-card bg-white px-4 py-3 text-[14px] leading-[1.8] lg:col-span-2">{T.noscript}</p>
        </noscript>
        <aside aria-labelledby="map-panel" className="rounded-sr-panel border border-sr-line-light bg-white px-5 py-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <h2 id="map-panel" className="text-[18px] font-black text-sr-mulberry">
              {M.panel}
            </h2>
            <span className="rounded-full bg-sr-blush px-2.5 py-0.5 text-[12px] font-extrabold text-sr-mulberry">{M.filtersSet(n)}</span>
          </div>
          <p className="mt-1 text-[12.5px] leading-[1.75] text-sr-ink-muted">{M.panelNote}</p>
          <button
            type="button"
            aria-expanded={panelOpen}
            aria-controls="map-filters"
            onClick={() => setPanelOpen((o) => !o)}
            className={`mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-mulberry px-4 text-[13.5px] font-extrabold text-white lg:hidden ${ringMul}`}
          >
            <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
            {panelOpen ? M.hideFilters : M.showFilters}
          </button>
          <div id="map-filters" className={`mt-4 ${panelOpen ? '' : 'hidden lg:block'}`}>
            {panel}
          </div>
        </aside>

        <section aria-labelledby="map-results" className="min-w-0">
          <h2 id="map-results" className="sr-only">
            {F.result.heading}
          </h2>
          <p role="status" className="sr-only">
            {said}
          </p>
          <div className="rounded-sr-panel bg-sr-mulberry-deep px-5 py-4 text-white sm:px-6">
            <p className="text-[15px] font-black">{n ? M.live(result.counts.fits, result.counts.near) : M.noneYet}</p>
            <p className="mt-1 text-[12.5px] font-bold text-white/80">{T.matchLine}</p>
            <div className="mt-3 border-t border-white/15 pt-3">
              <p className="text-[13px] font-extrabold text-sr-saffron-soft">{M.lever.heading}</p>
              {lever ? (
                <p className="mt-1 text-[14px] leading-[1.85]">
                  <SrLatin text={F.lever.sentence(M.lever.what[lever.filter as 'english'], optionsFor(lever.filter, cur).find((o) => o.id === lever.from)?.label ?? '', optionsFor(lever.filter, cur).find((o) => o.id === lever.to)?.label ?? '')} />{' '}
                  {M.lever.effect(lever.improved.length, lever.opened.length)}
                </p>
              ) : (
                <p className="mt-1 text-[13.5px] leading-[1.8] text-white/85">{['english', 'liquid', 'business'].some((q) => f.answers[q as MapFilter]) ? M.lever.none : M.lever.unset}</p>
              )}
            </div>
            <SrTrackedLink href={booking} area="cta" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-sr-saffron px-5 py-2.5 text-[14px] font-black text-sr-mulberry-deep hover:bg-sr-saffron-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-saffron">
              {F.result.book}
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            </SrTrackedLink>
          </div>
          {/* Investor persona only: team-matching (Farjad, 14 Dec 2026). */}
          {showTeamMatch(f.persona) && <SrTeamMatch countries={teamCountries} passport={f.answers.citizenship} persona={f.persona} />}

          <div className="mt-6">
            <Group status="fits" rows={by('fits')} size={size} />
            <Group status="near" rows={by('near')} size={size} />
            <Group status="partial" rows={by('partial')} size={size} />
            <Group status="notNow" rows={by('notNow')} size={size} />
            <Group status="unchecked" rows={by('unchecked')} size={size} folded={n ? M.showUnchecked(result.counts.unchecked) : undefined} />
            <Group status="closed" rows={by('closed')} size={size} folded={M.showClosed(result.counts.closed)} />
            <Group status="paused" rows={by('paused')} size={size} folded={M.showClosed(result.counts.paused)} />
          </div>
        </section>
      </div>

      <div className="mx-auto mt-8 max-w-sr-desk">
        <SrLeadCard
          headingId="wp-lead-heading"
          heading={ui.lead.heading}
          body={
            <>
              <p>{ui.lead.body}</p>
              <LeadSteps steps={ui.lead.steps} />
            </>
          }
          postage={
            leadState === 'done' ? (
              <svg viewBox="0 0 24 24" className="size-7" fill="none">
                <path d="M5 12.5 10 17l9-10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-sr-mulberry motion-safe:animate-sr-tick" />
              </svg>
            ) : (
              <motion.span
                className="grid place-items-center text-sr-gold-ink"
                animate={reduced ? undefined : { x: [0, -3, 0], y: [0, -3, 0], rotate: [0, -6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Send className="size-6" />
              </motion.span>
            )
          }
        >
          {leadState === 'done' ? (
            <div ref={doneRef} tabIndex={-1} role="status" className="rounded-sr-card bg-sr-blush-tint px-5 py-4 text-[15px] font-bold leading-[1.8] text-sr-mulberry focus:outline-none">
              {ui.lead.done}
            </div>
          ) : (
            <form action={submitLead} noValidate aria-busy={pending} className="grid gap-4">
              <SrField ref={nameRef} id="wp-lead-name" name="name" label={ui.lead.name} required requiredLabel={L.required} autoComplete="name" error={errors.name ? L.errors.name : undefined} />
              <div className="grid gap-4 sm:grid-cols-2">
                <SrField ref={contactRef} id="wp-lead-email" name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" label={ui.lead.email} hint={L.leadContactHint} error={contactError} />
                <SrField id="wp-lead-telegram" name="telegram" dir="ltr" autoCapitalize="off" spellCheck={false} label={L.leadTelegram} hint={L.leadContactHint} />
              </div>
              <p className="text-[12.5px] leading-[1.8] text-sr-ink-muted">{F.privacyLead}</p>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  aria-disabled={pending}
                  onClick={(e) => pending && e.preventDefault()}
                  className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-7 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft sm:w-auto ${pending ? 'opacity-60' : ''} ${ringMul}`}
                >
                  {pending ? ui.lead.sending : ui.lead.submit}
                </button>
                <a href={ui.lead.telegramUrl} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-2 text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
                  <Send aria-hidden="true" className="h-4 w-4" />
                  {ui.lead.telegramCta}
                </a>
              </div>
              {leadState === 'error' && (
                <p role="alert" className="text-[13.5px] font-bold leading-[1.8] text-sr-danger">
                  {ui.lead.error}
                </p>
              )}
            </form>
          )}
        </SrLeadCard>
        <p className="mt-4 text-[12.5px] leading-[1.8] text-sr-ink-muted">{ui.disclaimer}</p>
      </div>
    </>
  );
}

/** The lead card's three "what happens next" steps, drawn in one after another (15 Dec 2026). */
function LeadSteps({ steps }: { steps: string[] }) {
  const reduced = useReducedMotion();
  return (
    <ol className="mt-5 grid list-none gap-2.5 p-0">
      {steps.map((t, i) => (
        <motion.li
          key={t}
          className="flex items-center gap-3 text-[14px] font-bold text-sr-mulberry"
          initial={{ opacity: 0, x: 14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={reduced ? { duration: 0 } : { duration: 0.45, delay: 0.15 + i * 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-sr-saffron text-[12.5px] font-black text-sr-mulberry-deep">
            {fa(i + 1)}
          </span>
          {t}
        </motion.li>
      ))}
    </ol>
  );
}
