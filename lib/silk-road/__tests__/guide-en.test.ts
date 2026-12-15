// The English programme guide (template 03 in English): its words, its
// switch, and that Persian keeps every word it had.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => '/',
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));

const switchOn = { value: false };
vi.mock('@/lib/silk-road/site-v2', async (orig) => {
  const real = await orig<typeof import('@/lib/silk-road/site-v2')>();
  return { ...real, siteV2TemplateFor: (locale: string, template: string) => locale === 'en' && template === 'guide' && switchOn.value };
});

const PERSIAN = /[؀-ۿ]/;

/** Every string inside a value, however deep. */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

describe('content/silk-road/guide.ts', () => {
  it('has no Persian script in any English label', async () => {
    const { guideCopy } = await import('@/content/silk-road/guide');
    const en = strings(guideCopy('en'));
    expect(en.length).toBeGreaterThan(30);
    expect(en.filter((s) => PERSIAN.test(s))).toEqual([]);
  });

  it('keeps the Persian words the template had, unchanged', async () => {
    const { guideCopy } = await import('@/content/silk-road/guide');
    const { programmeLabels } = await import('@/content/fa/silk-road-labels');
    const fa = guideCopy('fa');
    expect(guideCopy()).toBe(fa);
    expect(fa.home).toBe('خانه');
    expect(fa.itinerary).toBe('مسیر شما در این صفحه');
    expect(fa.seeSteps).toBe(programmeLabels.seeSteps);
    expect(fa.stamp).toBe(programmeLabels.stamp);
    expect(fa.newWindow).toBe(programmeLabels.newWindow);
    expect(fa.sources.stamp).toBe(programmeLabels.sourcesStamp);
    expect(fa.byline).toEqual({ by: 'نوشته‌ی ', author: 'فرجاد پ.د' });
    expect(fa.reviewed).toBe('آخرین بازبینی');
    expect(fa.checked).toBe('ارقام با منابع رسمی تطبیق داده شده');
    expect(`${fa.slogan.plain}${fa.slogan.accent}`).toBe('ما وکیل مهاجرتی نیستیم — شما را برای پذیرش آماده می‌کنیم.');
    expect(fa.facts.aria).toBe('اعداد کلیدی این مسیر');
    expect(fa.facts.heading).toBeNull();
    expect(`۳${fa.facts.more}`).toBe('۳ عدد دیگر؛ برای دیدن، کنار بکشید');
    expect(fa.facts.note).toBe('ارقام به تاریخ بازبینی این صفحه است و مرجع رسمی هر برنامه ممکن است آن‌ها را تغییر دهد.');
    expect(`${fa.stop.counter[0]}۲${fa.stop.counter[1]}۷`).toBe('بخش ۲ از ۷');
    expect(fa.stop.task).toEqual({
      visual: 'این بخش را ببینید',
      check: 'شرایط را با خودتان بسنجید',
      steps: 'مراحل را تا آخر مرور کنید',
      read: 'این بخش را بخوانید',
    });
    expect(`${fa.stop.donePrefix}x`).toBe('خواندید: x');
    expect(`${fa.stop.more[0]}۲${fa.stop.more[1]}`).toBe('ادامه‌ی این بخش · حدود ۲ دقیقه');
    expect(fa.faq.done).toBe('خواندید: سؤالات متداول');
    expect(`${fa.faq.more[0]}۴${fa.faq.more[1]}`).toBe('پرسش‌های بیشتر (۴)');
    expect(fa.sources.sentence.join('DATE')).toBe('همه‌ی ارقام این صفحه در تاریخ DATE با این صفحه‌ها تطبیق داده شده است. پیش از هر تصمیم، منبع را خودتان ببینید.');
    expect(fa.closing.heading).toBe('هنوز مطمئن نیستید این مسیر برای شماست؟');
    expect(fa.closing.copy).toEqual({ idle: 'کپی', done: 'کپی شد', failed: 'کپی نشد' });
  });

  it('formats dates and numerals per locale', async () => {
    const { guideDate, guideNum } = await import('@/content/silk-road/guide');
    const { faDate } = await import('@/lib/fa/format');
    expect(guideDate('2026-12-15', 'en')).toBe('15 December 2026');
    expect(guideDate('2026-12-02', 'en')).toBe('2 December 2026');
    expect(guideDate('2026-12-15')).toBe(faDate('2026-12-15'));
    expect(guideNum(12, 'en')).toBe('12');
    expect(guideNum(12)).toBe('۱۲');
  });

  it('counts up in Latin digits only when asked', async () => {
    const { formatNumeral } = await import('@/lib/fa/format');
    expect(formatNumeral(300000, ',')).toBe('۳۰۰,۰۰۰');
    expect(formatNumeral(300000, ',', true)).toBe('300,000');
  });
});

describe('EnGuide: the English guide switch', () => {
  const trail = [{ name: 'Belgium', path: '/europe/belgium' }];
  beforeEach(() => {
    switchOn.value = false;
  });

  it('renders EnGuideLayout, unchanged, while the template is off', async () => {
    const { default: EnGuide } = await import('@/components/guide/EnGuide');
    const { default: EnGuideLayout } = await import('@/components/guide/EnGuideLayout');
    const { page } = await import('@/content/en/europe-belgium');
    const el = EnGuide({ page, trail }) as React.ReactElement<Record<string, unknown>>;
    expect(el.type).toBe(EnGuideLayout);
    expect(el.props).toEqual({ page, trail });
  });

  it('renders SrGuideLayout in English when the template is on', async () => {
    switchOn.value = true;
    const { default: EnGuide } = await import('@/components/guide/EnGuide');
    const { default: SrGuideLayout } = await import('@/components/silk-road/guide/SrGuideLayout');
    const { page } = await import('@/content/en/europe-belgium');
    const el = EnGuide({ page, trail }) as React.ReactElement<Record<string, unknown>>;
    expect(el.type).toBe(SrGuideLayout);
    expect(el.props).toEqual({ page, trail, locale: 'en' });
  });

  it('is what every English guide route renders, and the Persian branches are untouched', () => {
    const files = [
      'components/pnp/pnpRoute.tsx',
      'components/usa/usaRoute.tsx',
      'app/[locale]/(public)/c10-work-permit/page.tsx',
      'app/[locale]/(public)/start-up-chile/page.tsx',
      'app/[locale]/(public)/uk/innovator-founder/page.tsx',
      'app/[locale]/(public)/europe/belgium/page.tsx',
      'app/[locale]/(public)/pnp/alberta/foreign-graduate-entrepreneur/page.tsx',
    ];
    for (const f of files) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toContain("import EnGuide from '@/components/guide/EnGuide';");
      expect(src, f).not.toContain('<EnGuideLayout');
      expect(src, f).toContain('<EnGuide');
    }
    expect(readFileSync('components/pnp/pnpRoute.tsx', 'utf8')).toContain('afterHero={<ProvinceRail current={page.path} />}');
  });
});

describe('SrGuideLayout in English', () => {
  it('draws the English guide with no Persian words of its own and the live English SEO layer', async () => {
    const { default: SrGuideLayout } = await import('@/components/silk-road/guide/SrGuideLayout');
    const { enGuideJsonLd } = await import('@/components/guide/EnGuideLayout');
    const { page } = await import('@/content/en/pnp-alberta');
    const trail = [
      { name: 'Provincial Nominee Programs', path: '/pnp' },
      { name: 'Alberta', path: page.path },
    ];
    const html = renderToStaticMarkup(React.createElement(SrGuideLayout, { page, trail, locale: 'en' }));
    // Visible text and labels, minus the flag's own label (hidden in English) and the JSON-LD.
    const text = html
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/aria-label="پرچم [^"]*"/g, '');
    expect(text.match(/[^\s<>"]*[؀-ۿ][^\s<>"]*/g) ?? []).toEqual([]);
    // The same three JSON-LD blocks as EnGuideLayout.
    expect(html).toContain(JSON.stringify(enGuideJsonLd(page, trail)[0]).slice(0, 80));
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toContain(page.hero.headline.split(':')[1].trim().split(' ')[0]);
    for (const s of page.sections) expect(html).toContain(s.heading.replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
    for (const f of page.faqs) expect(html).toContain(f.q.replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
    for (const s of page.sources ?? []) expect(html).toContain(`href="${s.url.replace(/&/g, '&amp;')}"`);
    expect(html).toContain('Frequently asked questions');
    expect(html).toContain('Official sources');
    expect(html).toContain('Not sure this route is yours?');
    expect(html).toContain('href="#sources"');
  });
});
