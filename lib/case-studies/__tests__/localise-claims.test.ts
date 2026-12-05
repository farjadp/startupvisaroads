import { describe, expect, it } from 'vitest';
import { localiseClaims, type Draft } from '../../../scripts/case-studies/lib/rules';

const draft = (sentences: { text: string; claimIds: string[] }[]): Draft => ({ title: 't', excerpt: 'e', keyTakeaway: 'k', faq: [], sections: [{ heading: 'h', sentences }] }) as unknown as Draft;
const claims = [
  { id: 'f1', text: 'The applicant applied in November 2023.' },
  { id: 'h1', text: 'A generic screening statement is not a justification.' },
];

describe('localiseClaims: the Persian page is built from Persian claim text', () => {
  it('takes each claim from the sentence that cites it', () => {
    const r = localiseClaims(claims, draft([
      { text: 'متقاضی در نوامبر ۲۰۲۳ درخواست داد.', claimIds: ['f1'] },
      { text: 'جمله‌ای بدون ادعا.', claimIds: [] },
      { text: 'عبارت کلی درباره‌ی بررسی امنیتی توجیه نیست.', claimIds: ['h1'] },
    ]));
    expect(r.missing).toEqual([]);
    expect(r.claims.map((c) => c.text)).toEqual(['متقاضی در نوامبر ۲۰۲۳ درخواست داد.', 'عبارت کلی درباره‌ی بررسی امنیتی توجیه نیست.']);
  });

  it('prefers a sentence that cites the claim alone', () => {
    const r = localiseClaims(claims, draft([
      { text: 'دو ادعا در یک جمله.', claimIds: ['f1', 'h1'] },
      { text: 'فقط ادعای دوم.', claimIds: ['h1'] },
    ]));
    expect(r.claims[0].text).toBe('دو ادعا در یک جمله.');
    expect(r.claims[1].text).toBe('فقط ادعای دوم.');
  });

  it('reports a claim no sentence cites, so the payload can stop', () => {
    const r = localiseClaims(claims, draft([{ text: 'فقط اولی.', claimIds: ['f1'] }]));
    expect(r.missing).toEqual(['h1']);
  });
});
