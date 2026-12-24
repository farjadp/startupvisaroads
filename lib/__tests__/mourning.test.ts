import { describe, expect, it } from 'vitest';
import { isMourning, MOURNING_DAYS } from '../mourning';
import { ideaRules, readRules } from '../booking/config';
import { generateSlots } from '../booking/slots';
import { dateKeyIn } from '../booking/time';

describe('17–20 Dey 1405', () => {
  it('are 7–10 January 2027', () => {
    const f = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: 'Asia/Tehran', day: 'numeric', month: 'long' });
    expect(MOURNING_DAYS.map((d) => f.format(new Date(`${d}T12:00:00+03:30`)))).toEqual(['۱۷ دی', '۱۸ دی', '۱۹ دی', '۲۰ دی']);
  });

  it('counts the days on Iran\'s clock', () => {
    expect(isMourning(new Date('2027-01-07T00:10:00+03:30'))).toBe(true);
    expect(isMourning(new Date('2027-01-10T23:50:00+03:30'))).toBe(true);
    expect(isMourning(new Date('2027-01-06T23:50:00+03:30'))).toBe(false);
    expect(isMourning(new Date('2027-01-11T00:10:00+03:30'))).toBe(false);
  });

  it('closes both sessions on those days, whatever the env says', () => {
    const now = new Date('2027-01-01T12:00:00Z');
    for (const [rules, zone] of [[readRules({}), 'Asia/Tehran'], [readRules({ BOOKING_CURATED: '0', BOOKING_HOLIDAYS_OPEN: '2027-01-08' }), 'America/Toronto'], [ideaRules({}), 'America/Toronto']] as const) {
      const days = generateSlots({ ...rules, noticeHours: 0 }, now, []).map((s) => dateKeyIn(Date.parse(s.start), zone));
      expect(days.length).toBeGreaterThan(0);
      expect(days.filter((d) => (MOURNING_DAYS as readonly string[]).includes(d))).toEqual([]);
    }
  });
});
