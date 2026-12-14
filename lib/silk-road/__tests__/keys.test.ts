import { describe, expect, it } from 'vitest';
import { nextIndex } from '../keys';

describe('nextIndex (RTL tablist and atlas)', () => {
  it('moves forward with ArrowLeft in RTL and wraps', () => {
    expect(nextIndex(0, 'ArrowLeft', 4)).toBe(1);
    expect(nextIndex(3, 'ArrowLeft', 4)).toBe(0);
  });

  it('moves back with ArrowRight in RTL and wraps', () => {
    expect(nextIndex(1, 'ArrowRight', 4)).toBe(0);
    expect(nextIndex(0, 'ArrowRight', 4)).toBe(3);
  });

  it('mirrors for LTR', () => {
    expect(nextIndex(0, 'ArrowRight', 4, 'ltr')).toBe(1);
    expect(nextIndex(0, 'ArrowLeft', 4, 'ltr')).toBe(3);
  });

  it('supports vertical keys, Home and End', () => {
    expect(nextIndex(2, 'ArrowDown', 15)).toBe(3);
    expect(nextIndex(0, 'ArrowUp', 15)).toBe(14);
    expect(nextIndex(7, 'Home', 15)).toBe(0);
    expect(nextIndex(7, 'End', 15)).toBe(14);
  });

  it('ignores other keys and empty lists', () => {
    expect(nextIndex(0, 'Enter', 4)).toBeNull();
    expect(nextIndex(0, 'ArrowLeft', 0)).toBeNull();
  });
});
