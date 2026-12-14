import { describe, expect, it } from 'vitest';
import { sheetPosition } from '../folder';

describe('sheetPosition', () => {
  it('puts the chosen sheet in front and the next ones behind it in order', () => {
    expect([0, 1, 2, 3].map((i) => sheetPosition(i, 0, 4))).toEqual([0, 1, 2, 3]);
  });

  it('cycles the others when a later sheet comes forward', () => {
    expect([0, 1, 2, 3].map((i) => sheetPosition(i, 2, 4))).toEqual([2, 3, 0, 1]);
    expect([0, 1, 2, 3].map((i) => sheetPosition(i, 3, 4))).toEqual([1, 2, 3, 0]);
  });

  it('gives every sheet a distinct position', () => {
    for (let front = 0; front < 4; front++) {
      expect(new Set([0, 1, 2, 3].map((i) => sheetPosition(i, front, 4))).size).toBe(4);
    }
  });

  it('is safe for an empty stack', () => {
    expect(sheetPosition(0, 0, 0)).toBe(0);
  });
});
