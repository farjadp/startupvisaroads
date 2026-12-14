// The home road's arithmetic: which stop the marker has reached, where the
// stops sit on the road, and where a stop button scrolls to.
import { describe, it, expect } from 'vitest';
import { reachedIndex, scrollTargetFor, stopAt, stopThresholds } from '@/lib/silk-road/journey-road';

describe('journey road', () => {
  it('spaces five stops evenly, inset from both ends', () => {
    expect(stopAt(0, 5)).toBeCloseTo(0.08);
    expect(stopAt(4, 5)).toBeCloseTo(0.92);
    expect(stopAt(2, 5)).toBeCloseTo(0.5);
    expect(stopAt(0, 1)).toBe(0.5);
  });

  it('lights the first stop from the start and each next one when the marker reaches it', () => {
    const t = stopThresholds(5);
    expect(reachedIndex(0, t)).toBe(0);
    expect(reachedIndex(stopAt(1, 5) - 0.001, t)).toBe(0);
    expect(reachedIndex(stopAt(1, 5), t)).toBe(1);
    expect(reachedIndex(1, t)).toBe(4);
    expect(reachedIndex(Number.NaN, t)).toBe(0);
  });

  it('on the mobile road nothing is lit before the first row', () => {
    expect(reachedIndex(0.05, [0.1, 0.3, 0.6])).toBe(-1);
    expect(reachedIndex(0.35, [0.1, 0.3, 0.6])).toBe(1);
  });

  it('a stop button scrolls just past its stop, so the stop counts as reached', () => {
    const top = 1000;
    const scrollable = 4000;
    const y = scrollTargetFor(3, 5, top, scrollable);
    expect(reachedIndex((y - top) / scrollable, stopThresholds(5))).toBe(3);
    expect(scrollTargetFor(0, 5, top, scrollable)).toBe(top);
  });
});
