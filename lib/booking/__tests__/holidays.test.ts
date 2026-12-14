import { describe, expect, it } from 'vitest';
import { DEFAULT_RULES } from '../config';
import { closedDates, ontarioHolidays } from '../holidays';
import { generateSlots } from '../slots';

describe('Ontario statutory holidays (design QA 13)', () => {
  it('2026 and 2027, with weekday substitutes', () => {
    expect(ontarioHolidays(2026)).toEqual([
      '2026-01-01', '2026-02-16', '2026-04-03', '2026-05-18', '2026-07-01',
      '2026-09-07', '2026-10-12', '2026-12-25', '2026-12-26', '2026-12-28',
    ]);
    expect(ontarioHolidays(2027)).toEqual([
      '2027-01-01', '2027-02-15', '2027-03-26', '2027-05-24', '2027-07-01',
      '2027-09-06', '2027-10-11', '2027-12-25', '2027-12-26', '2027-12-27', '2027-12-28',
    ]);
  });

  it('the owner can add dates and keep a holiday open', () => {
    const d = closedDates(new Date('2026-12-14T12:00:00Z'), { BOOKING_HOLIDAYS: '2027-08-02, bad', BOOKING_HOLIDAYS_OPEN: '2027-01-01' });
    expect(d).toContain('2027-08-02');
    expect(d).toContain('2026-12-25');
    expect(d).not.toContain('2027-01-01');
    expect(d).not.toContain('bad');
  });

  it('no slots on a closed date', () => {
    const now = new Date('2026-12-20T12:00:00Z');
    const rules = { ...DEFAULT_RULES, noticeHours: 0, bufferMin: 0, closed: ontarioHolidays(2026) };
    const days = new Set(generateSlots(rules, now, []).map((s) => s.start.slice(0, 10)));
    expect(days.has('2026-12-28')).toBe(false); // Boxing Day substitute (Monday)
    expect(days.has('2026-12-29')).toBe(true);
  });
});
