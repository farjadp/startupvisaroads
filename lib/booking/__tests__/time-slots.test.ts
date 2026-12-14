import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES, type Rules } from '../config';
import { generateSlots, groupByDay, isOffered } from '../slots';
import { dateKeyIn, faJalaliDate, faGregorianDate, faTime, isValidZone, offsetMinutes, wallToInstant } from '../time';

const TOR = 'America/Toronto';
const THR = 'Asia/Tehran';
const HEL = 'Europe/Helsinki';
const rules = (over: Partial<Rules> = {}): Rules => ({ ...DEFAULT_RULES, noticeHours: 0, bufferMin: 0, ...over });

describe('time zones through Intl (no hand-written offsets)', () => {
  it('converts Toronto 09:00 in winter to Tehran and Helsinki', () => {
    const t = wallToInstant({ y: 2026, m: 12, d: 15, hh: 9, mm: 0 }, TOR)!;
    expect(t.toISOString()).toBe('2026-12-15T14:00:00.000Z');
    expect(faTime(t, THR)).toBe('۱۷:۳۰');
    expect(faTime(t, HEL)).toBe('۱۶:۰۰');
  });

  it('converts Toronto 09:00 in summer (both sides on daylight time)', () => {
    const t = wallToInstant({ y: 2026, m: 7, d: 15, hh: 9, mm: 0 }, TOR)!;
    expect(t.toISOString()).toBe('2026-07-15T13:00:00.000Z');
    expect(faTime(t, THR)).toBe('۱۶:۳۰'); // Tehran has kept +03:30 all year since 2022
    expect(faTime(t, HEL)).toBe('۱۶:۰۰');
  });

  it('handles the weeks when only one side has changed clocks', () => {
    // 2027-03-14 Toronto springs forward; Helsinki only on 2027-03-28.
    const t = wallToInstant({ y: 2027, m: 3, d: 17, hh: 9, mm: 0 }, TOR)!;
    expect(t.toISOString()).toBe('2027-03-17T13:00:00.000Z');
    expect(faTime(t, HEL)).toBe('۱۵:۰۰');
    expect(offsetMinutes(t, TOR)).toBe(-240);
    expect(offsetMinutes(t, THR)).toBe(210);
  });

  it('returns null for a wall time that does not exist, and the earlier of a repeated one', () => {
    expect(wallToInstant({ y: 2027, m: 3, d: 14, hh: 2, mm: 30 }, TOR)).toBeNull();
    expect(wallToInstant({ y: 2026, m: 11, d: 1, hh: 1, mm: 30 }, TOR)!.toISOString()).toBe('2026-11-01T05:30:00.000Z');
  });

  it('formats the Jalali date with the Gregorian beside it, in the zone', () => {
    const t = new Date('2026-12-15T14:00:00Z');
    expect(faJalaliDate(t, THR)).toBe('سه‌شنبه ۲۴ آذر ۱۴۰۵');
    expect(faGregorianDate(t, THR)).toBe('۱۵ دسامبر ۲۰۲۶');
  });

  it('accepts IANA ids only', () => {
    expect(isValidZone('Asia/Tehran')).toBe(true);
    expect(isValidZone('America/Argentina/Buenos_Aires')).toBe(true);
    expect(isValidZone('+03:30')).toBe(false);
    expect(isValidZone('Mars/Olympus')).toBe(false);
    expect(isValidZone('')).toBe(false);
  });
});

describe('slot generation', () => {
  it('offers working-day hours only, on the hour, inside the window', () => {
    const now = new Date('2026-12-14T12:00:00Z'); // Monday 07:00 Toronto
    const slots = generateSlots(rules({ maxDays: 6 }), now, []);
    const days = new Set(slots.map((s) => dateKeyIn(Date.parse(s.start), TOR)));
    expect([...days]).toEqual(['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']); // Sat 19, Sun 20 skipped
    expect(slots.filter((s) => dateKeyIn(Date.parse(s.start), TOR) === '2026-12-15')).toHaveLength(8); // 09–16 starts
    expect(slots.every((s) => Date.parse(s.end) - Date.parse(s.start) === 3_600_000)).toBe(true);
  });

  it('keeps Toronto wall-clock hours across the spring-forward change', () => {
    const now = new Date('2027-03-10T12:00:00Z');
    const slots = generateSlots(rules({ maxDays: 7 }), now, []);
    const first = (key: string) => slots.find((s) => dateKeyIn(Date.parse(s.start), TOR) === key)!.start;
    expect(first('2027-03-12')).toBe('2027-03-12T14:00:00.000Z'); // EST
    expect(first('2027-03-15')).toBe('2027-03-15T13:00:00.000Z'); // EDT
  });

  it('respects minimum notice, buffers around busy times and the window end', () => {
    const now = new Date('2026-12-14T14:30:00Z'); // Monday 09:30 Toronto
    const busy = [{ start: Date.parse('2026-12-16T16:00:00Z'), end: Date.parse('2026-12-16T17:00:00Z') }]; // Wed 11–12 Toronto
    const slots = generateSlots(rules({ noticeHours: 24, bufferMin: 15, maxDays: 3 }), now, busy);
    expect(slots[0].start).toBe('2026-12-15T15:00:00.000Z'); // first start ≥ now + 24h
    const wed = slots.filter((s) => dateKeyIn(Date.parse(s.start), TOR) === '2026-12-16').map((s) => s.start);
    expect(wed).not.toContain('2026-12-16T15:00:00.000Z'); // 10–11 touches the 15-minute buffer
    expect(wed).not.toContain('2026-12-16T16:00:00.000Z');
    expect(wed).not.toContain('2026-12-16T17:00:00.000Z');
    expect(wed).toContain('2026-12-16T18:00:00.000Z');
    expect(slots.every((s) => dateKeyIn(Date.parse(s.start), TOR) <= '2026-12-17')).toBe(true);
  });

  it('groups by the viewer\'s date: a late Toronto slot is the next day in Tehran', () => {
    const now = new Date('2026-12-14T12:00:00Z');
    const slots = generateSlots(rules({ maxDays: 1 }), now, []);
    const tehran = groupByDay(slots, THR);
    // Monday 16:00 Toronto = Tuesday 00:30 Tehran.
    expect(tehran.get('2026-12-15')?.map((s) => faTime(Date.parse(s.start), THR))).toContain('۰۰:۳۰');
    expect(groupByDay(slots, TOR).get('2026-12-14')).toHaveLength(8);
  });

  it('only matches a start the server generated', () => {
    const slots = generateSlots(rules(), new Date('2026-12-14T12:00:00Z'), []);
    expect(isOffered(slots, '2026-12-15T14:00:00.000Z')).not.toBeNull();
    expect(isOffered(slots, '2026-12-15T14:17:00.000Z')).toBeNull();
    expect(isOffered(slots, 'not a date')).toBeNull();
  });
});
