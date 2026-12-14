import { describe, it, expect } from 'vitest';
import { faqQuestionLevel } from '@/lib/silk-road/headings';

describe('faqQuestionLevel', () => {
  it('drops to h3 when the group has no heading (no h2 → h4 jump)', () => {
    expect(faqQuestionLevel(false, 'h4')).toBe('h3');
    expect(faqQuestionLevel(true, 'h4')).toBe('h4');
    expect(faqQuestionLevel(false, 'h3')).toBe('h3');
    expect(faqQuestionLevel(true, 'h3')).toBe('h3');
  });
});
