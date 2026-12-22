import { describe, expect, it } from 'vitest';
import { leftFrom, parseAbsent } from '../offer';

describe('free places, in booking order', () => {
  it('fills premium first, then standard, and never goes below zero', () => {
    expect(leftFrom(0, 0)).toEqual({ premium: 5, standard: 8 });
    expect(leftFrom(3, 0)).toEqual({ premium: 2, standard: 8 });
    expect(leftFrom(7, 0)).toEqual({ premium: 0, standard: 6 });
    expect(leftFrom(13, 0)).toEqual({ premium: 0, standard: 0 });
    expect(leftFrom(40, 0)).toEqual({ premium: 0, standard: 0 });
  });
  it('gives an absent team’s place back', () => {
    expect(leftFrom(13, 2)).toEqual({ premium: 0, standard: 2 });
    expect(leftFrom(1, 4)).toEqual({ premium: 5, standard: 8 });
  });
  it('reads only a sane stored number', () => {
    expect([parseAbsent(null), parseAbsent('3'), parseAbsent('oops'), parseAbsent(-1), parseAbsent(1.5)]).toEqual([0, 3, null, null, null]);
  });
});
