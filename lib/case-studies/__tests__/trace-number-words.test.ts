import { describe, expect, it } from 'vitest';
import { inventedNumbers, numberWordsIn } from '../../../scripts/case-studies/lib/rules';

const claim = (text: string, quote = '', paras = [16]) => ({ id: 'h1', kind: 'holding', text, quote, paras, verified: true }) as never;

describe('trace: numbers spelled out in the decision', () => {
  it('reads small English number words', () => {
    expect(numberWordsIn('pending for three years, 22 months')).toEqual(['3']);
    expect(numberWordsIn('Ninety days')).toEqual(['90']);
  });

  it('a Persian "۳ سال" is supported by a claim that says "three years"', () => {
    const claims = new Map([['h1', claim('The applications have been pending for three years.')]]);
    expect(inventedNumbers({ text: 'پرونده‌ها ۳ سال معوق مانده بود.', claimIds: ['h1'] } as never, claims)).toEqual([]);
  });

  it('still flags a number no claim supports', () => {
    const claims = new Map([['h1', claim('The applications have been pending for three years.')]]);
    expect(inventedNumbers({ text: 'پرونده‌ها ۵ سال معوق مانده بود.', claimIds: ['h1'] } as never, claims)).toEqual(['5']);
  });
});
