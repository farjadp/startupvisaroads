'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrTimeStep.tsx
// Step 2, our own calendar (spec 19-1 §5.6 row 2):
//  - one line «زمان‌ها به وقت ‹zone›» with the time there now (the only
//    clock) and «تغییر», which reveals the zone select (device zone by
//    default, common zones first, then every IANA zone, DST-correct offsets);
//  - the day grid one week at a time (role="grid", Saturday first, RTL
//    arrows) with previous/next week; the three-week window is unchanged;
//    Jalali day big with the Gregorian beside it; days with no free time
//    still open, to say so and point to the next free day; cells stay
//    ≥ 44px wide at 390 (tight gap, grid bleeds 6px into the panel padding);
//  - the day's slots as a native radio group in the chosen zone (Persian
//    digits); a slot that is after midnight there sits on the next date;
//  - loading = skeletons (no spinner), error = retry + Google + Telegram.
// Nothing is announced on load; the chosen-time line speaks only after a pick.
// ============================================================================
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarX2, ChevronLeft, ChevronRight, RefreshCw, Send } from 'lucide-react';
import type { Slot } from '@/lib/booking/slots';
import { groupByDay, workingDayKeys, type Interval } from '@/lib/booking/slots';
import { addDays, dateKeyIn, noonOf, offsetLabel, rowOf, weekdayOf, weekRows, dayForWeek } from '@/lib/booking/time';
import { msToNextMinute } from '@/lib/silk-road/booking';
import { GOLD, PRIMARY, QUIET, RING } from './ui';
import SrTwoClocks from './SrTwoClocks';
import SrWhoAttends from './SrWhoAttends';
import type { Attendee } from '@/lib/booking/attendance';
import { useBookingCopy } from './copy';

/** `open`: working-hour windows from the server, to tell a closed day from a full one (absent = unknown → «پر»). */
export type SlotsState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; slots: Slot[]; open?: Interval[] };

/** Column of a date key in a week that starts on `weekStart` (6 = Saturday, 1 = Monday). */
const colOf = (key: string, weekStart: number) => (weekdayOf(key) - weekStart + 7) % 7;

function zoneLabel(tz: string, now: Date, ZONE_NAMES: Record<string, string>): string {
  const name = ZONE_NAMES[tz];
  return `${name ? `${name} · ` : ''}${tz.replace(/_/g, ' ')} (${offsetLabel(now, tz)})`;
}

function allZones(COMMON_ZONES: string[]): string[] {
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
  businessZone,
  crew,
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
  businessZone: string;
  /** The team for «who attends» under the chosen time; none = no card. */
  crew?: Attendee[];
}) {
  const copy = useBookingCopy();
  const { flow: C, zoneNames: ZONE_NAMES, commonZones: COMMON_ZONES, fmt } = copy;
  const rtl = copy.dir === 'rtl';
  const now = useMemo(() => new Date(), []);
  const dayLabel = fmt.dayLabel;
  const dayShort = fmt.dayShort;
  const zones = useMemo(() => {
    const common = COMMON_ZONES.filter((z) => z !== tz).slice(0);
    const rest = allZones(COMMON_ZONES).filter((z) => !COMMON_ZONES.includes(z) && z !== tz);
    return { common, rest };
  }, [tz, COMMON_ZONES]);
  const [picked, setPicked] = useState(false);
  const [needSlot, setNeedSlot] = useState(false);
  const slotRefs = useRef<HTMLInputElement[]>([]);

  const ready = state.status === 'ready' ? state.slots : null;
  const byDay = useMemo(() => (ready ? groupByDay(ready, tz) : new Map<string, Slot[]>()), [ready, tz]);
  const openWindows = state.status === 'ready' ? state.open : undefined;
  const workKeys = useMemo(() => (openWindows ? workingDayKeys(openWindows, tz) : null), [openWindows, tz]);
  /** No working hours touch this day (weekend, holiday): «تعطیل», not «پر». */
  const isOff = (key: string) => Boolean(workKeys && !workKeys.has(key));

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

  // Month caption: Jalali months of the window, then Gregorian (English: one calendar).
  const caption = useMemo(() => fmt.caption(days[0], days[days.length - 1]), [days, fmt]);

  // Grid rows (weeks), Saturday first (Monday in English); null = outside the window.
  const weeks = useMemo(() => weekRows(days, copy.weekStart), [days, copy.weekStart]);
  // One week on screen (design QA 7). It follows the chosen day (keyboard, «next free day», a zone change).
  const [week, setWeek] = useState(0);
  useEffect(() => setWeek(rowOf(weeks, day)), [weeks, day]);
  const shown = weeks[Math.min(week, weeks.length - 1)] ?? [];
  const weekDays = shown.filter((k): k is string => Boolean(k));
  const weekCaption = weekDays.length ? C.time.weekRange(fmt.weekEdge(weekDays[0]), fmt.weekEdge(weekDays[weekDays.length - 1])) : '';
  // The only clock: the time now in the visitor's zone, filled on the client and ticking on the minute.
  const [clock, setClock] = useState<number | null>(null);
  useEffect(() => {
    let interval: number | undefined;
    setClock(Date.now());
    const first = window.setTimeout(() => {
      setClock(Date.now());
      interval = window.setInterval(() => setClock(Date.now()), 60_000);
    }, msToNextMinute(new Date()));
    return () => {
      window.clearTimeout(first);
      if (interval) window.clearInterval(interval);
    };
  }, []);
  // Paging re-picks the day inside the new week, so the slot list below always matches the grid.
  const goWeek = (to: number) => {
    const w = Math.max(0, Math.min(weeks.length - 1, to));
    setWeek(w);
    const pick = dayForWeek(weeks[w] ?? [], (k) => byDay.get(k)?.length ?? 0);
    if (pick && pick !== day) onDay(pick);
  };
  const [zoneOpen, setZoneOpen] = useState(false);
  const zoneSelect = useRef<HTMLSelectElement>(null);

  const cellRefs = useRef(new Map<string, HTMLDivElement>());
  const focusDay = (key: string) => {
    onDay(key);
    requestAnimationFrame(() => cellRefs.current.get(key)?.focus());
  };
  const onGridKey = (e: React.KeyboardEvent, key: string) => {
    const i = days.indexOf(key);
    const col = colOf(key, copy.weekStart);
    let j: number | null = null;
    switch (e.key) {
      case 'ArrowLeft':
        j = rtl ? i + 1 : i - 1;
        break;
      case 'ArrowRight':
        j = rtl ? i - 1 : i + 1;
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

      <div className="flex flex-col gap-2">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] font-bold leading-[1.8] text-sr-mulberry-ink">
          <span>
            {C.time.zoneLine} <bdi className="font-black text-sr-mulberry">{ZONE_NAMES[tz] ?? tz.replace(/_/g, ' ')}</bdi>
            {clock !== null && ' '}
            {clock !== null && <span className="ms-1 text-[13px] font-bold text-sr-ink-muted">{C.time.nowThere(fmt.time(clock, tz))}</span>}
          </span>
          <button
            type="button"
            aria-expanded={zoneOpen}
            aria-controls="booking-zone-box"
            onClick={() => {
              setZoneOpen((o) => !o);
              if (!zoneOpen) requestAnimationFrame(() => zoneSelect.current?.focus());
            }}
            className={`${QUIET} min-h-11 text-[13.5px]`}
          >
            {C.time.zoneChange}
          </button>
        </p>
        <div id="booking-zone-box" hidden={!zoneOpen} className={`${zoneOpen ? 'flex' : 'hidden'} flex-col gap-1.5 motion-safe:animate-sr-fade`}>
          <label htmlFor="booking-zone" className="text-[13.5px] font-extrabold text-sr-mulberry">
            {C.time.zoneLabel}
          </label>
          <select
            ref={zoneSelect}
            id="booking-zone"
            value={tz}
            onChange={(e) => onZone(e.target.value)}
            aria-describedby="booking-zone-hint"
            className={`block min-h-12 w-full max-w-xl rounded-sr-card border-[1.5px] border-sr-control-edge bg-white px-3 text-[14.5px] font-bold text-sr-mulberry-ink hover:border-sr-mulberry ${RING}`}
          >
            <option value={tz}>{zoneLabel(tz, now, ZONE_NAMES)}</option>
            <optgroup label={C.time.zoneCommon}>
              {zones.common.map((z) => (
                <option key={z} value={z}>
                  {zoneLabel(z, now, ZONE_NAMES)}
                </option>
              ))}
            </optgroup>
            <optgroup label={C.time.zoneAll}>
              {zones.rest.map((z) => (
                <option key={z} value={z}>
                  {zoneLabel(z, now, ZONE_NAMES)}
                </option>
              ))}
            </optgroup>
          </select>
          <p id="booking-zone-hint" className="text-[12.5px] leading-[1.7] text-sr-ink-muted">
            {C.time.zoneHint}
          </p>
        </div>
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
              {copy.telegram}
            </a>
          </div>
        </div>
      ) : (
        <>
          <div aria-busy={state.status === 'loading'} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 id="booking-days" className="text-[16px] font-black text-sr-mulberry">
                {C.time.daysLabel}{' '}
                <span className="ms-1 text-[13.5px] font-extrabold text-sr-mulberry-ink">{caption.main}</span>
                {caption.second !== null && ' '}
                {caption.second !== null && <span className="ms-1 text-[12.5px] font-bold text-sr-ink-muted">({caption.second})</span>}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goWeek(week - 1)}
                  disabled={week <= 0}
                  aria-label={C.time.prevWeek}
                  className={`grid size-11 place-items-center rounded-full text-sr-mulberry hover:bg-sr-blush disabled:cursor-not-allowed disabled:text-sr-ink-muted/50 disabled:hover:bg-transparent ${RING}`}
                >
                  {rtl ? <ChevronRight aria-hidden="true" className="size-5" /> : <ChevronLeft aria-hidden="true" className="size-5" />}
                </button>
                <p aria-live="polite" className="min-w-[8.5rem] text-center text-[13px] font-extrabold text-sr-mulberry-ink">
                  {weekCaption}
                </p>
                <button
                  type="button"
                  onClick={() => goWeek(week + 1)}
                  disabled={week >= weeks.length - 1}
                  aria-label={C.time.nextWeek}
                  className={`grid size-11 place-items-center rounded-full text-sr-mulberry hover:bg-sr-blush disabled:cursor-not-allowed disabled:text-sr-ink-muted/50 disabled:hover:bg-transparent ${RING}`}
                >
                  {rtl ? <ChevronLeft aria-hidden="true" className="size-5" /> : <ChevronRight aria-hidden="true" className="size-5" />}
                </button>
              </div>
            </div>
            <p id="booking-days-hint" className="sr-only">
              {C.time.daysHint}
            </p>

            <div role="grid" aria-labelledby="booking-days" aria-describedby="booking-days-hint" aria-readonly="true" className="-mx-1.5 flex flex-col gap-1.5 sm:mx-0">
              <div role="row" className="grid grid-cols-7 gap-[3px] sm:gap-1.5">
                {copy.week.map((w) => (
                  <div key={w.s} role="columnheader" aria-label={w.l} className="pb-0.5 text-center text-[12px] font-extrabold text-sr-ink-muted">
                    {w.s}
                  </div>
                ))}
              </div>
              {[shown].map((row) => (
                <div role="row" key={week} className="grid grid-cols-7 gap-[3px] motion-safe:animate-sr-fade sm:gap-1.5">
                  {row.map((key, c) => {
                    if (!key) return <div role="gridcell" key={`x${c}`} aria-hidden="true" className="min-h-[58px]" />;
                    const free = byDay.get(key)?.length ?? 0;
                    const sel = key === day;
                    const loading = state.status === 'loading';
                    const cell = fmt.cell(key);
                    return (
                      <div
                        role="gridcell"
                        key={key}
                        ref={(el) => {
                          if (el) cellRefs.current.set(key, el);
                          else cellRefs.current.delete(key);
                        }}
                        tabIndex={sel || ((!day || !weekDays.includes(day)) && key === weekDays[0]) ? 0 : -1}
                        aria-selected={sel}
                        aria-label={`${dayLabel(key)}${copy.sep}${loading ? C.time.loading : free ? C.time.dayFree(free) : isOff(key) ? C.time.dayOff : C.time.dayFull}`}
                        onClick={() => onDay(key)}
                        onKeyDown={(e) => onGridKey(e, key)}
                        className={`relative flex min-h-[58px] cursor-pointer select-none flex-col items-center justify-center rounded-sr-card border-[1.5px] transition-colors duration-150 motion-reduce:transition-none ${RING} ${
                          loading
                            ? 'animate-pulse border-transparent bg-sr-blush motion-reduce:animate-none'
                            : sel
                              ? 'border-sr-mulberry bg-sr-mulberry text-white shadow-sr-card'
                              : free
                                ? 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-saffron'
                                : isOff(key)
                                  ? 'border-dashed border-sr-line-light bg-transparent text-sr-ink-muted'
                                  : 'border-transparent bg-sr-blush-tint text-sr-ink-muted hover:border-sr-line-light'
                        }`}
                      >
                        {!loading && (
                          <>
                            <span aria-hidden="true" className={`text-[17px] font-black leading-none ${sel ? 'text-sr-saffron' : ''}`}>
                              {cell.big}
                            </span>
                            <span aria-hidden="true" className={`mt-1 font-sr-num text-[11px] font-bold leading-none ${sel ? 'text-white/80' : 'text-sr-ink-muted'}`}>
                              {cell.small}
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
                  {fmt.date2(noonOf(day), 'UTC') !== null && ' '}
                  {fmt.date2(noonOf(day), 'UTC') !== null && <span className="ms-1 text-[12.5px] font-bold text-sr-ink-muted">{fmt.date2(noonOf(day), 'UTC')}</span>}
                </legend>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
                  {daySlots.map((s, i) => {
                    const t = Date.parse(s.start);
                    const on = chosen === t;
                    return (
                      <label
                        key={s.start}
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
                        <span className={`text-[18px] font-black leading-none tabular-nums ${on ? 'text-sr-saffron' : 'text-sr-mulberry'}`}>{fmt.time(t, tz)}</span>
                        <span className={`mt-1.5 text-[12px] font-bold ${on ? 'text-white/85' : 'text-sr-ink-muted'}`}>
                          {C.time.slotEnd(fmt.time(Date.parse(s.end), tz))}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : day ? (
              <div className="flex flex-col items-start gap-3 rounded-sr-panel border border-dashed border-sr-line-light bg-sr-blush-tint p-5">
                <p className="text-[15px] font-black text-sr-mulberry">{isOff(day) ? C.time.emptyOff : C.time.empty}</p>
                {nextFree ? (
                  <button type="button" onClick={() => focusDay(nextFree)} className={PRIMARY}>
                    {C.time.nextDay(dayShort(nextFree))}
                  </button>
                ) : (
                  <p className="text-[14px] leading-[1.9] text-sr-mulberry-ink">
                    {C.time.emptyWindow}{' '}
                    <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={QUIET}>
                      {copy.telegram}
                    </a>
                  </p>
                )}
              </div>
            ) : null}
          </div>

          <p role="status" className="min-h-[1.9em] text-[14px] font-bold leading-[1.9] text-sr-mulberry">
            {picked && chosen !== null
              ? `${C.time.chosen(fmt.when(chosen, tz))}${tz !== businessZone ? ` · ${C.time.toronto(fmt.time(chosen, businessZone))}` : ''}`
              : ''}
          </p>
          {chosen !== null && (
            <div className="-mt-2 flex flex-col gap-2">
              <SrTwoClocks t={chosen} tz={tz} businessZone={businessZone} />
              <SrWhoAttends t={chosen} crew={crew} />
              <p className="flex flex-wrap items-center gap-x-2 text-[12.5px] font-bold leading-[1.8] text-sr-ink-muted">
                {C.time.zoneCheck}
                <button
                  type="button"
                  onClick={() => {
                    setZoneOpen(true);
                    requestAnimationFrame(() => zoneSelect.current?.focus());
                  }}
                  className={`${QUIET} min-h-11 text-[12.5px]`}
                >
                  {C.time.zoneChange}
                </button>
              </p>
            </div>
          )}
        </>
      )}

      {state.status !== 'error' && (
        <div className="flex flex-wrap items-center gap-4 border-t border-sr-line-light pt-4">
          <button type="button" onClick={next} aria-disabled={!start} className={PRIMARY}>
            {C.time.next}
            <span aria-hidden="true">{copy.arrowNext}</span>
          </button>
          {needSlot && (
            <p id="booking-need-slot" role="alert" className="text-[13.5px] font-bold text-sr-danger">
              {C.time.pickFirst}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
