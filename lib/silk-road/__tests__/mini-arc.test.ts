import { describe, it, expect } from 'vitest';
import { arcD, arcPoint } from '@/lib/silk-road/arc';
import { MINI_ARC } from '@/components/silk-road/guide/SrMiniArc';

describe('SrMiniArc dash covers the whole path', () => {
  it('360 user units is longer than the arc', () => {
    // Polyline length of the quadratic, fine enough to bound the true length.
    let len = 0;
    let prev = arcPoint(MINI_ARC, 0);
    for (let i = 1; i <= 400; i++) {
      const p = arcPoint(MINI_ARC, i / 400);
      len += Math.hypot(p.x - prev.x, p.y - prev.y);
      prev = p;
    }
    expect(arcD(MINI_ARC)).toMatch(/^M/);
    expect(len).toBeGreaterThan(340);
    expect(len).toBeLessThan(360);
  });
});
