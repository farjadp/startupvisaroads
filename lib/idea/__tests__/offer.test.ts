import { describe, expect, it } from 'vitest';
import { leftFrom, parseGiven } from '../offer';

describe('free places', () => {
  it('starts full and counts down', () => {
    expect(leftFrom(null)).toEqual({ premium: 5, standard: 8 });
    expect(leftFrom('{"premium":5,"standard":3}')).toEqual({ premium: 0, standard: 5 });
  });
  it('shows no number when the stored one is damaged', () => {
    expect(leftFrom('oops')).toBeNull();
    expect(leftFrom('{"premium":9,"standard":0}')).toBeNull();
  });
  it('accepts whole numbers inside the offer only', () => {
    expect(parseGiven({ premium: -1, standard: 0 })).toBeNull();
    expect(parseGiven({ premium: 1.5, standard: 0 })).toBeNull();
    expect(parseGiven({ premium: 2, standard: 8 })).toEqual({ premium: 2, standard: 8 });
  });
});
