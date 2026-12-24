// ============================================================================
// lib/booking/slots.ts
// Free slots = working hours (in the rules' zone) − busy times (Google
// free/busy + our own live bookings), each busy interval widened by the
// buffer, − closed dates (Ontario statutory holidays, lib/booking/holidays.ts),
// − anything inside the minimum notice or past the window. Pure and
// client-safe; the server is the only caller that decides what is bookable.
//
// Curated days (rules.curated, Farjad 24 Dec 2026): instead of every free hour,
// each day offers one to four times, picked at random inside the team's
// windows and stable for that day. Picks are free in the calendar; a pick that
// turns busy gives its place to the next time in that day's order.
// ============================================================================
import type { Curated, Rules } from './config';
import { addDays, dateKeyIn, parseDateKey, wallToInstant, weekdayOf } from './time';

export type Interval = { start: number; end: number };
export type Slot = { start: string; end: string };

export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

/** A small, stable string hash (cyrb53): the same day always gets the same picks. */
export function seededHash(text: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/** How many times a day offers: mostly three or four, sometimes two, now and then one. */
export function picksForDay(seed: string, day: string): number {
  const r = seededHash(`${seed}|count|${day}`) % 100;
  return r < 8 ? 1 : r < 20 ? 2 : r < 60 ? 3 : 4;
}

type Candidate = { start: number; rank: number };

/** Every start the curated windows allow on each day of the booking window, in the windows' zone. */
function curatedDays(rules: Rules, c: Curated, now: Date): { day: string; candidates: Candidate[] }[] {
  const today = dateKeyIn(now, c.zone);
  const lastDay = addDays(today, rules.maxDays);
  const out: { day: string; candidates: Candidate[] }[] = [];
  for (let key = today; key <= lastDay; key = addDays(key, 1)) {
    if (!rules.days.includes(weekdayOf(key)) || rules.closed?.includes(key)) continue;
    const { y, m, d } = parseDateKey(key);
    const candidates: Candidate[] = [];
    for (const w of c.windows) {
      for (let min = w.from; min + rules.durationMin <= w.to; min += rules.stepMin) {
        const start = wallToInstant({ y, m, d, hh: Math.floor(min / 60), mm: min % 60 }, c.zone);
        if (start) candidates.push({ start: start.getTime(), rank: seededHash(`${c.seed}|${key}|${min}`) });
      }
    }
    out.push({ day: key, candidates });
  }
  return out;
}

function curatedSlots(rules: Rules, c: Curated, now: Date, busy: readonly Interval[]): Slot[] {
  const earliest = now.getTime() + rules.noticeHours * 3_600_000;
  const durMs = rules.durationMin * 60_000;
  const bufMs = rules.bufferMin * 60_000;
  const out: Slot[] = [];
  for (const { day, candidates } of curatedDays(rules, c, now)) {
    const free = [...candidates]
      .sort((a, b) => a.rank - b.rank)
      .filter((x) => !busy.some((b) => overlaps({ start: x.start - bufMs, end: x.start + durMs + bufMs }, b)));
    // Picked before the notice cut, so today's later picks stay as they were.
    const picks = free.slice(0, picksForDay(c.seed, day)).filter((x) => x.start >= earliest);
    for (const x of picks.sort((a, b) => a.start - b.start)) {
      out.push({ start: new Date(x.start).toISOString(), end: new Date(x.start + durMs).toISOString() });
    }
  }
  return out.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}

/**
 * Every start that is ours to offer at some point, busy or not: the confirm
 * step uses it to tell «someone took it» from «never offered».
 */
export function offerableSlots(rules: Rules, now: Date): Slot[] {
  if (!rules.curated) return generateSlots(rules, now, []);
  const earliest = now.getTime() + rules.noticeHours * 3_600_000;
  const durMs = rules.durationMin * 60_000;
  return curatedDays(rules, rules.curated, now)
    .flatMap((d) => d.candidates)
    .filter((x) => x.start >= earliest)
    .map((x) => ({ start: new Date(x.start).toISOString(), end: new Date(x.start + durMs).toISOString() }));
}

/** Every bookable slot between now and the end of the window, in start order. */
export function generateSlots(rules: Rules, now: Date, busy: readonly Interval[]): Slot[] {
  if (rules.curated) return curatedSlots(rules, rules.curated, now, busy);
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
  if (rules.curated) {
    const c = rules.curated;
    return curatedDays(rules, c, now).flatMap(({ day }) => {
      const { y, m, d } = parseDateKey(day);
      return c.windows.flatMap((w) => {
        const a = wallToInstant({ y, m, d, hh: Math.floor(w.from / 60), mm: w.from % 60 }, c.zone);
        return a ? [{ start: a.getTime(), end: a.getTime() + (w.to - w.from) * 60_000 }] : [];
      });
    });
  }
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
