import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES, readRules, ideaRules } from '../config';
import { generateSlots, offerableSlots, workingWindows, picksForDay } from '../slots';
import { whoAttends, type Attendee } from '../attendance';
import { TEAM_WINDOWS, windowAt } from '../team-windows';
import { dateKeyIn } from '../time';

const NOW = new Date('2026-12-24T12:00:00Z');
const rules = { ...readRules({}), closed: [], noticeHours: 0, bufferMin: 0 };
const tehranMinute = (iso: string) => {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso)).split(':').map(Number);
  return h * 60 + m;
};
const byDay = (slots: { start: string }[]) => {
  const m = new Map<string, number>();
  for (const s of slots) m.set(dateKeyIn(Date.parse(s.start), 'Asia/Tehran'), (m.get(dateKeyIn(Date.parse(s.start), 'Asia/Tehran')) ?? 0) + 1);
  return m;
};

describe('curated days', () => {
  afterEach(() => vi.useRealTimers());

  it('is on by default and off with BOOKING_CURATED=0', () => {
    expect(readRules({}).curated?.zone).toBe('Asia/Tehran');
    expect(readRules({}).days).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(readRules({ BOOKING_CURATED: '0' }).curated).toBeUndefined();
    expect(ideaRules({}).curated).toBeUndefined();
  });

  it('stays open on Canadian holidays; only BOOKING_HOLIDAYS closes a day', () => {
    // readRules() lists holidays from the real clock onward; pin it to NOW so 25 Dec stays in range.
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    expect(readRules({}).closed).toEqual(['2027-01-07', '2027-01-08', '2027-01-09', '2027-01-10']);
    expect(readRules({ BOOKING_HOLIDAYS: '2027-01-05' }).closed?.[0]).toBe('2027-01-05');
    expect(readRules({ BOOKING_CURATED: '0' }).closed).toContain('2026-12-25');
    expect(ideaRules({}).closed).toContain('2026-12-25');
    const days = new Set(generateSlots({ ...readRules({}), noticeHours: 0 }, NOW, []).map((s) => dateKeyIn(Date.parse(s.start), 'Asia/Tehran')));
    expect(days.has('2026-12-25') && days.has('2027-01-01')).toBe(true);
  });

  it('offers one to four times a day, every one inside a team window, mostly three or four', () => {
    const slots = generateSlots(rules, NOW, []);
    const counts = [...byDay(slots).values()];
    expect(counts.length).toBeGreaterThan(15);
    expect(counts.every((n) => n >= 1 && n <= 4)).toBe(true);
    expect(new Set(counts).size).toBeGreaterThan(1);
    for (const s of slots) {
      const m = tehranMinute(s.start);
      expect(TEAM_WINDOWS.some((w) => m >= w.from && m + 60 <= w.to)).toBe(true);
    }
    const all = Array.from({ length: 400 }, (_, i) => picksForDay('visaroads', `d${i}`));
    expect(all.filter((n) => n >= 3).length).toBeGreaterThan(all.length / 2);
  });

  it('gives the same picks on every call, and different picks on different days', () => {
    expect(generateSlots(rules, NOW, [])).toEqual(generateSlots(rules, NOW, []));
    const minutes = generateSlots(rules, NOW, []).map((s) => tehranMinute(s.start));
    expect(new Set(minutes).size).toBeGreaterThan(4);
  });

  it('never offers a time that is busy in the calendar, and fills its place', () => {
    const before = generateSlots(rules, NOW, []);
    const taken = before[3];
    const busy = [{ start: Date.parse(taken.start), end: Date.parse(taken.end) }];
    const after = generateSlots(rules, NOW, busy);
    expect(after.some((s) => s.start === taken.start)).toBe(false);
    const day = dateKeyIn(Date.parse(taken.start), 'Asia/Tehran');
    expect(byDay(after).get(day)).toBe(byDay(before).get(day));
  });

  it('keeps today\'s later picks when earlier ones pass', () => {
    const later = new Date(NOW.getTime() + 3 * 3_600_000);
    const a = generateSlots(rules, NOW, []).filter((s) => Date.parse(s.start) >= later.getTime());
    const b = generateSlots(rules, later, []);
    expect(b.slice(0, 3)).toEqual(a.slice(0, 3));
  });

  it('knows every window start as ours, and tells working days apart from closed ones', () => {
    const offered = offerableSlots(rules, NOW);
    expect(generateSlots(rules, NOW, []).every((s) => offered.some((o) => o.start === s.start))).toBe(true);
    expect(workingWindows(rules, NOW).length).toBe(4 * (rules.maxDays + 1));
  });

  it('leaves the old hours alone without curated rules', () => {
    const plain = generateSlots({ ...DEFAULT_RULES, noticeHours: 0, bufferMin: 0, closed: [] }, NOW, []);
    expect(Math.max(...byDay(plain).values())).toBe(8);
  });
});

describe('who attends, by window', () => {
  const p = (id: string, meeting: Attendee['meeting'] = { kind: 'maybe' }): Attendee =>
    ({ id, name: id, nameFa: id, role: '', roleFa: '', meeting }) as Attendee;
  const crew = [
    p('farjad', { kind: 'sure', zone: 'America/Toronto', from: 9, to: 22 }),
    p('mohsen', { kind: 'sure', zone: 'Europe/Helsinki', from: 8, to: 23 }),
    p('meysam'), p('hamid'), p('mohammadali'), p('hadi'), { ...p('iman'), meeting: undefined },
  ];
  const at = (tehran: string) => Date.parse(`2026-12-28T${tehran}:00+03:30`);
  const ids = (r: { sure: Attendee[]; maybe: Attendee[] }) => ({ sure: r.sure.map((m) => m.id), maybe: r.maybe.map((m) => m.id) });

  it('morning: Hamid, maybe Mohsen or Mohammad Ali, never Farjad', () => {
    expect(windowAt(at('10:00'))?.id).toBe('morning');
    expect(ids(whoAttends(at('10:00'), crew))).toEqual({ sure: ['hamid'], maybe: ['mohsen', 'mohammadali'] });
  });
  it('midday: Mohsen; everyone else may join, never Farjad', () => {
    expect(ids(whoAttends(at('14:00'), crew))).toEqual({ sure: ['mohsen'], maybe: ['meysam', 'hamid', 'mohammadali', 'hadi'] });
  });
  it('evening: Farjad and Mohsen; the others may join', () => {
    expect(ids(whoAttends(at('22:00'), crew))).toEqual({ sure: ['farjad', 'mohsen'], maybe: ['meysam', 'hamid', 'mohammadali', 'hadi'] });
  });
  it('the hour after midnight belongs to the evening team', () => {
    expect(windowAt(at('00:00'))?.id).toBe('late');
    expect(ids(whoAttends(at('00:30'), crew)).sure).toEqual(['farjad', 'mohsen']);
    expect(windowAt(at('01:00'))).toBeNull();
  });
  it('outside the windows, each person\'s own hours decide', () => {
    expect(windowAt(at('17:30'))).toBeNull();
    expect(ids(whoAttends(at('17:30'), crew)).sure).toEqual(['farjad', 'mohsen']);
  });
});
