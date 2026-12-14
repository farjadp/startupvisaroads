// ============================================================================
// lib/booking/slots.ts
// Free slots = working hours (in the rules' zone) − busy times (Google
// free/busy + our own live bookings), each busy interval widened by the
// buffer, − closed dates (Ontario statutory holidays, lib/booking/holidays.ts),
// − anything inside the minimum notice or past the window. Pure and
// client-safe; the server is the only caller that decides what is bookable.
// ============================================================================
import type { Rules } from './config';
import { addDays, dateKeyIn, parseDateKey, wallToInstant, weekdayOf } from './time';

export type Interval = { start: number; end: number };
export type Slot = { start: string; end: string };

export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

/** Every bookable slot between now and the end of the window, in start order. */
export function generateSlots(rules: Rules, now: Date, busy: readonly Interval[]): Slot[] {
  const earliest = now.getTime() + rules.noticeHours * 3_600_000;
  const today = dateKeyIn(now, rules.zone);
  const lastDay = addDays(today, rules.maxDays);
  const durMs = rules.durationMin * 60_000;
  const bufMs = rules.bufferMin * 60_000;
  const out: Slot[] = [];

  for (let key = today; key <= lastDay; key = addDays(key, 1)) {
    if (!rules.days.includes(weekdayOf(key)) || rules.closed?.includes(key)) continue;
    const { y, m, d } = parseDateKey(key);
    for (let min = rules.open; min + rules.durationMin <= rules.close; min += rules.stepMin) {
      const start = wallToInstant({ y, m, d, hh: Math.floor(min / 60), mm: min % 60 }, rules.zone);
      if (!start) continue; // skipped by a clock change
      const s = start.getTime();
      if (s < earliest) continue;
      const guarded: Interval = { start: s - bufMs, end: s + durMs + bufMs };
      if (busy.some((b) => overlaps(guarded, b))) continue;
      out.push({ start: new Date(s).toISOString(), end: new Date(s + durMs).toISOString() });
    }
  }
  return out;
}

/**
 * The working hours of every open day in the window (closed dates and
 * weekends left out), as UTC intervals. Public information: the page uses
 * them to tell a closed day («تعطیل») from a fully booked one («پر»).
 */
export function workingWindows(rules: Rules, now: Date): Interval[] {
  const today = dateKeyIn(now, rules.zone);
  const lastDay = addDays(today, rules.maxDays);
  const out: Interval[] = [];
  for (let key = today; key <= lastDay; key = addDays(key, 1)) {
    if (!rules.days.includes(weekdayOf(key)) || rules.closed?.includes(key)) continue;
    const { y, m, d } = parseDateKey(key);
    const a = wallToInstant({ y, m, d, hh: Math.floor(rules.open / 60), mm: rules.open % 60 }, rules.zone);
    const b = wallToInstant({ y, m, d, hh: Math.floor(rules.close / 60), mm: rules.close % 60 }, rules.zone);
    if (a && b && b > a) out.push({ start: a.getTime(), end: b.getTime() });
  }
  return out;
}

/** Date keys (in `tz`) that working hours touch: any other day shows as closed. */
export function workingDayKeys(windows: readonly Interval[], tz: string): Set<string> {
  const keys = new Set<string>();
  for (const w of windows) {
    const last = dateKeyIn(w.end - 1, tz);
    for (let k = dateKeyIn(w.start, tz); k <= last; k = addDays(k, 1)) keys.add(k);
  }
  return keys;
}

/** The window the slots can fall in, for the free/busy query. */
export function slotWindow(rules: Rules, now: Date): { from: Date; to: Date } {
  return { from: now, to: new Date(now.getTime() + (rules.maxDays + 2) * 86_400_000) };
}

/** Is this exact start one we offer right now? The server never books a time it did not generate. */
export function isOffered(slots: readonly Slot[], startIso: string): Slot | null {
  const t = Date.parse(startIso);
  if (Number.isNaN(t)) return null;
  return slots.find((s) => Date.parse(s.start) === t) ?? null;
}

/** Group slots by calendar date in the viewer's zone: a slot after midnight there lands on the next date. */
export function groupByDay(slots: readonly Slot[], tz: string): Map<string, Slot[]> {
  const days = new Map<string, Slot[]>();
  for (const s of slots) {
    const key = dateKeyIn(Date.parse(s.start), tz);
    const list = days.get(key);
    if (list) list.push(s);
    else days.set(key, [s]);
  }
  return days;
}
