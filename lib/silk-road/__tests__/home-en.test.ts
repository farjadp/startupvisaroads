// ============================================================================
// The English v2 home (SrHome locale="en", content/silk-road/home-en.ts,
// lib/silk-road/atlas-en.ts): copy rules, search parity with the live /en
// home, the switch, and the Persian home left as it was.
// ============================================================================
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

let pathname = '/';
vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => pathname,
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', async () => {
  const messages = (await import('@/messages/en.json')).default as Record<string, Record<string, string>>;
  return {
    setRequestLocale: vi.fn(),
    getTranslations: vi.fn(async ({ namespace }: { namespace: string }) =>
      Object.assign((k: string) => messages[namespace]?.[k] ?? k, { raw: (k: string) => messages[namespace]?.[k] ?? k }),
    ),
  };
});
vi.mock('next-intl', () => ({ useTranslations: () => (k: string) => k }));
vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var', className: 'font-sr-num-cls' }) }));
vi.mock('@/lib/prisma', () => ({ default: { article: { findMany: vi.fn(async () => []) } } }));

// The English template list is code (EN_V2_TEMPLATES); the tests flip it here.
let enHome = false;
vi.mock('@/lib/silk-road/site-v2', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/silk-road/site-v2')>();
  return {
    ...actual,
    siteV2TemplateFor: (locale: string, template: 'guide' | 'home', env: Record<string, string | undefined> = process.env) =>
      actual.siteV2TemplateFor(locale, template, env, new Set(enHome ? ['home' as const] : [])),
  };
});

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');

const article = {
  id: 'a1',
  slug: 'ontario-vs-bc-pnp-for-entrepreneurs-practical-comparison',
  title: 'Ontario vs BC PNP for Entrepreneurs: A Practical Comparison',
  coverImage: null,
  createdAt: new Date('2026-09-05T12:00:00Z'),
  category: { name: 'Canada PNP', slug: 'canada-pnp' },
};

const enHtml = async () => {
  const { default: SrHome } = await import('@/components/silk-road/home/SrHome');
  return renderToStaticMarkup(React.createElement(SrHome, { articles: [article], locale: 'en' }));
};

/** Every string in a value, recursively (functions are called with a sample name). */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return /^(https?:|tel:|mailto:|\/)/.test(v) ? [] : [v];
  if (typeof v === 'function') return strings((v as (s: string) => unknown)('Sample'));
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

/**
 * Every digit run the English copy may contain, with where it comes from.
 * A number that is not here fails the test: add it only with its source.
 */
const ALLOWED_NUMBERS: Record<string, string> = {
  '01': 'content/fa/home.ts → hero.roadmap.steps[0].n',
  '02': 'content/fa/home.ts → hero.roadmap.steps[1].n',
  '03': 'content/fa/home.ts → hero.roadmap.steps[2].n',
  '1': 'week 1, content/fa/silk-road-home.ts → journey; +1 in the phone number',
  '2': 'weeks 2 to 6, content/fa/silk-road-home.ts → journey',
  '3': '3 minutes, /en/which-path (content/silk-road/home-en.ts cites it)',
  '6': 'weeks 2 to 6, content/fa/silk-road-home.ts → journey',
  '7': 'week 7 (journey); 7 questions, /en/which-path and lib/nav.ts',
  '8': 'week 8, content/fa/silk-road-home.ts → journey',
  '99': '99% online, content/fa/silk-road-home.ts → proof.stats[4]',
  '300': 'about 300 declined, content/fa/silk-road-home.ts → proof.declined',
  '613': 'phone, content/contact.ts → MAIN_CONTACT',
  '515': 'phone, content/contact.ts → MAIN_CONTACT',
  '0727': 'phone, content/contact.ts → MAIN_CONTACT',
  '300,000': 'live English FAQ (Alberta), content/en/pnp-alberta.ts',
  '500,000': 'live English FAQ (Manitoba), content/en/pnp-manitoba.ts',
};

describe('English home copy (content/silk-road/home-en.ts)', () => {
  it('has no Persian or Arabic script', async () => {
    const mod = await import('@/content/silk-road/home-en');
    for (const s of strings(mod)) expect(s, s).not.toMatch(ARABIC_SCRIPT);
  });

  it('has no number without a source', async () => {
    const mod = await import('@/content/silk-road/home-en');
    const found = new Set(strings(mod).flatMap((s) => s.match(/\d[\d,]*\d|\d/g) ?? []));
    for (const n of found) expect(ALLOWED_NUMBERS, `unsourced number ${n}`).toHaveProperty([n]);
  });

  it('the proof figures are the Persian home’s figures, in the same order', async () => {
    const { proofEn } = await import('@/content/silk-road/home-en');
    const { proof } = await import('@/content/fa/silk-road-home');
    expect(proofEn.stats.map((s) => s.value)).toEqual(proof.stats.map((s) => s.value));
    expect(proofEn.declined.value).toBe(proof.declined.value);
  });

  it('the journey keeps the Persian weeks and links', async () => {
    const { journeyEn } = await import('@/content/silk-road/home-en');
    const { journey } = await import('@/content/fa/silk-road-home');
    expect(journeyEn.steps).toHaveLength(journey.steps.length);
    expect(journeyEn.steps.map((s) => s.link?.href)).toEqual(journey.steps.map((s) => s.link?.href));
    expect(journeyEn.cta.href).toBe(journey.cta.href);
  });

  it('keeps the live h1 words (messages/en.json → Hero)', async () => {
    const { heroEn } = await import('@/content/silk-road/home-en');
    const messages = (await import('@/messages/en.json')).default as { Hero: { title_first: string; title_second: string } };
    expect([...heroEn.headline]).toEqual([messages.Hero.title_first, messages.Hero.title_second]);
  });

  it('no hype, no prices, no Iranian-only matter', async () => {
    const mod = await import('@/content/silk-road/home-en');
    const all = strings(mod).join('\n');
    expect(all).not.toMatch(/!|1%|\bCAD \d[\d,]* (?:fee|price)|Iran|sanction|biometric|Persian/i);
    expect(all).not.toMatch(/webinar/i);
  });
});

describe('English atlas (lib/silk-road/atlas-en.ts)', () => {
  it('every strip has an English guide description and a guide link, Israel included', async () => {
    const { homeAtlasEn } = await import('@/lib/silk-road/atlas-en');
    const atlas = homeAtlasEn();
    expect(atlas.map((d) => d.key)).toContain('israel');
    expect(atlas).toHaveLength(15);
    for (const d of atlas) {
      expect(d.body.length, d.key).toBeGreaterThan(40);
      expect(d.linkText, d.key).toMatch(/ guide$/);
      expect(`${d.title} ${d.body} ${d.linkText} ${d.eyebrow}`, d.key).not.toMatch(ARABIC_SCRIPT);
    }
    expect(atlas.find((d) => d.key === 'denmark')!.linkText).toBe('Denmark Startup Visa guide');
    expect(atlas.find((d) => d.key === 'canada')!.status).toBe('Start-Up Visa · paused');
  });

  it('every strip links to a page of the English menu', async () => {
    const { homeAtlasEn } = await import('@/lib/silk-road/atlas-en');
    const { NAV } = await import('@/lib/nav');
    const menu = new Set(NAV.en.regions.flatMap((r) => r.links.map((l) => l.href)));
    for (const d of homeAtlasEn()) expect(menu.has(d.href), d.href).toBe(true);
  });

  it('the Estonia strip says what the Estonia page says (EstoniaEn.tsx → EN_META)', async () => {
    const { ESTONIA_EN } = await import('@/lib/silk-road/atlas-en');
    const { EN_META } = await import('@/app/[locale]/(public)/europe/estonia/EstoniaEn');
    expect(ESTONIA_EN).toEqual({ title: EN_META.title, description: EN_META.description });
  });

  it('guideHeadEn keeps only the head of a title', async () => {
    const { guideHeadEn } = await import('@/lib/silk-road/atlas-en');
    expect(guideHeadEn('Denmark Startup Visa 2026')).toBe('Denmark Startup Visa');
    expect(guideHeadEn('Türkiye Tech Visa: Three Years, And 22 Startups')).toBe('Türkiye Tech Visa');
    expect(guideHeadEn('US Visa Routes for Startup Founders — Seven Routes Compared')).toBe('US Visa Routes for Startup Founders');
  });
});

describe('SrHome locale="en"', () => {
  it('one h1, the live words; the four live FAQ questions and answers', async () => {
    const out = await enHtml();
    const { HOME_FAQ_EN } = await import('@/content/silk-road/home-en');
    expect(out.match(/<h1/g)).toHaveLength(1);
    const h1 = out.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1].replace(/<[^>]+>/g, '');
    expect(h1).toBe('Startup Visa mentorship.');
    const text = out.replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
    for (const f of HOME_FAQ_EN) {
      expect(text).toContain(f.q);
      expect(text).toContain(f.a);
    }
  });

  it('keeps every internal path the live English home had', async () => {
    const out = await enHtml();
    for (const p of [
      '/book-meeting',
      '/country/denmark',
      '/europe/netherlands',
      '/country/finland',
      '/pnp',
      '/pnp/alberta',
      '/pnp/manitoba',
      '/pnp/nova-scotia',
      '/pnp/new-brunswick',
      '/pnp/pei',
      '/blog',
      `/blog/${article.slug}`,
      '/which-path',
    ])
      expect(out, p).toContain(`href="${p}"`);
  });

  it('emits no JSON-LD of its own (the page keeps the /en WebPage + FAQPage)', async () => {
    expect(await enHtml()).not.toContain('application/ld+json');
  });

  it('no Persian text, except the flags’ own labels inside aria-hidden', async () => {
    const out = (await enHtml()).replace(/aria-label="پرچم [^"]*"/g, '');
    expect(out).not.toMatch(ARABIC_SCRIPT);
    expect(out).toMatch(/<span aria-hidden="true" class="flex shrink-0"><svg[^>]*role="img"/);
  });

  it('no video band, no /destinations links, English dates, Latin figures', async () => {
    const out = await enHtml();
    expect(out).not.toContain('youtube');
    expect(out).not.toContain('href="/destinations');
    expect(out).toContain('Sep 5, 2026');
    expect(out).toContain('5,000');
    expect(out).toContain('sr-atlas-panel-israel');
  });
});

describe('Persian home unchanged', () => {
  it('locale defaults to Persian: the same markup with or without locale="fa"', async () => {
    const { default: SrHome } = await import('@/components/silk-road/home/SrHome');
    const plain = renderToStaticMarkup(React.createElement(SrHome, { articles: [article] }));
    const fa = renderToStaticMarkup(React.createElement(SrHome, { articles: [article], locale: 'fa' }));
    expect(norm(fa)).toBe(norm(plain));
    expect(plain).toContain('fa-home-heading');
    expect(plain).not.toContain('Five ways to reach us');
    expect(plain).not.toContain('Canada entrepreneur provinces');
  });

  it('the closing band stays Persian on /fa', async () => {
    const { default: SrCtaBand } = await import('@/components/silk-road/SrCtaBand');
    pathname = '/';
    const out = renderToStaticMarkup(React.createElement(SrCtaBand));
    expect(out).toContain('sr-home-closing-title');
    expect(out).toContain('href="https://t.me/startupvisamentor"');
  });
});

describe('the English switch', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2_LOCALES;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = prev;
    enHome = false;
    pathname = '/';
  });

  it('ships off: without NEXT_PUBLIC_SITE_V2_LOCALES the English home is never v2', async () => {
    const actual = await vi.importActual<typeof import('@/lib/silk-road/site-v2')>('@/lib/silk-road/site-v2');
    expect(actual.siteV2TemplateFor('en', 'home', { NEXT_PUBLIC_SITE_V2: '1' })).toBe(false);
  });

  it('off: /en renders today’s English home, with its JSON-LD', async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/page');
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    enHome = false;
    const off = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'en' }) }));
    expect(off).toContain('The <br/> Methodology');
    expect(off).not.toContain('sr-paths-heading');
    expect(off.match(/application\/ld\+json/g)).toHaveLength(2);
    expect(off).toContain('"@type":"FAQPage"');
  });

  it('on: /en renders the v2 home with the same JSON-LD', async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/page');
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    enHome = false;
    const ld = (h: string) => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    const off = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'en' }) }));
    enHome = true;
    const on = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'en' }) }));
    expect(on).toContain('sr-paths-heading');
    expect(on).not.toContain('Methodology');
    expect(ld(on)).toHaveLength(2);
    expect(ld(on)).toEqual(ld(off));
  });

  it('on but the English shell off: still today’s page', async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/page');
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = '';
    enHome = true;
    const out = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'en' }) }));
    expect(out).toContain('Methodology');
  });

  it('the English closing band replaces the gold band on / only when the template is on', async () => {
    const { default: SrCtaBand } = await import('@/components/silk-road/SrCtaBand');
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    pathname = '/';
    enHome = false;
    expect(renderToStaticMarkup(React.createElement(SrCtaBand, { locale: 'en' }))).toContain('sr-cta-band-title');
    enHome = true;
    const home = renderToStaticMarkup(React.createElement(SrCtaBand, { locale: 'en' }));
    expect(home).toContain('sr-home-closing-title');
    expect(home).toContain('Book the free session');
    expect(home).not.toMatch(ARABIC_SCRIPT);
    pathname = '/pricing';
    expect(renderToStaticMarkup(React.createElement(SrCtaBand, { locale: 'en' }))).toContain('sr-cta-band-title');
  });
});
