import { describe, expect, it } from 'vitest';
import { LEGAL_DOCS_FA, privacyFa, termsFa } from '@/content/fa/legal';
import { allIds, isPublishable, legalJsonLd, tocItems } from '@/lib/silk-road/legal';
import { FA_PATHS, FA_PAIRED } from '@/lib/fa/paths';
import { consentCookieString, consentFromCookieString, isNonEssentialCookie, parseConsent } from '@/lib/consent';

const text = (doc: typeof privacyFa) => JSON.stringify(doc.sections);

describe('Persian legal documents (template 24)', () => {
  it.each(LEGAL_DOCS_FA)('$key is publishable, dated and listed in FA_PATHS with its English twin', (doc) => {
    expect(isPublishable(doc)).toBe(true);
    expect(doc.updated >= doc.effective).toBe(true);
    expect(FA_PATHS).toContain(doc.path);
    expect(FA_PAIRED[doc.path as keyof typeof FA_PAIRED]).toBe(doc.path);
    expect(doc.enTwin).toBe(`/en${doc.path}`);
  });

  it.each(LEGAL_DOCS_FA)('$key has unique, Latin section ids and a TOC that matches them', (doc) => {
    const ids = allIds(doc);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z-]*$/);
    expect(tocItems(doc).map((t) => t.id)).toEqual(doc.sections.map((s) => s.id));
  });

  it.each(LEGAL_DOCS_FA)('$key JSON-LD dates equal the shown dates', (doc) => {
    const [page] = legalJsonLd(doc) as unknown as [{ datePublished: string; dateModified: string; inLanguage: string }];
    expect(page.datePublished).toBe(doc.effective);
    expect(page.dateModified).toBe(doc.updated);
    expect(page.inLanguage).toBe('fa-IR');
  });

  it.each(LEGAL_DOCS_FA)('$key has no em or en dashes and no Arabic yeh/kaf', (doc) => {
    const t = text(doc) + doc.title + doc.description + doc.intro.join('');
    expect(t).not.toMatch(/[—–]/);
    expect(t).not.toMatch(/[يك]/);
  });

  it('the terms carry the refund undertaking exactly as scoped, with its exclusions', () => {
    const refund = termsFa.sections.find((s) => s.id === 'refund');
    const t = JSON.stringify(refund);
    expect(t).toContain('دوازده ماه از پرداخت قسط اول');
    expect(t).toContain('تأییدیه‌ی نهاد ارزیاب');
    expect(t).toContain('بازگشت وجه نداریم');
    expect(t).toContain('درخواست اقامت یا ویزا را رد کند');
    expect(t).toContain('مدارک یا وضعیت شخصی خود شما');
    // never a blanket "no refunds"
    expect(text(termsFa)).not.toMatch(/غیرقابل بازگشت|non-refundable/i);
  });

  it('the privacy policy names every processor the code uses, and the 12-month retentions', () => {
    const t = text(privacyFa);
    for (const name of ['Google Cloud', 'Cloudflare', 'Telegram', 'Google Analytics', 'OpenAI', 'Resend', 'Twilio', 'Expo', 'europe-west1']) expect(t).toContain(name);
    expect(t).toContain('تا ۱۲ ماه پس از زمان جلسه');
    expect(t).toContain('درخواست هم‌بنیان‌گذار: ۱۲ ماه');
    for (const c of ['vr_consent', 'NEXT_LOCALE', 'finder_session', '_ga', '__obref']) expect(t).toContain(c);
    expect(t).toContain('PIPEDA');
    expect(t).toContain('GDPR');
  });
});

describe('cookie consent', () => {
  it('reads only a valid choice', () => {
    expect(parseConsent('granted')).toBe('granted');
    expect(parseConsent('denied')).toBe('denied');
    expect(parseConsent('yes')).toBeNull();
    expect(consentFromCookieString('NEXT_LOCALE=fa; vr_consent=granted; _ga=1')).toBe('granted');
    expect(consentFromCookieString('NEXT_LOCALE=fa')).toBeNull();
  });

  it('writes a 180-day, site-wide, lax cookie', () => {
    expect(consentCookieString('denied', true)).toBe('vr_consent=denied; Max-Age=15552000; Path=/; SameSite=Lax; Secure');
  });

  it('classes only the analytics and pixel cookies as non-essential', () => {
    for (const n of ['_ga', '_ga_SZ34QLY2ZV', '__obref', '__oppref']) expect(isNonEssentialCookie(n)).toBe(true);
    for (const n of ['NEXT_LOCALE', 'vr_consent', 'finder_session', 'sr_journal_view']) expect(isNonEssentialCookie(n)).toBe(false);
  });
});
