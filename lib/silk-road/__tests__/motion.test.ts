import { describe, expect, it } from 'vitest';
import { isMotionPaused, nextMotionChoice } from '../motion';

describe('hero motion toggle', () => {
  it('runs by default and starts paused under reduced motion', () => {
    expect(isMotionPaused('auto', false)).toBe(false);
    expect(isMotionPaused('auto', true)).toBe(true);
  });
  it("lets the reader's choice win over the preference", () => {
    expect(isMotionPaused('on', true)).toBe(false);
    expect(isMotionPaused('off', false)).toBe(true);
  });
  it('a press flips the current state', () => {
    expect(nextMotionChoice(true)).toBe('on');
    expect(nextMotionChoice(false)).toBe('off');
    expect(isMotionPaused(nextMotionChoice(isMotionPaused('auto', true)), true)).toBe(false);
  });
});
