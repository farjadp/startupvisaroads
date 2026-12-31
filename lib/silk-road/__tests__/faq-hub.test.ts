import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href: `/fa${href}`, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/app/[locale]/(public)/faq/FaqEn', () => ({ default: () => React.createElement('div', null, 'EN') }));
vi.mock('@/app/[locale]/(public)/faq/FaqEn.ru', () => ({ default: () => React.createElement('div', null, 'RU') }));

import { page } from '@/content/fa/faq';
import { FAQ_GUIDE_LINKS, FAQ_IDS, v2Brand } from '@/content/fa/faq-v2';
import { hubGroups, hubSchemaFaqs, matches, normalizeFa } from '@/lib/silk-road/faq-hub';

const text = (html: string) => html.replace(/<[^>]+>/g, '');
const esc = (s: string) => renderToStaticMarkup(React.createElement(React.Fragment, null, s));

describe('faq-hub (spec 23)', () => {
  it('normalises Arabic letters, ZWNJ, digits and tashkeel', () => {
    expect(normalizeFa('كيفيّة')).toBe('کیفیه'.replace('ه', 'ه'));
    expect(normalizeFa('هزینه‌ی  ۳۰')).toBe('هزینه ی 30');
    expect(normalizeFa('٤٥ EB-2')).toBe('45 eb-2');
    expect(normalizeFa('آمریکا')).toBe('امریکا');
  });

  it('matches every token, in any order', () => {
    const h = normalizeFa('هزینه‌ی کل ویزای استارتاپ کانادا');
    expect(matches(h, 'هزینه کانادا')).toBe(true);
    expect(matches(h, 'کانادا هزينه')).toBe(true);
    expect(matches(h, 'هزینه آلمان')).toBe(false);
    expect(matches(h, '   ')).toBe(true);
  });

  it('gives every live question one stable, unique id', () => {
    const groups = page.faqGroups!;
    expect(FAQ_IDS.map((g) => g.length)).toEqual(groups.map((g) => g.faqs.length));
    const ids = hubGroups(page).flatMap((g) => g.items.map((i) => i.id));
    expect(ids).toHaveLength(45);
    expect(new Set(ids).size).toBe(45);
    expect(ids.every((id) => /^[a-z0-9-]+$/.test(id))).toBe(true);
  });

  it('links the six duplicates to their guide and leaves them out of the FAQPage', () => {
    const items = hubGroups(page).flatMap((g) => g.items);
    const byId = Object.fromEntries(items.map((i) => [i.id, i.q]));
    expect(byId['suv-paused']).toBe('ویزای استارتاپ کانادا بسته شده است؟');
    expect(byId['suv-cofounders']).toBe('می‌توانم با هم‌بنیان‌گذارانم برای ویزای استارتاپ اقدام کنم؟');
    expect(byId['ircc-pay-from-iran']).toBe('می‌توانم هزینه‌های IRCC را از ایران پرداخت کنم؟');
    expect(byId['niw-iranians']).toBe('EB-2 NIW برای ایرانی‌ها ممکن است؟');
    expect(byId['niw-vs-eb1a']).toBe('فرق EB-2 NIW با EB-1A چیست؟');
    expect(byId['niw-phd']).toBe('برای EB-2 NIW باید دکتری داشته باشم؟');
    expect(Object.keys(FAQ_GUIDE_LINKS)).toHaveLength(6);
    expect(hubSchemaFaqs(hubGroups(page))).toHaveLength(39);
    expect(items.map((i) => i.n)).toEqual(Array.from({ length: 45 }, (_, i) => i + 1));
  });

  it('replaces the old brand name in v2 only (coordinator, spec 23 Q4)', () => {
    const us = hubGroups(page)[7].items;
    expect(us.every((i) => !/Startup Visa Roads|محصولی از Ashavid در تورنتو/.test(i.q + i.a))).toBe(true);
    expect(us[0].a).toContain('VisaRoads Inc.، یکی از شرکت‌های Ashavid Inc.، است');
    expect(us[0].q).toBe('VisaRoads چه کاری انجام می‌دهد؟');
    // The live content is untouched (v1 renders it).
    expect(page.faqGroups![7].faqs[0].q).toBe('VisaRoads چه کاری انجام می‌دهد؟');
    expect(v2Brand('بدون برند')).toBe('بدون برند');
  });
});

describe('/fa/faq route', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  const render = async (locale = 'fa') => {
    const { default: Page } = await import('@/app/[locale]/(public)/faq/page');
    return renderToStaticMarkup(await Page({ params: Promise.resolve({ locale }) }));
  };

  it('v2 off renders the live FaPageLayout byte for byte; English never changes', async () => {
    const { default: FaPageLayout } = await import('@/components/fa/FaPageLayout');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const live = renderToStaticMarkup(React.createElement(FaPageLayout, { page, trail: [{ name: 'سؤالات متداول', path: page.path }] }));
    expect(await render()).toBe(live);
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    expect(await render('en')).toBe('<div>EN</div>');
  });

  it('v2 on: one h1, every question and answer in the HTML, live anchors and links, first open', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const out = await render();
    expect(out.match(/<h1[ >]/g)).toHaveLength(1);
    expect(out).toContain(esc(page.hero.headline));
    const t = text(out);
    for (const g of hubGroups(page)) {
      expect(t).toContain(g.heading);
      for (const i of g.items) {
        expect(t).toContain(i.q);
        expect(t).toContain(i.a);
        expect(out).toContain(`id="${i.id}"`);
      }
    }
    expect(out).toContain('id="faq"');
    for (let n = 1; n <= 8; n++) expect(out).toContain(`id="faq-${n}"`);
    expect(out.match(/<details[^>]*\sopen=""/g)).toHaveLength(1);
    expect(out).toMatch(/<details[^>]*id="suv-what"[^>]*open=""|<details[^>]*open=""[^>]*id="suv-what"/);
    expect(out.match(/name="fa-faq"/g)).toHaveLength(45);
    for (const href of ['https://t.me/startupvisamentor', 'https://wa.me/14372860787', '/fa/which-path', '/fa/canada-startup-visa', '/fa/pricing']) expect(out).toContain(`href="${href}"`);
    expect(t).not.toContain('Startup Visa Roads');
    // No live region speaks on load.
    expect(out).not.toMatch(/role="status"[^>]*>[^<]+</);
  });

  it('v2 on: FAQPage holds 39 items whose answers equal the visible text', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const out = await render();
    const ld = [...out.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const flat = ld.flatMap((d) => (Array.isArray(d) ? d : [d]));
    const faq = flat.find((d) => d['@type'] === 'FAQPage');
    expect(faq.mainEntity).toHaveLength(39);
    const visible = text(out);
    for (const q of faq.mainEntity) expect(visible).toContain(q.acceptedAnswer.text);
    expect(flat.some((d) => d['@type'] === 'BreadcrumbList')).toBe(true);
  });
});
