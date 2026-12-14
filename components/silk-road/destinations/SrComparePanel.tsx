// ============================================================================
// Component: components/silk-road/destinations/SrComparePanel.tsx
// «مقایسه‌ی دو مقصد» (spec 01 §5‌ه, §6; Stitch .sr-pair-drawer), drawn as a
// boarding pass (creative detail 1): two columns either side of a dotted
// gold perforation with notches top and bottom, the ⇄ swap button sitting on
// the perforation. Above the columns a small dotted arc runs from the first
// destination's flag to the second's (detail 2): half drawn with a hollow «?»
// while the second seat is empty, whole with a gold dot once it is chosen.
//
// Each column is a subgrid, so every row lines up across the two columns
// whatever its length; on phones the columns stay side by side (label above
// value). Values come from DestinationEntry.rows (the guides' own facts);
// a missing one is «در راهنما», a link to that guide. A row neither has is
// left out. No metrics (passport, HDI, health) — decided 14 Dec 2026.
//
// No state here: the catalogue owns the pair and passes the handlers.
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { ArrowUpLeft, X } from 'lucide-react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import SrStamp from '../SrStamp';
import SrLatin from '../guide/SrLatin';
import { FACT_ROWS, type DestinationEntry, type RowKey } from '@/lib/silk-road/compare';
import type { Pair } from '@/lib/silk-road/destinations';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { faDate, isoDate } from '@/lib/fa/format';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

/** Static class names, so Tailwind sees each one: a column spans its rows. */
const SPAN: Record<number, string> = {
  6: 'row-span-6', 7: 'row-span-7', 8: 'row-span-8', 9: 'row-span-9', 10: 'row-span-10', 11: 'row-span-11', 12: 'row-span-12',
  13: 'row-[span_13/span_13]', 14: 'row-[span_14/span_14]', 15: 'row-[span_15/span_15]',
};

/** The rows this pair shows: programme always; the rest when either side has it. */
export function rowsFor(a: DestinationEntry, b: DestinationEntry | null): RowKey[] {
  const has = (e: DestinationEntry | null, r: RowKey) =>
    !!e && (r === 'programme' ? true : r === 'status' ? !!e.status : e.rows[r].length > 0);
  return (['programme', 'status', ...FACT_ROWS] as RowKey[]).filter((r) => has(a, r) || has(b, r));
}

/** True when this destination has nothing for the row (the cell reads «در راهنما»). */
const missingFor = (e: DestinationEntry, row: RowKey) =>
  row === 'programme' ? false : row === 'status' ? !e.status || !e.statusTone : e.rows[row].length === 0;

function Cell({ e, row, link = true }: { e: DestinationEntry; row: RowKey; link?: boolean }) {
  if (!link && missingFor(e, row)) return <span className="font-bold text-sr-ink-muted">{L.inGuide}</span>;
  if (row === 'programme') return <SrLatin text={e.programme} />;
  if (row === 'status') {
    if (!e.status || !e.statusTone) return <InGuide e={e} />;
    return (
      <>
        <SrStamp tone={e.statusTone} small>
          {e.status}
        </SrStamp>
        <span className="sr-only">{e.status}</span>
      </>
    );
  }
  const values = e.rows[row];
  if (!values.length) return <InGuide e={e} />;
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {values.map((v) => (
        <li key={`${v.label}-${v.value}`}>
          {v.label && <span className="block text-[11px] font-bold leading-[1.7] text-sr-ink-muted">{v.label}</span>}
          <SrLatin text={v.value} />
        </li>
      ))}
    </ul>
  );
}

function InGuide({ e }: { e: DestinationEntry }) {
  return (
    <Link href={e.href} className={`inline-flex min-h-8 items-center gap-1 rounded-sm text-[13px] font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-[3px] ${focusNavy}`}>
      {L.inGuide}
      <span className="sr-only"> — {e.name}</span>
      <ArrowUpLeft aria-hidden="true" className="h-3.5 w-3.5" />
    </Link>
  );
}

function Picker({
  id,
  label,
  value,
  other,
  entries,
  empty,
  onChange,
}: {
  id: string;
  label: string;
  value: string | null;
  other: string | null;
  entries: DestinationEntry[];
  empty?: string;
  onChange: (k: string | null) => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-bold text-sr-ink-muted">
        {label}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(ev) => onChange(ev.target.value || null)}
        className={`min-h-[46px] w-full min-w-0 cursor-pointer rounded-lg border border-sr-control-edge bg-white px-2 text-[13px] font-extrabold md:px-3 md:text-[15px] text-sr-mulberry ${focusNavy}`}
      >
        {empty && <option value="">{empty}</option>}
        {entries.map((e) => (
          <option key={e.key} value={e.key} disabled={e.key === other}>
            {e.name}
          </option>
        ))}
      </select>
    </div>
  );
}

function Media({ e }: { e: DestinationEntry }) {
  return (
    <div className="relative h-24 overflow-hidden rounded-sr-row bg-sr-mulberry md:h-[120px] lg:h-[164px]">
      {e.image ? (
        <Image src={`/fa/img/${e.image}.webp`} alt="" fill sizes="(min-width: 1024px) 480px, 45vw" className="object-cover" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_40%,theme(colors.sr.saffron/0.3)_0%,transparent_60%),linear-gradient(160deg,theme(colors.sr.mulberry)_0%,theme(colors.sr.mulberry-deep)_100%)]" />
      )}
      <div className="absolute inset-0 bg-sr-card-media" />
    </div>
  );
}

export default function SrComparePanel({
  entries,
  pair,
  swapGen,
  headingRef,
  onSlot,
  onSwap,
  onClearSecond,
  onClose,
  onKeyDown,
}: {
  entries: DestinationEntry[];
  pair: Pair;
  /** Bumped on each swap, so the columns replay their slide. */
  swapGen: number;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onSlot: (slot: 0 | 1, k: string | null) => void;
  onSwap: () => void;
  onClearSecond: () => void;
  onClose: () => void;
  onKeyDown: (ev: React.KeyboardEvent) => void;
}) {
  const a = entries.find((e) => e.key === pair[0]);
  const b = pair[1] ? (entries.find((e) => e.key === pair[1]) ?? null) : null;
  if (!a) return null;
  const rows = rowsFor(a, b);
  const span = SPAN[rows.length + 4] ?? 'row-[span_15/span_15]';
  const swapped = swapGen > 0;

  const column = (e: DestinationEntry | null, slot: 0 | 1) => {
    const waiting = !e;
    const dim = `transition-opacity duration-[250ms] ${waiting ? 'opacity-40' : 'opacity-100'}`;
    const slide = swapped ? `motion-safe:animate-sr-from-x ${slot === 0 ? '[--sr-from:calc(-100%-44px)]' : '[--sr-from:calc(100%+44px)]'}` : '';
    const headingId = `compare-col-${slot + 1}`;
    // One «در راهنما» link per column (the first missing row); the rest read as text (QA 14 Dec, USA had five).
    const firstMissing = e ? rows.find((r) => missingFor(e, r)) : undefined;
    return (
      <section
        key={`${slot}-${e?.key ?? 'empty'}-${swapGen}`}
        aria-labelledby={e ? headingId : undefined}
        aria-label={e ? undefined : L.waiting}
        className={`row-start-1 grid min-w-0 grid-rows-subgrid gap-y-3 rounded-sr-card border border-sr-line-light bg-sr-mist/60 p-3 md:p-5 ${span} ${
          slot === 0 ? 'col-start-1' : 'col-start-3'
        } ${slide}`}
      >
        <Picker
          id={`compare-pick-${slot + 1}`}
          label={slot === 0 ? L.pickFirst : L.pickSecond}
          value={e?.key ?? null}
          other={slot === 0 ? pair[1] : pair[0]}
          entries={entries}
          empty={slot === 1 ? L.pickSecondEmpty : undefined}
          onChange={(k) => onSlot(slot, k)}
        />
        <div className={dim}>
          {e ? (
            <Media e={e} />
          ) : (
            <div aria-hidden="true" className="grid h-24 place-items-center rounded-sr-row border-2 border-dashed border-sr-control-edge md:h-[120px] lg:h-[164px]">
              <span className="font-sr-num text-2xl font-black text-sr-mulberry">?</span>
            </div>
          )}
        </div>
        <div className={`flex min-w-0 items-center gap-2 ${dim}`}>
          {e ? (
            <>
              {e.flag && <Flag code={e.flag} className="h-3.5 w-auto shrink-0" />}
              <h3 id={headingId} className="min-w-0 text-lg font-black leading-[1.4] text-sr-mulberry md:text-xl">
                {e.name}
              </h3>
            </>
          ) : (
            <p className="text-lg font-black text-sr-mulberry">
              <span aria-hidden="true">—</span>
              <span className="sr-only">{L.waiting}</span>
            </p>
          )}
        </div>
        {rows.map((r) => (
          <dl key={r} className={`m-0 min-w-0 border-t border-sr-line-light pt-3 ${dim}`}>
            <dt className="text-[13px] font-bold leading-[1.7] text-sr-ink-muted">{L.rows[r]}</dt>
            <dd className="m-0 mt-1 break-words text-sm font-black leading-[1.75] text-sr-mulberry">
              {e ? (
                <Cell e={e} row={r} link={r === firstMissing} />
              ) : (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="sr-only">{L.waiting}</span>
                </>
              )}
            </dd>
          </dl>
        ))}
        <div className={`min-w-0 border-t border-sr-line-light pt-3 text-xs leading-[1.85] text-sr-ink-muted ${dim}`}>
          {e && (
            <>
              <p>
                {L.reviewed}: <time dateTime={isoDate(e.updated)}>{faDate(e.updated)}</time>
              </p>
              <Link href={e.href} className={`mt-1 inline-flex min-h-11 items-center gap-1 text-[13px] font-extrabold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-[6px] hover:decoration-[3px] ${focusNavy}`}>
                <SrLatin text={e.linkText} />
              </Link>
            </>
          )}
        </div>
      </section>
    );
  };

  return (
    <section
      id="compare"
      aria-labelledby="compare-heading"
      onKeyDown={onKeyDown}
      className="relative mb-9 overflow-hidden rounded-sr-panel border-2 border-sr-saffron bg-white px-4 pb-6 pt-5 shadow-sr-panel motion-safe:animate-[fadeUp_250ms_cubic-bezier(0.22,1,0.36,1)_both] md:px-8 md:pb-8 md:pt-7"
    >
      {/* Ticket notches over the perforation (decorative). */}
      <span aria-hidden="true" className="absolute -top-3.5 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full border-2 border-sr-saffron bg-sr-mist" />
      <span aria-hidden="true" className="absolute -bottom-3.5 left-1/2 h-7 w-7 -translate-x-1/2 rounded-full border-2 border-sr-saffron bg-sr-mist" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="compare-heading" ref={headingRef} tabIndex={-1} className="text-xl font-black leading-[1.5] text-sr-mulberry focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-mulberry md:text-2xl">
          {L.panelHeading}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {b && (
            <button type="button" onClick={onClearSecond} className={`inline-flex min-h-11 items-center rounded-full border border-sr-control-edge px-4 text-[13px] font-extrabold text-sr-mulberry transition-colors duration-150 hover:border-sr-mulberry ${focusNavy}`}>
              {L.clearSecond}
            </button>
          )}
          <button type="button" onClick={onClose} className={`inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sr-mulberry px-4 text-[13px] font-extrabold text-white transition-colors duration-150 hover:bg-sr-mulberry-deep ${focusNavy}`}>
            <X aria-hidden="true" className="h-4 w-4" />
            {L.close}
          </button>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {b ? L.pairAnnounce(a.name, b.name) : ''}
      </p>

      {/* The pair's arc, first flag → second (decorative, creative detail 2). */}
      <div aria-hidden="true" className="relative mx-[22%] mb-2 mt-4 h-10">
        <svg viewBox="0 0 400 40" preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <mask id="compare-arc" maskUnits="userSpaceOnUse" x="-10" y="-20" width="420" height="70">
              <path
                d="M 396 32 Q 200 -6, 4 32"
                fill="none"
                stroke="white"
                strokeWidth="16"
                strokeDasharray="420"
                className={`transition-[stroke-dashoffset] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${b ? '[stroke-dashoffset:0]' : '[stroke-dashoffset:210]'}`}
              />
            </mask>
          </defs>
          <path d="M 396 32 Q 200 -6, 4 32" mask="url(#compare-arc)" fill="none" strokeWidth="2" strokeDasharray="0.1 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-sr-gold-dark" />
        </svg>
        <span className="absolute right-0 top-[80%] flex -translate-y-1/2 translate-x-1/2 items-center">
          {a.flag ? <Flag code={a.flag} className="h-3 w-auto shadow-sr-card" /> : <span className="h-2.5 w-2.5 rounded-full bg-sr-mulberry" />}
        </span>
        <span className="absolute left-0 top-[80%] -translate-x-1/2 -translate-y-1/2">
          {b ? (
            <span className="flex items-center gap-1 motion-safe:animate-sr-fade motion-safe:[animation-delay:300ms]">
              {b.flag ? <Flag code={b.flag} className="h-3 w-auto shadow-sr-card" /> : <span className="h-2.5 w-2.5 rounded-full bg-sr-saffron ring-2 ring-sr-saffron/35" />}
            </span>
          ) : (
            <span className="grid h-6 w-6 place-items-center rounded-full border-2 border-dashed border-sr-gold-dark bg-white font-sr-num text-xs font-black text-sr-mulberry">?</span>
          )}
        </span>
      </div>

      <div className="relative grid grid-cols-[minmax(0,1fr)_44px_minmax(0,1fr)] gap-y-3 md:grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)]">
        {column(a, 0)}
        {/* Perforation + swap (creative detail 1). */}
        <div aria-hidden="true" className={`col-start-2 row-start-1 flex justify-center ${span}`}>
          <span className="h-full w-0 border-s-2 border-dotted border-sr-saffron" />
        </div>
        <div className="z-[1] col-start-2 row-start-1 self-end justify-self-center pb-0.5">
          <button
            type="button"
            onClick={onSwap}
            disabled={!b}
            aria-label={L.swap}
            className={`grid h-11 w-11 place-items-center rounded-full border-2 border-sr-saffron bg-white text-sr-mulberry shadow-sr-card transition-colors duration-150 hover:bg-sr-saffron disabled:cursor-not-allowed disabled:border-sr-line-light disabled:text-sr-ink-muted disabled:hover:bg-white ${focusNavy}`}
          >
            <span aria-hidden="true" className={`block font-sr-num text-lg leading-none transition-transform duration-[250ms] motion-reduce:transition-none ${swapGen % 2 ? 'rotate-180' : ''}`}>
              ⇄
            </span>
          </button>
        </div>
        {column(b, 1)}
      </div>

      <p className="mt-5 text-xs leading-[1.9] text-sr-ink-muted">{L.sourceNote}</p>
    </section>
  );
}
