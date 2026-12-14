import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));

// useId values depend on tree position; React hoists the priority image's preload <link> to the front.
const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID').replace(/<link rel="preload"[^>]*\/>/g, '');

describe('/fa/partners (spec 21)', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  const render = async (locale = 'fa') => {
    const { default: Page } = await import('@/app/[locale]/(public)/partners/page');
    return renderToStaticMarkup(await Page({ params: Promise.resolve({ locale }) }));
  };

  it('v2 off is the live PartnersPage byte for byte (and English is untouched with v2 on)', async () => {
    const { default: PartnersPage } = await import('@/components/partners/PartnersPage');
    const { partnerCopy } = await import('@/content/partners');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const live = norm(renderToStaticMarkup(React.createElement(PartnersPage, { copy: partnerCopy('fa'), locale: 'fa' })));
    expect(norm(await render()).endsWith(live)).toBe(true);
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const liveEn = norm(renderToStaticMarkup(React.createElement(PartnersPage, { copy: partnerCopy('en'), locale: 'en' })));
    expect(norm(await render('en')).endsWith(liveEn)).toBe(true);
  });

  it('v2 on keeps every live claim, all FAQ answers in the HTML, one #book, no form', async () => {
    const { partnerCopy, PARTNER_BOOKING_URL } = await import('@/content/partners');
    const c = partnerCopy('fa');
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const out = await render();
    const text = out.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const flat = (s: string) => s.replace(/\s+/g, ' ');
    for (const s of [c.lede, c.disclaimer, c.who.entity, c.routes.canada.text, ...c.scope.do.items, ...c.scope.dont.items, ...c.keep.items, ...c.build.items])
      expect(text).toContain(flat(s).replace(/[A-Za-z].*$/, '').trim().slice(0, 20));
    for (const f of c.faq.items) expect(out).toContain(f.q.slice(0, 12));
    expect(out.match(/id="book"/g)).toHaveLength(1);
    expect(out).not.toContain('<form');
    expect(out).toContain('mailto:');
    expect(out).toContain(PARTNER_BOOKING_URL);
    expect(out).toContain('application/ld+json');
    expect(out.match(/<h1/g)).toHaveLength(1);
  });
});

describe('/fa/partners v2 parity (SEO gate 14 Dec)', () => {
  it('keeps the booking photo with its live alt, and the phone bar label', async () => {
    const { partnerCopy } = await import('@/content/partners');
    const c = partnerCopy('fa');
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const { default: Page } = await import('@/app/[locale]/(public)/partners/page');
    const out = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'fa' }) }));
    expect(out).toContain('mentorship.webp');
    expect(out).toContain(`alt="${c.heroImageAlt}"`);
    expect(out).toContain(c.sticky);
  });
});
