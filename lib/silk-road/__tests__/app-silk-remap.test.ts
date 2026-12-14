import { describe, it, expect } from 'vitest';
import { APP_SILK_REMAP } from '@/components/app-page/silk-remap';

describe('/fa/app v2 remap (design QA 14 Dec 2026)', () => {
  it('raises the faint lines on saffron cards to 90 % (5.07:1)', () => {
    expect(APP_SILK_REMAP).toContain(String.raw`[&_.bg-\[\#CCFF00\]_.opacity-70]:opacity-90`);
    expect(APP_SILK_REMAP).toContain(String.raw`[&_.bg-\[\#CCFF00\]_.opacity-75]:opacity-90`);
  });

  it('shows motion entrances in their final state with no scripting or reduced motion', () => {
    expect(APP_SILK_REMAP).toContain('[@media(scripting:none)]:[&_[style*=opacity]]:!opacity-100');
    expect(APP_SILK_REMAP).toContain('[@media(scripting:none)]:[&_[style*=transform]]:!transform-none');
    expect(APP_SILK_REMAP).toContain('motion-reduce:[&_[style*=opacity]]:!opacity-100');
  });
});
