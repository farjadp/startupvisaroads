'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrTimeStep.tsx
// Step 2, our own calendar (spec 19-1 §5.6 row 2):
//  - zone select: the device zone by default, common zones first, then every
//    IANA zone; labels carry today's offset from Intl (DST-correct);
//  - a two/three-week day grid (role="grid", Saturday first, RTL arrows),
//    Jalali day big with the Gregorian beside it; days with no free time
//    still open, to say so and point to the next free day;
//  - the day's slots as a native radio group in the chosen zone (Persian
//    digits); a slot that is after midnight there sits on the next date;
//  - loading = skeletons (no spinner), error = retry + Google + Telegram.
// Nothing is announced on load; the chosen-time line speaks only after a pick.
// ============================================================================
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarX2, RefreshCw, Send } from 'lucide-react';
import { flow as C, ZONE_NAMES, COMMON_ZONES } from '@/content/fa/booking';
import type { Slot } from '@/lib/booking/slots';
import { groupByDay } from '@/lib/booking/slots';
import { addDays, dateKeyIn, faGregorianDate, faJalaliDate, faTime, jalaliParts, noonOf, offsetLabel, parseDateKey, weekdayOf } from '@/lib/booking/time';
import { GOLD, PRIMARY, QUIET, RING } from './ui';

export type SlotsState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; slots: Slot[] };

const WEEK = [
  { s: 'ش', l: 'شنبه' },
  { s: 'ی', l: 'یکشنبه' },
  { s: 'د', l: 'دوشنبه' },
  { s: 'س', l: 'سه‌شنبه' },
  { s: 'چ', l: 'چهارشنبه' },
  { s: 'پ', l: 'پنجشنبه' },
  { s: 'ج', l: 'جمعه' },
];
/** Saturday-first column of a date key. */
const colOf = (key: string) => (weekdayOf(key) + 1) % 7;

function zoneLabel(tz: string, now: Date): string {
  const name = ZONE_NAMES[tz];
  return `${name ? `${name} · ` : ''}${tz.replace(/_/g, ' ')} (${offsetLabel(now, tz)})`;
}

function allZones(): string[] {
  try {
    const intl = Intl as unknown as { supportedValuesOf?: (k: string) => string[] };
    return intl.supportedValuesOf?.('timeZone') ?? COMMON_ZONES;
  } catch {
    return COMMON_ZONES;
  }
}

export default function SrTimeStep({
  state,
  tz,
  day,
  start,
  takenNotice,
  onZone,
  onDay,
  onSlot,
  onNext,
  onRetry,
  onFallback,
  telegramUrl,
  clocks,
  businessZone,
}: {
  state: SlotsState;
  tz: string;
  day: string | null;
  start: string | null;
  /** «This time was just taken»: shown and focused by the parent. */
  takenNotice: React.ReactNode;
  onZone: (tz: string) => void;
  onDay: (key: string) => void;
  onSlot: (iso: string) => void;
  onNext: () => void;
  onRetry: () => void;
  onFallback: () => void;
  telegramUrl: string;
  clocks: React.ReactNode;
  businessZone: string;
}) {
  const now = useMemo(() => new Date(), []);
  const zones = useMemo(() => {
    const common = COMMON_ZONES.filter((z) => z !== tz).slice(0);
    const rest = allZones().filter((z) => !COMMON_ZONES.includes(z) && z !== tz);
    return { common, rest };
  }, [tz]);
  const [picked, setPicked] = useState(false);
  const [needSlot, setNeedSlot] = useState(false);
  const slotRefs = useRef<HTMLInputElement[]>([]);

  const ready = state.status === 'ready' ? state.slots : null;
  const byDay = useMemo(() => (ready ? groupByDay(ready, tz) : new Map<string, Slot[]>()), [ready, tz]);

  // Window: today (in the chosen zone) to the last date with a slot, at least two weeks.
  const days = useMemo(() => {
    const first = dateKeyIn(now, tz);
    const lastSlot = ready && ready.length ? dateKeyIn(Date.parse(ready[ready.length - 1].start), tz) : first;
    const last = lastSlot > addDays(first, 13) ? lastSlot : addDays(first, 13);
    const out: string[] = [];
    for (let k = first; k <= last; k = addDays(k, 1)) out.push(k);
    return out;
  }, [now, tz, ready]);

  // Default day: the first with free time (once, when the slots arrive or the zone changes the dates).
  useEffect(() => {
    if (!ready) return;
    if (day && days.includes(day)) return;
    const firstFree = days.find((k) => (byDay.get(k)?.length ?? 0) > 0) ?? days[0];
    onDay(firstFree);
  }, [ready, days, byDay, day, onDay]);

  const daySlots = day ? (byDay.get(day) ?? []) : [];
  const nextFree = day ? days.find((k) => k > day && (byDay.get(k)?.length ?? 0) > 0) : undefined;

  // Month caption: Jalali months of the window, then Gregorian.
  const caption = useMemo(() => {
    const a = jalaliParts(noonOf(days[0]), 'UTC');
    const b = jalaliParts(noonOf(days[days.length - 1]), 'UTC');
    const ga = faGregorianDate(noonOf(days[0]), 'UTC').split(' ');
    const gb = faGregorianDate(noonOf(days[days.length - 1]), 'UTC').split(' ');
    const j = a.month === b.month ? `${a.month} ${a.year}` : `${a.month}${a.year === b.year ? '' : ` ${a.year}`} – ${b.month} ${b.year}`;
    const g = ga[1] === gb[1] ? `${ga[1]} ${ga[2]}` : `${ga[1]}${ga[2] === gb[2] ? '' : ` ${ga[2]}`} – ${gb[1]} ${gb[2]}`;
    return { j, g };
  }, [days]);

  // Grid rows (weeks), Saturday first; null = outside the window.
  const weeks = useMemo(() => {
    const cells: (string | null)[] = [...Array(colOf(days[0])).fill(null), ...days];
    while (cells.length % 7) cells.push(null);
    const rows: (string | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
    return rows;
  }, [days]);

  const cellRefs = useRef(new Map<string, HTMLDivElement>());
  const focusDay = (key: string) => {
    onDay(key);
    requestAnimationFrame(() => cellRefs.current.get(key)?.focus());
  };
  const onGridKey = (e: React.KeyboardEvent, key: string) => {
    const i = days.indexOf(key);
    const col = colOf(key);
    let j: number | null = null;
    switch (e.key) {
      case 'ArrowLeft':
        j = i + 1;
        break;
      case 'ArrowRight':
        j = i - 1;
        break;
      case 'ArrowDown':
        j = i + 7;
        break;
      case 'ArrowUp':
        j = i - 7;
        break;
      case 'Home':
        j = i - col;
        break;
      case 'End':
        j = i + (6 - col);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        onDay(key);
        return;
      default:
        return;
    }
    e.preventDefault();
    j = Math.max(0, Math.min(days.length - 1, j));
    focusDay(days[j]);
  };

  const dayLabel = (key: string) => {
    const at = noonOf(key);
    return `${faJalaliDate(at, 'UTC')}، ${faGregorianDate(at, 'UTC')}`;
  };
  const dayShort = (key: string) => faJalaliDate(noonOf(key), 'UTC', false);

  const chosen = start ? Date.parse(start) : null;
  const next = () => {
    if (!start) {
      setNeedSlot(true);
      slotRefs.current[0]?.focus();
      return;
    }
    onNext();
  };

  return (
    <div className="flex flex-col gap-5">
      {takenNotice}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,330px)] xl:items-start">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="booking-zone" className="text-[13.5px] font-extrabold text-sr-mulberry">
            {C.time.zoneLabel}
          </label>
          <select
            id="booking-zone"
            value={tz}
            onChange={(e) => onZone(e.target.value)}
            aria-describedby="booking-zone-hint"
            className={`block min-h-12 w-full rounded-sr-card border-[1.5px] border-sr-control-edge bg-white px-3 text-[14.5px] font-bold text-sr-mulberry-ink hover:border-sr-mulberry ${RING}`}
          >
            <option value={tz}>{zoneLabel(tz, now)}</option>
            <optgroup label={C.time.zoneCommon}>
              {zones.common.map((z) => (
                <option key={z} value={z}>
                  {zoneLabel(z, now)}
                </option>
              ))}
            </optgroup>
            <optgroup label={C.time.zoneAll}>
              {zones.rest.map((z) => (
                <option key={z} value={z}>
                  {zoneLabel(z, now)}
                </option>
              ))}
            </optgroup>
          </select>
          <p id="booking-zone-hint" className="text-[12.5px] leading-[1.7] text-sr-ink-muted">
            {C.time.zoneHint}
          </p>
        </div>
        {clocks}
      </div>

      {state.status === 'error' ? (
        <div className="flex flex-col items-start gap-3 rounded-sr-panel border border-sr-danger/30 bg-sr-danger/[0.04] p-5">
          <p className="flex items-center gap-2 text-[15.5px] font-black text-sr-danger">
            <CalendarX2 aria-hidden="true" className="size-5" />
            {C.time.error}
          </p>
          <p className="text-[14px] leading-[1.9] text-sr-mulberry-ink">{C.time.errorLead}</p>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={onRetry} className={PRIMARY}>
              <RefreshCw aria-hidden="true" className="size-4" />
              {C.time.retry}
            </button>
            <button type="button" onClick={onFallback} className={GOLD}>
              {C.time.useGoogle}
            </button>
            <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={QUIET}>
              <Send aria-hidden="true" className="size-4" />
              تلگرام
            </a>
          </div>
        </div>
      ) : (
        <>
          <div aria-busy={state.status === 'loading'} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 id="booking-days" className="text-[16px] font-black text-sr-mulberry">
                {C.time.daysLabel}
                <span className="ms-2 text-[13.5px] font-extrabold text-sr-mulberry-ink">{caption.j}</span>
                <span className="ms-2 text-[12.5px] font-bold text-sr-ink-muted">({caption.g})</span>
              </h3>
              <p id="booking-days-hint" className="text-[12px] text-sr-ink-muted">
                {C.time.daysHint}
              </p>
            </div>

            <div role="grid" aria-labelledby="booking-days" aria-describedby="booking-days-hint" aria-readonly="true" className="flex flex-col gap-1.5">
              <div role="row" className="grid grid-cols-7 gap-1.5">
                {WEEK.map((w) => (
                  <div key={w.s} role="columnheader" aria-label={w.l} className="pb-0.5 text-center text-[12px] font-extrabold text-sr-ink-muted">
                    {w.s}
                  </div>
                ))}
              </div>
              {weeks.map((row, r) => (
                <div role="row" key={r} className="grid grid-cols-7 gap-1.5">
                  {row.map((key, c) => {
                    if (!key) return <div role="gridcell" key={`x${c}`} aria-hidden="true" className="min-h-[58px]" />;
                    const free = byDay.get(key)?.length ?? 0;
                    const sel = key === day;
                    const loading = state.status === 'loading';
                    const j = jalaliParts(noonOf(key), 'UTC');
                    const g = parseDateKey(key).d;
                    return (
                      <div
                        role="gridcell"
                        key={key}
                        ref={(el) => {
                          if (el) cellRefs.current.set(key, el);
                          else cellRefs.current.delete(key);
                        }}
                        tabIndex={sel || (!day && key === days[0]) ? 0 : -1}
                        aria-selected={sel}
                        aria-label={`${dayLabel(key)}، ${loading ? C.time.loading : free ? C.time.dayFree(free) : C.time.dayFull}`}
                        onClick={() => onDay(key)}
                        onKeyDown={(e) => onGridKey(e, key)}
                        className={`relative flex min-h-[58px] cursor-pointer select-none flex-col items-center justify-center rounded-sr-card border-[1.5px] transition-colors duration-150 motion-reduce:transition-none ${RING} ${
                          loading
                            ? 'animate-pulse border-transparent bg-sr-blush motion-reduce:animate-none'
                            : sel
                              ? 'border-sr-mulberry bg-sr-mulberry text-white shadow-sr-card'
                              : free
                                ? 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-saffron'
                                : 'border-transparent bg-sr-blush-tint text-sr-ink-muted hover:border-sr-line-light'
                        }`}
                      >
                        {!loading && (
                          <>
                            <span aria-hidden="true" className={`text-[17px] font-black leading-none ${sel ? 'text-sr-saffron' : ''}`}>
                              {j.day}
                            </span>
                            <span aria-hidden="true" className={`mt-1 font-sr-num text-[11px] font-bold leading-none ${sel ? 'text-white/80' : 'text-sr-ink-muted'}`}>
                              {g}
                            </span>
                            <span aria-hidden="true" className={`absolute bottom-1.5 size-1.5 rounded-full ${free ? (sel ? 'bg-sr-saffron' : 'bg-sr-gold-dark') : 'bg-transparent'}`} />
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          <div className="min-h-[148px]">
            {state.status === 'loading' ? (
              <div aria-hidden="true" className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 8 }, (_, i) => (
                  <span key={i} className="h-[62px] animate-pulse rounded-sr-card bg-sr-blush motion-reduce:animate-none" />
                ))}
              </div>
            ) : day && daySlots.length > 0 ? (
              <fieldset key={`${day}-${tz}`} className="m-0 min-w-0 border-0 p-0 motion-safe:animate-sr-fade">
                <legend className="mb-3 text-[15px] font-black text-sr-mulberry">
                  {C.time.slotsLabel(dayShort(day))}
                  <span className="ms-2 text-[12.5px] font-bold text-sr-ink-muted">{faGregorianDate(noonOf(day), 'UTC')}</span>
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {daySlots.map((s, i) => {
                    const t = Date.parse(s.start);
                    const on = chosen === t;
                    return (
                      <label
                        key={s.start}
                        title={`${businessZone}: ${faTime(t, businessZone)}`}
                        className={`group relative flex min-h-[62px] cursor-pointer flex-col items-center justify-center rounded-sr-card border-[1.5px] px-2 py-2 transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry motion-reduce:transition-none ${
                          on ? 'border-sr-mulberry bg-sr-mulberry shadow-sr-card' : 'border-sr-line-light bg-sr-blush-tint hover:border-sr-saffron hover:bg-white'
                        }`}
                      >
                        <input
                          ref={(el) => {
                            if (el) slotRefs.current[i] = el;
                          }}
                          type="radio"
                          name="booking-slot"
                          value={s.start}
                          checked={on}
                          onChange={() => {
                            setPicked(true);
                            setNeedSlot(false);
                            onSlot(s.start);
                          }}
                          aria-describedby={needSlot ? 'booking-need-slot' : undefined}
                          className="sr-only"
                        />
                        <span className={`text-[18px] font-black leading-none tabular-nums ${on ? 'text-sr-saffron' : 'text-sr-mulberry'}`}>{faTime(t, tz)}</span>
                        <span className={`mt-1.5 text-[12px] font-bold ${on ? 'text-white/85' : 'text-sr-ink-muted'}`}>
                          {C.time.slotEnd(faTime(Date.parse(s.end), tz))}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : day ? (
              <div className="flex flex-col items-start gap-3 rounded-sr-panel border border-dashed border-sr-line-light bg-sr-blush-tint p-5">
                <p className="text-[15px] font-black text-sr-mulberry">{C.time.empty}</p>
                {nextFree ? (
                  <button type="button" onClick={() => focusDay(nextFree)} className={PRIMARY}>
                    {C.time.nextDay(dayShort(nextFree))}
                  </button>
                ) : (
                  <p className="text-[14px] leading-[1.9] text-sr-mulberry-ink">
                    {C.time.emptyWindow}{' '}
                    <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={QUIET}>
                      تلگرام
                    </a>
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <p role="status" className="min-h-[1.9em] text-[14px] font-bold leading-[1.9] text-sr-mulberry">
            {picked && chosen !== null
              ? `${C.time.chosen(`${faJalaliDate(chosen, tz)} (${faGregorianDate(chosen, tz)})، ساعت ${faTime(chosen, tz)}`)}${tz !== businessZone ? ` · ${C.time.toronto(faTime(chosen, businessZone))}` : ''}`
              : ''}
          </p>
        </>
      )}

      {state.status !== 'error' && (
        <div className="flex flex-wrap items-center gap-4 border-t border-sr-line-light pt-4">
          <button type="button" onClick={next} aria-disabled={!start} className={PRIMARY}>
            {C.time.next}
            <span aria-hidden="true">←</span>
          </button>
          {needSlot && (
            <p id="booking-need-slot" className="text-[13.5px] font-bold text-sr-danger">
              {C.time.pickFirst}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
