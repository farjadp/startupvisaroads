import { describe, it, expect } from 'vitest';
import {
  SR_ROUTE_THEME,
  shortLabel,
  stepsOf,
  isClosed,
  offersSelfCheck,
  isCheckStop,
  isRoleStop,
  ghostTarget,
  splitHeadline,
  latinRuns,
  srFlagFor,
  stampLabel,
  domainOf,
  gallerySlot,
} from '../guide';
import { page as finland } from '@/content/fa/europe-finland';
import { page as canada } from '@/content/fa/canada-startup-visa';
import { page as o1a } from '@/content/fa/usa-o-1a';
import type { FaSection } from '@/lib/fa/content';

const LABELS = { paused: 'متوقف', closed: 'باز نیست', closedPassport: 'برای پاسپورت ایرانی باز نیست' };
const sec = (over: Partial<FaSection>): FaSection => ({ heading: 'بخش', body: [], ...over });

describe('theme bridge', () => {
  it('is navy and gold from the token file, with navy (not gold) for small accent text', () => {
    expect(SR_ROUTE_THEME.accent).toBe('#C9A15B');
    expect(SR_ROUTE_THEME.accentText).toBe('#1B2A44');
    expect(SR_ROUTE_THEME.deep).toBe('#111C2F');
    expect(SR_ROUTE_THEME.soft).toContain('color-mix');
  });
});

describe('shortLabel', () => {
  it('cuts at the first colon, dash or question mark, and at 28 characters', () => {
    expect(shortLabel('مراحل: از ایده تا کارت اقامت')).toBe('مراحل');
    expect(shortLabel('مجوز استارتاپ فنلاند چیست؟')).toBe('مجوز استارتاپ فنلاند چیست');
    expect(shortLabel('الف'.repeat(20)).endsWith('…')).toBe(true);
    // Never cut inside a word (/fa/usa/assessment showed «…می‌…»).
    expect(shortLabel('این ارزیابی چه چیزی را می‌سنجد')).toBe('این ارزیابی چه چیزی را می‌سنجد');
    const long = shortLabel('چرا بنیان‌گذاران خوب در مصاحبه‌ی سازمان تأییدشده رد می‌شوند و چه باید کرد');
    expect(long.endsWith('…')).toBe(true);
    expect('چرا بنیان‌گذاران خوب در مصاحبه‌ی سازمان تأییدشده رد می‌شوند'.split(' ')).toContain(long.slice(0, -1).split(' ').pop());
  });
});

describe('stepsOf', () => {
  it('turns «۱. …» bullets into steps and splits title from body', () => {
    const s = stepsOf(sec({ bullets: ['۱. ارزیابی — تیم و بازار', '۲. بسته — بیزینس‌پلن', '۳. تصمیم Migri.'] }));
    expect(s).toHaveLength(3);
    expect(s![0]).toEqual({ n: '۱', title: 'ارزیابی', body: 'تیم و بازار' });
    expect(s![2].body).toBe('');
  });
  it('returns null for plain bullets or fewer than three', () => {
    expect(stepsOf(sec({ bullets: ['الف', 'ب', 'پ'] }))).toBeNull();
    expect(stepsOf(sec({ bullets: ['۱. الف', '۲. ب'] }))).toBeNull();
  });
});

describe('self-check and manuscript rules', () => {
  it('hides both on paused/closed programmes and on Israel and Canada SUV', () => {
    expect(isClosed({ tone: 'paused', title: '', body: '' })).toBe(true);
    expect(isClosed({ tone: 'changed', title: '', body: '' })).toBe(false);
    expect(offersSelfCheck(finland)).toBe(true);
    expect(offersSelfCheck(canada)).toBe(false);
    expect(offersSelfCheck(o1a)).toBe(false);
    expect(offersSelfCheck({ path: '/israel' })).toBe(false);
  });
  it('finds the Finland «شرایط» stop and the «نقش ما» stop', () => {
    const check = finland.sections.filter((s) => isCheckStop(s, true));
    // Same rule as the live page: both of Finland's «شرایط» stops carry a self-check.
    expect(check.map((s) => s.heading)).toEqual(['شرایط: Business Finland دقیقاً چه می‌خواهد', 'مدت مجوز، تمدید و شرایط ماندن']);
    expect(finland.sections.filter(isRoleStop)).toHaveLength(1);
    expect(isCheckStop(check[0], false)).toBe(false);
  });
});

describe('ghostTarget', () => {
  it('points at the first stop with steps, and is absent when closed', () => {
    const k = finland.sections.findIndex((s) => s.lead?.type === 'steps');
    expect(ghostTarget(finland)).toBe(`s${k + 1}`);
    expect(ghostTarget(o1a)).toBeNull();
    expect(ghostTarget({ sections: [sec({})] })).toBeNull();
  });
});

describe('splitHeadline', () => {
  it('splits at the first colon and keeps every character', () => {
    const h = finland.hero.headline;
    const { lead, rest } = splitHeadline(h);
    expect(lead).toBe('فنلاند:');
    expect(lead + rest).toBe(h);
    expect(splitHeadline('بدون دونقطه')).toEqual({ lead: '', rest: 'بدون دونقطه' });
  });
});

describe('latinRuns', () => {
  it('keeps accented Latin words whole (ü, é, ñ)', () => {
    expect(latinRuns('ترکیه · Türkiye Tech Visa').filter((r) => r.latin).map((r) => r.text)).toEqual(['Türkiye Tech Visa']);
    expect(latinRuns('فرم Déclaration و España').filter((r) => r.latin).map((r) => r.text)).toEqual(['Déclaration', 'España']);
  });

  it('separates Latin programme names from Persian and loses nothing', () => {
    const t = 'فنلاند · Start-up Entrepreneur Permit';
    const runs = latinRuns(t);
    expect(runs.map((r) => r.text).join('')).toBe(t);
    expect(runs.filter((r) => r.latin).map((r) => r.text)).toEqual(['Start-up Entrepreneur Permit']);
  });

  it('leaves a sentence-final full stop outside the Latin run (design QA 14 Dec 2026)', () => {
    const t = 'درخواست به Start-up Denmark. سپس به SIRI.';
    const runs = latinRuns(t);
    expect(runs.map((r) => r.text).join('')).toBe(t);
    expect(runs.filter((r) => r.latin).map((r) => r.text)).toEqual(['Start-up Denmark', 'SIRI']);
    expect(runs[runs.length - 1]).toEqual({ text: '.', latin: false });
    // Inner dots stay: versions, abbreviations mid-run.
    expect(latinRuns('نسخه‌ی v1.2 و U.S. Department').filter((r) => r.latin).map((r) => r.text)).toEqual(['v1.2', 'U.S. Department']);
  });
});

describe('stampLabel', () => {
  it('cuts a change at its dash, uses nav labels or the passport wording otherwise', () => {
    expect(stampLabel(finland.status!, LABELS)).toBe('قوانین در حال تغییرند');
    expect(stampLabel(o1a.status!, LABELS)).toBe(LABELS.closedPassport);
    expect(stampLabel({ tone: 'paused', title: 'x', body: '' }, LABELS, 'متوقف')).toBe('متوقف');
    expect(stampLabel({ tone: 'closed', title: 'بسته', body: '' }, LABELS)).toBe('باز نیست');
  });
});

describe('domainOf / gallerySlot', () => {
  it('derives the host for the luggage tag', () => {
    expect(domainOf('https://www.ircc.canada.ca/en/x')).toBe('ircc.canada.ca');
    expect(domainOf('not a url')).toBe('');
  });
  it('spreads photographs evenly, as live', () => {
    expect([0, 1].map((k) => gallerySlot(k, 18, 2))).toEqual([6, 12]);
  });
});

describe('srFlagFor', () => {
  it('completes the flags v2 needs without touching flagFor', () => {
    expect(srFlagFor('/usa/o-1a')).toBe('us');
    expect(srFlagFor('/usa-eb2-niw')).toBe('us');
    expect(srFlagFor('/usa')).toBe('us');
    expect(srFlagFor('/canada-startup-visa/cost')).toBe('ca');
    expect(srFlagFor('/europe/finland')).toBe('fi');
    expect(srFlagFor('/about')).toBeUndefined();
  });
});

describe('mid-guide booking band', () => {
  it('maps guide paths to booking route keys the booking form accepts', async () => {
    const { bookingRouteFor } = await import('../guide');
    const { ROUTE_KEYS } = await import('@/lib/booking/schema');
    const cases: [string, string | null][] = [
      ['/europe/finland', 'finland'],
      ['/europe/bulgaria', 'bulgaria'],
      ['/country/usa', 'usa'],
      ['/usa/o-1a', 'usa'],
      ['/usa-eb2-niw', 'usa'],
      ['/canada-startup-visa/cost', 'canada'],
      ['/pnp/bc', 'canada'],
      ['/turkey-tech-visa', 'turkey'],
      ['/australia', 'australia'],
      ['/israel', 'israel'],
      ['/uk/innovator-founder', 'uk'],
      ['/about', null],
    ];
    for (const [p, k] of cases) {
      expect(bookingRouteFor(p)).toBe(k);
      if (k) expect((ROUTE_KEYS as readonly string[]).includes(k)).toBe(true);
    }
  });
  it('sits after the middle section, and not on short pages', async () => {
    const { midGuideIndex } = await import('../guide');
    expect(midGuideIndex(2)).toBe(-1);
    expect(midGuideIndex(3)).toBe(0);
    expect(midGuideIndex(8)).toBe(3);
    expect(midGuideIndex(9)).toBe(3);
  });
});
