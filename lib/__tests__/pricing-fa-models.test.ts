import { describe, it, expect } from 'vitest';
import { DEFAULT_PRICING } from '@/lib/pricing/defaults';
import { withFaModels, FA_FOUR_STAGES } from '@/lib/pricing/fa-models';
import { resolveGroups } from '@/lib/pricing/resolve';
import { pricingJsonLd } from '@/lib/pricing/json-ld';

describe('Persian-only cooperation model on /fa/pricing', () => {
  it('leaves /en exactly as stored', () => {
    expect(withFaModels(DEFAULT_PRICING, 'en')).toBe(DEFAULT_PRICING);
    const en = resolveGroups(withFaModels(DEFAULT_PRICING, 'en'), 'en', { showDrafts: false });
    expect(en.find((g) => g.key === 'eu-nordic')?.prices.map((p) => p.amount)).toEqual([20000, 30000, 40000]);
  });

  it('shows the three family and three team models on the Nordic card', () => {
    const fa = resolveGroups(withFaModels(DEFAULT_PRICING, 'fa'), 'fa', { showDrafts: false });
    const nordic = fa.find((g) => g.key === 'eu-nordic')!;
    expect(nordic.prices.map((p) => p.amount)).toEqual([20000, 26000, 36000, 40000, 50000, 65000]);
    expect(nordic.milestones).toEqual(FA_FOUR_STAGES);
    expect(nordic.note).toContain('تضمین');
  });

  it('gives the four stages to every route whose guide carries them; other prices stay', () => {
    const fa = resolveGroups(withFaModels(DEFAULT_PRICING, 'fa'), 'fa', { showDrafts: false });
    for (const key of ['eu-spain-italy', 'eu-belgium-bulgaria', 'tr-tech-visa']) {
      expect(fa.find((g) => g.key === key)?.milestones).toEqual(FA_FOUR_STAGES);
    }
    expect(fa.find((g) => g.key === 'eu-spain-italy')!.prices.map((p) => p.amount)).toEqual([15000]);
  });

  it('does not mutate the stored document', () => {
    const before = JSON.stringify(DEFAULT_PRICING);
    withFaModels(DEFAULT_PRICING, 'fa');
    expect(JSON.stringify(DEFAULT_PRICING)).toBe(before);
  });

  it('puts the model prices in the Persian JSON-LD offers', () => {
    const ld = JSON.stringify(pricingJsonLd(withFaModels(DEFAULT_PRICING, 'fa'), 'fa', { title: 't', description: 'd' }));
    expect(ld).toContain('36000');
    expect(ld).toContain('65000');
  });
});
