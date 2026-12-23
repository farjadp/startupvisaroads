import { describe, expect, it } from 'vitest';
import { ideaPage } from '@/content/fa/idea-assessment';
import { CODE_RE, fitsPlan, normaliseCode, parseDraft, PLAN_PRICE, priceFa, priceWith, type CodeDraft } from '../codes';

const NOW = new Date('2026-12-22T12:00:00Z');
const day = (d: string) => new Date(`${d}T23:59:59Z`);
const draft = (over: Partial<CodeDraft> = {}): CodeDraft => ({ code: 'VIP-1', plan: 'idea-premium', kind: 'percent', value: '100', maxUses: '1', expires: '', email: '', note: '', ...over });

describe('discount code rules', () => {
  it('has the same prices as the page', () => {
    const page = JSON.stringify(ideaPage);
    for (const p of [PLAN_PRICE['idea-standard'], PLAN_PRICE['idea-premium']]) expect(page).toContain(`"price":"${priceFa(p).replace(' دلار', '')}"`);
  });
  it('reads a code however it is typed', () => {
    expect(normaliseCode(' yalda ۵۰ ')).toBe('YALDA50');
    expect(normaliseCode('vr–٢٠')).toBe('VR-20');
    expect(CODE_RE.test('AB')).toBe(false);
    expect(CODE_RE.test('کد۱۲')).toBe(false);
  });
  it('works out the price, never below zero', () => {
    expect(priceWith({ plan: 'any', kind: 'percent', value: 100 }, 'idea-premium')).toBe(0);
    expect(priceWith({ plan: 'any', kind: 'amount', value: 1500 }, 'idea-standard')).toBe(0);
    expect(priceWith({ plan: 'any', kind: 'amount', value: 1500 }, 'idea-premium')).toBe(3500);
    expect(fitsPlan({ plan: 'any', kind: 'percent', value: 10 }, 'idea-simple')).toBe(false);
  });
  it('checks the admin form', () => {
    expect(parseDraft(draft({ value: '۲۰', maxUses: '', email: ' A@B.com ', expires: '2026-12-30' }), NOW, day)).toEqual({
      ok: true,
      row: { code: 'VIP-1', plan: 'idea-premium', kind: 'percent', value: 20, maxUses: null, expiresAt: day('2026-12-30'), email: 'a@b.com', note: null },
    });
    for (const bad of [{ code: 'x' }, { plan: 'idea-simple' }, { kind: 'gift' }, { value: '101' }, { value: '0' }, { value: '' }, { kind: 'amount', value: '5001' }, { plan: 'idea-standard', kind: 'amount', value: '1001' }, { maxUses: '0' }, { maxUses: 'x' }, { expires: '2026-12-01' }, { email: 'no' }])
      expect(parseDraft(draft(bad), NOW, day).ok).toBe(false);
  });
});
