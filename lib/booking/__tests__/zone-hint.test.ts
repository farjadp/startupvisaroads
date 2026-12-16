import { describe, expect, it } from 'vitest';
import { offsetAt, zoneHint } from '../zone-hint';

// 17 Dec 2026, 20:00 UTC: Tehran +3:30, Toronto −5:00, Istanbul +3:00.
const T = Date.UTC(2026, 11, 17, 20, 0);

describe('zoneHint', () => {
  it('offers a one-tap Tehran switch to an Iranian phone shown Toronto time', () => {
    expect(zoneHint('+989121234567', 'America/Toronto', T)).toEqual({ iso: 'IR', suggest: 'Asia/Tehran' });
  });

  it('stays quiet when the zone already matches the phone', () => {
    expect(zoneHint('+989121234567', 'Asia/Tehran', T)).toBeNull();
    expect(zoneHint('+14165550100', 'America/Vancouver', T)).toBeNull();
    expect(zoneHint('+14165550100', 'America/Chicago', T)).toBeNull();
  });

  it('treats a same-offset alias as a match', () => {
    expect(zoneHint('+919812345678', 'Asia/Calcutta', T)).toBeNull();
  });

  it('sends a North American phone to the picker, never a one-tap switch', () => {
    expect(zoneHint('+14165550100', 'Asia/Tehran', T)).toEqual({ iso: 'CA', suggest: null });
  });

  it('suggests Istanbul for a Turkish phone shown Tehran time', () => {
    expect(zoneHint('+905321234567', 'Asia/Tehran', T)).toEqual({ iso: 'TR', suggest: 'Europe/Istanbul' });
  });

  it('says nothing without a phone', () => {
    expect(zoneHint('', 'America/Toronto', T)).toBeNull();
  });

  it('reads offsets in minutes east of UTC', () => {
    expect(offsetAt(T, 'Asia/Tehran')).toBe(210);
    expect(offsetAt(T, 'America/Toronto')).toBe(-300);
  });
});
