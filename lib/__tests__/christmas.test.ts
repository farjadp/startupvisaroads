import { describe, it, expect } from 'vitest';
import { christmasVariant, isChristmasSeason } from '@/lib/christmas';

describe('isChristmasSeason (Toronto clock)', () => {
  it('is on through the end of 14 January 2027', () => {
    expect(isChristmasSeason(new Date('2026-12-25T12:00:00-05:00'))).toBe(true);
    expect(isChristmasSeason(new Date('2027-01-14T23:59:00-05:00'))).toBe(true);
  });
  it('is off from 15 January 2027 and before December', () => {
    expect(isChristmasSeason(new Date('2027-01-15T00:01:00-05:00'))).toBe(false);
    expect(isChristmasSeason(new Date('2026-11-30T12:00:00-05:00'))).toBe(false);
  });
});

describe('christmasVariant', () => {
  const after = new Date('2027-02-01T12:00:00-05:00');
  it('honours ?xmas only outside production', () => {
    expect(christmasVariant(after, 'd', false)).toBe('d');
    expect(christmasVariant(after, 'd', true)).toBeNull();
  });
  it('shows the boarding pass in season', () => {
    expect(christmasVariant(new Date('2026-12-26T12:00:00-05:00'), null, true)).toBe('e');
  });
});
