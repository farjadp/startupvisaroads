import { describe, expect, it } from 'vitest';
import {
  feeEstimate,
  clampChildren,
  fundsFor,
  splitCostItem,
  numberedHeading,
  openIndex,
  keyOf,
  codeOf,
  srTemplateFor,
  widgetFor,
  isCostList,
} from '../specialist';
import { IRCC_FEES, SUV_SETTLEMENT_FUNDS } from '@/lib/canada-suv';
import { page as cost } from '@/content/fa/canada-startup-visa-cost';
import { page as requirements } from '@/content/fa/canada-startup-visa-requirements';
import { toPersianDigits } from '@/lib/fa/format';

const faNum = (n: number) => toPersianDigits(n.toLocaleString('en-US')).replace(/,/g, '٬');

describe('feeEstimate (IRCC fee list, read 29 Oct 2026)', () => {
  it('principal alone: 1,895 + 600 = 2,495; with biometrics 2,580', () => {
    const e = feeEstimate({ partner: false, children: 0 });
    expect(e.lines).toEqual([{ key: 'principal', amount: 2495 }]);
    expect(e.total).toBe(2495);
    expect(e.biometrics).toBe(85);
    expect(e.totalWithBiometrics).toBe(2580);
  });

  it('family of four reproduces the live callout: 4,625 and 4,795 with biometrics', () => {
    const e = feeEstimate({ partner: true, children: 2 });
    expect(e.people).toBe(4);
    expect(e.lines.map((l) => l.amount)).toEqual([2495, 1590, 540]);
    expect(e.total).toBe(4625);
    expect(e.biometrics).toBe(170);
    expect(e.totalWithBiometrics).toBe(4795);
    // The live page says exactly this figure.
    expect(cost.sections[1].callout).toContain(faNum(4795));
  });

  it('every amount it adds is a line of the live section 2 bullets', () => {
    const text = cost.sections[1].bullets!.join(' ');
    for (const n of [IRCC_FEES.principalProcessing, IRCC_FEES.rprf, IRCC_FEES.spouseProcessing, IRCC_FEES.child, IRCC_FEES.biometricsPerPerson, IRCC_FEES.biometricsFamilyMax]) {
      expect(text).toContain(faNum(n));
    }
  });

  it('caps biometrics at the family maximum and children at 0–10', () => {
    expect(feeEstimate({ partner: true, children: 0 }).biometrics).toBe(170);
    expect(clampChildren(-3)).toBe(0);
    expect(clampChildren(14)).toBe(10);
    expect(clampChildren(Number.NaN)).toBe(0);
    const e = feeEstimate({ partner: false, children: 99 });
    expect(e.lines[1]).toEqual({ key: 'children', amount: 2700, count: 10 });
  });
});

describe('fundsFor (IRCC settlement funds table, 29 Jul 2025)', () => {
  it('reads the listed sizes from the table unchanged', () => {
    for (let n = 1; n <= 7; n++) expect(fundsFor(n)).toEqual({ size: n, amount: SUV_SETTLEMENT_FUNDS[n], row: n, extra: 0 });
  });
  it('adds 4,112 per person past seven and marks the extra row', () => {
    expect(fundsFor(8)).toEqual({ size: 8, amount: 40392 + 4112, row: 'extra', extra: 1 });
    expect(fundsFor(9).amount).toBe(40392 + 2 * 4112);
  });
  it('clamps to 1–9', () => {
    expect(fundsFor(0).size).toBe(1);
    expect(fundsFor(20).size).toBe(9);
  });
  it('agrees with the four sizes and the extra the live requirements page prints', () => {
    const text = requirements.sections[1].bullets!.join(' ');
    for (const n of [1, 2, 3, 4]) expect(text).toContain(faNum(SUV_SETTLEMENT_FUNDS[n]));
    expect(text).toContain(faNum(4112));
  });
});

describe('splitCostItem', () => {
  it('splits «label — text» at the first dash without changing a character', () => {
    const b = cost.sections[4].bullets![0];
    const s = splitCostItem(b)!;
    expect(s.label).toBe('ترجمه‌ی رسمی مدارک');
    expect(`${s.label} — ${s.text}`).toBe(b);
  });
  it('splits on a colon too, and leaves undelimited text alone', () => {
    expect(splitCostItem('کار ما: سنجش پروفایل')).toEqual({ label: 'کار ما', text: 'سنجش پروفایل' });
    expect(splitCostItem('بدون جداکننده')).toBeNull();
  });
  it('every bullet of the cost page’s side-costs section splits', () => {
    for (const b of cost.sections[4].bullets!) expect(splitCostItem(b)).not.toBeNull();
  });
});

describe('numberedHeading', () => {
  it('spots headings that carry their own number', () => {
    expect(numberedHeading('۱. یک مدرک ضعیف کل پرونده را خراب می‌کند')).toBe(true);
    expect(numberedHeading('راه پیشگیری: یک data room از روز اول')).toBe(false);
    expect(numberedHeading('۱۰۰ هزار دلار')).toBe(false);
  });
});

describe('route accordion', () => {
  const keys = ['usa-o-1a', 'usa-eb2-niw', 'usa-e-2'];
  it('opens the first item by default and the hash item when it matches', () => {
    expect(openIndex(keys, '')).toBe(0);
    expect(openIndex(keys, '#usa-e-2')).toBe(2);
    expect(openIndex(keys, '#nope')).toBe(0);
  });
  it('keys and codes', () => {
    expect(keyOf('/usa/o-1a')).toBe('usa-o-1a');
    expect(keyOf('/usa-eb2-niw')).toBe('usa-eb2-niw');
    expect(codeOf('O-1A برای فاندرها')).toBe('O-1A');
    expect(codeOf('EB-2 NIW')).toBe('EB-2 NIW');
    expect(codeOf('ویزای E-2')).toBe('E-2');
    expect(codeOf('ارزیابی آمادگی آمریکا')).toBeNull();
  });
});

describe('template routing', () => {
  it('maps the 02 and 04 routes and nothing else', () => {
    expect(srTemplateFor('/usa')).toBe('country');
    expect(srTemplateFor('/canada-startup-visa/cost')).toBe('specialist');
    expect(srTemplateFor('/usa/founder-readiness')).toBe('specialist');
    expect(srTemplateFor('/canada-startup-visa')).toBeNull();
    expect(srTemplateFor('/usa/o-1a')).toBeNull();
  });
  it('places the tools on the right sections', () => {
    expect(widgetFor('/canada-startup-visa/cost', 2)).toBe('fee-estimator');
    expect(widgetFor('/canada-startup-visa/cost', 6)).toBeUndefined();
    expect(widgetFor('/canada-startup-visa/requirements', 2)).toBe('funds');
    expect(isCostList('/canada-startup-visa/cost', 5)).toBe(true);
    expect(isCostList('/canada-startup-visa/cost', 7)).toBe(false);
  });
});
