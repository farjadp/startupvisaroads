'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrFinderResult.tsx
// The v2 route finder's result (template 07, rebuilt 14 Dec 2026). Shows
// only what lib/fa/route-finder.ts computed: the top three routes with every
// criterion's state (text, never colour alone), the trust lines («% with
// published criteria, not chance of approval» + coverage, or met-of-checkable
// for thin routes), the lever, the routes not open to this reader with their
// reason, and the way on (guide, booking). No figure is written here.
// ============================================================================
import React from 'react';
import { ArrowLeft, Check, CircleDot, Minus, Pencil, RotateCcw, X } from 'lucide-react';
import Flag from '@/components/fa/Flag';
import { FLAG_NAME, type FlagCode } from '@/lib/fa/flags';
import { finder as F, finderQuestion, ui } from '@/content/fa/which-path';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import { groupClosed, type ClosedCard, type FinderResult, type Lever, type RouteCard } from '@/lib/fa/route-finder';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

/** Country code → the site's flag artwork, when it has one (Israel has none on purpose). */
export function flagOf(country: string): FlagCode | null {
  const code = country.toLowerCase();
  return code in FLAG_NAME ? (code as FlagCode) : null;
}

/** The authority's short name for a row chip: the Latin name in brackets when there is one («Migrationsverket»), else the whole name. */
export function shortAgency(agency: string): string {
  const m = /\(([^()]+)\)\s*$/.exec(agency);
  return m ? m[1] : agency;
}

const STATE_ICON = { met: Check, close: CircleDot, 'not-yet': X, unscored: Minus } as const;
const STATE_TONE = {
  met: 'bg-sr-mulberry text-white',
  close: 'bg-sr-saffron text-sr-mulberry-deep',
  'not-yet': 'bg-white text-sr-mulberry ring-1 ring-sr-line-light',
  unscored: 'bg-sr-blush-tint text-sr-ink-muted',
} as const;

function Score({ c }: { c: RouteCard }) {
  if (c.display.kind === 'pct') {
    return (
      <div className="flex flex-col items-start gap-1 sm:items-end">
        <p className="text-[34px] font-black leading-none text-sr-mulberry">{F.result.pct(c.display.pct)}</p>
        <p className="text-[12.5px] font-bold text-sr-ink-muted">{F.result.coverage(c.display.scored, c.display.of)}</p>
      </div>
    );
  }
  // Thin routes never show a %: what the reader has, and who decides the rest.
  return null;
}

/** The line under a thin route's name (spec: never a % for thin routes). */
function ThinLine({ c }: { c: RouteCard }) {
  if (c.display.kind !== 'thin') return null;
  const text = c.gates.failed === 0 && c.gates.met === c.gates.checked ? F.result.thinAll(c.agency) : F.result.thinSome(c.gates.met, c.gates.checked, c.agency);
  return (
    <p className="mt-3 rounded-sr-card bg-sr-blush-tint px-3.5 py-2.5 text-[13.5px] font-bold leading-[1.8] text-sr-mulberry">
      <SrLatin text={text} />
    </p>
  );
}

function RouteItem({ c, rank, size }: { c: RouteCard; rank: number; size: number }) {
  const flag = flagOf(c.country);
  return (
    <li className="rounded-sr-panel border border-sr-line-light bg-white px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span aria-hidden="true" className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[9px] border border-sr-saffron/55 bg-sr-blush text-[12.5px] font-black text-sr-gold-ink">
            {F.result.rank(rank)}
          </span>
          <div className="min-w-0">
            <h3 className="flex flex-wrap items-center gap-2 text-[17px] font-black leading-[1.45] text-sr-mulberry">
              {flag && <Flag code={flag} className="h-4 w-auto shrink-0" />}
              <span>
                <SrLatin text={c.name} />
              </span>
            </h3>
            <p className="mt-1 text-[12.5px] font-bold text-sr-ink-muted">{c.display.kind === 'pct' ? F.result.matchLine : F.result.thinNote}</p>
          </div>
        </div>
        <Score c={c} />
      </div>

      <ThinLine c={c} />

      <ul className="m-0 mt-4 grid list-none gap-1.5 p-0" aria-label={F.result.rows(c.rows.length)}>
        {c.rows.map((r) => {
          const Icon = STATE_ICON[r.state];
          // Unscored rows say why: the authority decides it, or the finder did not ask it.
          const chip = r.state !== 'unscored' ? F.result.states[r.state] : r.judged ? F.result.judged(shortAgency(c.agency)) : F.result.notAsked;
          return (
            <li key={r.key} className="flex items-start gap-2.5 text-[13.5px] leading-[1.75] text-sr-mulberry-ink">
              <span className={`mt-0.5 inline-flex max-w-[45%] shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-extrabold ${STATE_TONE[r.state]}`}>
                <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />
                <span className="truncate">
                  <SrLatin text={chip} />
                </span>
              </span>
              <span className="min-w-0">
                <SrLatin text={r.label} />
              </span>
            </li>
          );
        })}
      </ul>

      {(c.means === 'household' || c.means === 'single-only' || c.team) && (
        <div className="mt-3 grid gap-1 text-[12.5px] leading-[1.8] text-sr-ink-muted">
          {c.means === 'household' && <p>{F.result.means.household(size)}</p>}
          {c.means === 'single-only' && <p>{F.result.means['single-only']}</p>}
          {c.team && !c.team.fits && <p>{c.team.min !== undefined && c.team.founders < c.team.min ? F.closed.teamMin(c.team.min, c.team.founders) : F.closed.teamMax(c.team.max ?? 0)}</p>}
        </div>
      )}

      {!c.guide && (
        <p className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-bold text-sr-ink-muted">
          <span className="rounded-full bg-sr-blush-tint px-2.5 py-0.5">{F.result.noGuide}</span>
          {c.source && (
            <a href={c.source} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center rounded-sm text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
              {F.result.source}
            </a>
          )}
        </p>
      )}
      {c.guide && (
        <SrTrackedLink
          href={c.guide}
          area="page"
          label={`${F.result.guide}: ${c.name}`}
          className={`group mt-3.5 inline-flex min-h-11 items-center gap-2 rounded-sm text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}
        >
          {F.result.guide}
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
        </SrTrackedLink>
      )}
    </li>
  );
}

/** The routes the change opens (or else improves), by name, two at most: ties the advice to the reader's own list. */
function leverNames(lever: Lever): string {
  const keys = (lever.opened.length ? lever.opened : lever.improved).slice(0, 2);
  return keys.map((k) => lever.changes.find((c) => c.key === k)?.name ?? k).join('، ');
}

function OtherItem({ c }: { c: RouteCard }) {
  const flag = flagOf(c.country);
  return (
    <li className="rounded-sr-card border border-sr-line-light bg-white px-4 py-3">
      <p className="flex flex-wrap items-center gap-2 text-[14px] font-extrabold text-sr-mulberry">
        {flag && <Flag code={flag} className="h-3.5 w-auto" />}
        <span>
          <SrLatin text={c.name} />
        </span>
        {c.display.kind === 'pct' && <span className="text-[12.5px] font-bold text-sr-ink-muted">{`${F.result.pct(c.display.pct)} · ${F.result.coverage(c.display.scored, c.display.of)}`}</span>}
      </p>
      {c.display.kind === 'thin' && (
        <p className="mt-1 text-[12.5px] leading-[1.8] text-sr-ink-muted">
          <SrLatin text={F.result.thinAll(c.agency)} />
        </p>
      )}
      {c.guide ? (
        <SrTrackedLink href={c.guide} area="page" label={`${F.result.guide}: ${c.name}`} className={`inline-flex min-h-11 items-center rounded-sm text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
          {F.result.guide}
        </SrTrackedLink>
      ) : (
        <p className="flex flex-wrap items-center gap-x-3 text-[12.5px] font-bold text-sr-ink-muted">
          <span>{F.result.noGuide}</span>
          {c.source && (
            <a href={c.source} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center rounded-sm text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
              {F.result.source}
            </a>
          )}
        </p>
      )}
    </li>
  );
}

function LeverBox({ lever }: { lever: Lever | null }) {
  return (
    <section aria-labelledby="wp-lever-heading" className="rounded-sr-strip bg-sr-blush-tint px-5 py-4">
      <h3 id="wp-lever-heading" className="text-[14px] font-black text-sr-gold-ink">
        {F.lever.heading}
      </h3>
      {lever ? (
        <>
          <p className="mt-1.5 text-[15px] font-bold leading-[1.85] text-sr-mulberry-ink">
            <SrLatin
              text={F.lever.sentence(
                F.lever.what[lever.question] ?? F.short[lever.question],
                finderQuestion(lever.question).options[lever.from]?.label ?? lever.from,
                finderQuestion(lever.question).options[lever.to]?.label ?? lever.to,
              )}
            />
          </p>
          <p className="mt-1 text-[13.5px] leading-[1.8] text-sr-mulberry-ink">
            {F.lever.effect(lever.improved.length, lever.opened.length)}{' '}
            <SrLatin text={F.lever.among(leverNames(lever))} />
          </p>
          <p className="mt-1.5 text-[12.5px] leading-[1.8] text-sr-ink-muted">{F.lever.how}</p>
        </>
      ) : (
        <p className="mt-1.5 text-[13.5px] leading-[1.8] text-sr-mulberry-ink">{F.lever.none}</p>
      )}
    </section>
  );
}

function closedReason(c: ClosedCard): string {
  if (c.why === 'not-needed') return F.closed.notNeeded;
  if (c.why === 'team' && c.team) return c.team.min !== undefined && c.team.founders < c.team.min ? F.closed.teamMin(c.team.min, c.team.founders) : F.closed.teamMax(c.team.max ?? 0);
  return c.reason;
}

function ClosedList({ closed }: { closed: ClosedCard[] }) {
  if (closed.length === 0) return null;
  return (
    <section aria-labelledby="wp-closed-heading" className="border-t border-sr-line-light pt-4">
      <h3 id="wp-closed-heading" className="mb-2.5 text-[14px] font-black text-sr-mulberry">
        {F.closed.heading}
      </h3>
      <ul className="m-0 grid list-none gap-2 p-0">
        {groupClosed(closed, closedReason).map((g) => (
          <li key={g.routes[0].key} className="rounded-sr-card border border-sr-line-light bg-white px-4 py-3">
            <p className="mb-1.5">
              <span className="rounded-full bg-sr-blush-tint px-2 py-0.5 text-[11.5px] font-extrabold text-sr-ink-muted">{F.closed.why[g.why]}</span>
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">
              {g.routes.map((c) => {
                const flag = flagOf(c.country);
                return (
                  <li key={c.key} className="flex items-center gap-2 text-[13.5px] font-extrabold text-sr-mulberry">
                    {flag && <Flag code={flag} className="h-3.5 w-auto opacity-70 grayscale" />}
                    <span>
                      <SrLatin text={c.name} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-1.5 text-[12.5px] leading-[1.8] text-sr-ink-muted">
              <SrLatin text={g.reason} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function SrFinderResult({
  result,
  lever,
  householdSize,
  bookingHref,
  fxDate,
  headingRef,
  onEdit,
  onRestart,
}: {
  result: FinderResult;
  lever: Lever | null;
  householdSize: number;
  bookingHref: string;
  fxDate: string;
  headingRef: (el: HTMLHeadingElement | null) => void;
  onEdit: () => void;
  onRestart: () => void;
}) {
  const more = Math.max(0, result.ranked.length - result.top.length);
  return (
    <div className="flex flex-col gap-5">
      <p className="self-start rounded-full border border-sr-saffron/55 bg-sr-blush px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink">{F.result.badge}</p>
      <div>
        <h2 ref={headingRef} tabIndex={-1} id="wp-result-heading" className="text-[clamp(24px,2.5vw,32px)] font-black leading-[1.3] text-sr-mulberry [text-wrap:balance] focus:outline-none [&:focus-visible]:!outline-none [&:focus-visible]:!shadow-none">
          {F.result.heading}
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-[1.85] text-sr-ink-muted">{F.result.lead}</p>
      </div>

      {result.signalsClosed.length > 0 && (
        <p className="rounded-sr-card border border-sr-saffron/55 bg-white px-4 py-3 text-[13.5px] leading-[1.85] text-sr-mulberry-ink">
          <SrLatin text={F.result.signalsClosed(result.signalsClosed.join('، '))} />
        </p>
      )}
      {result.top.length > 0 ? (
        <ol className="m-0 grid list-none gap-3 p-0">
          {result.top.map((c, i) => (
            <RouteItem key={c.key} c={c} rank={i + 1} size={householdSize} />
          ))}
        </ol>
      ) : (
        <p className="rounded-sr-card bg-sr-blush-tint px-4 py-3 text-[14px] font-bold leading-[1.8] text-sr-mulberry">{F.result.nothing}</p>
      )}
      {more > 0 && (
        <p className="text-[13px] leading-[1.8] text-sr-ink-muted">
          <a href="#atlas-heading" className={`inline-flex min-h-11 items-center rounded-sm underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}>
            {F.result.more(more)}
          </a>
        </p>
      )}

      {result.others.length > 0 && (
        <section aria-labelledby="wp-others-heading" className="border-t border-sr-line-light pt-4">
          <h3 id="wp-others-heading" className="text-[14px] font-black text-sr-mulberry">
            {F.result.others}
          </h3>
          <p className="mb-2.5 mt-1 text-[12.5px] leading-[1.8] text-sr-ink-muted">{F.result.othersLead}</p>
          <ul className="m-0 grid list-none gap-2 p-0">
            {result.others.map((c) => (
              <OtherItem key={c.key} c={c} />
            ))}
          </ul>
        </section>
      )}

      <LeverBox lever={lever} />

      <ClosedList closed={result.closed} />

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <SrTrackedLink
          href={bookingHref}
          area="cta"
          label={F.result.book}
          className={`group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-6 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft active:translate-y-px ${ringMul}`}
        >
          {F.result.book}
          <ArrowLeft aria-hidden="true" className="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:-translate-x-1" />
        </SrTrackedLink>
        <button
          type="button"
          onClick={onEdit}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-sr-mulberry px-5 py-2.5 text-[13.5px] font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-blush ${ringMul}`}
        >
          <Pencil aria-hidden="true" className="h-4 w-4" />
          {L.edit}
        </button>
        <button
          type="button"
          onClick={onRestart}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-2 text-[13.5px] font-extrabold text-sr-ink-muted underline underline-offset-4 transition-colors duration-150 hover:text-sr-mulberry ${ringMul}`}
        >
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          {ui.restart}
        </button>
      </div>
      <p className="text-[12px] leading-[1.8] text-sr-ink-muted">{F.result.fx(fxDate)}</p>
    </div>
  );
}
