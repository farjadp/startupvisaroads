// ============================================================================
// The English v2 company pages (/en/partners, /en/app, …): each renders its
// v2 template only when the English shell is on AND its template is in the
// list (siteV2TemplateFor), keeps the live English words, and leaves the
// Persian page and the English v1 page as they were.
// ============================================================================
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { SrTemplate } from '@/lib/silk-road/site-v2';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => '/',
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var', className: 'font-sr-num-cls' }) }));
vi.mock('@/lib/team-photos', () => ({ getMoments: vi.fn(async () => []), getTeamWithPhotos: vi.fn(async () => []) }));

// The English template list is code (EN_V2_TEMPLATES); the tests flip it here.
let enOn = new Set<SrTemplate>();
vi.mock('@/lib/silk-road/site-v2', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/silk-road/site-v2')>();
  return {
    ...actual,
    siteV2TemplateFor: (locale: string, template: SrTemplate, env: Record<string, string | undefined> = process.env) =>
      actual.siteV2TemplateFor(locale, template, env, enOn),
  };
});

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
// useId values depend on tree position; React hoists a priority image's preload <link> to the front.
const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID').replace(/<link rel="preload"[^>]*\/>/g, '');
/** Visible text, entities decoded, whitespace folded. */
const text = (h: string) =>
  h
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;| /g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const flat = (s: string) => s.replace(/\s+/g, ' ').trim();
const jsonLd = (h: string) => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);

const env = { v2: process.env.NEXT_PUBLIC_SITE_V2, locales: process.env.NEXT_PUBLIC_SITE_V2_LOCALES };
beforeEach(() => {
  process.env.NEXT_PUBLIC_SITE_V2 = '1';
  process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
  enOn = new Set();
});
afterEach(() => {
  process.env.NEXT_PUBLIC_SITE_V2 = env.v2;
  process.env.NEXT_PUBLIC_SITE_V2_LOCALES = env.locales;
});

const PAGES = {
  about: () => import('@/app/[locale]/(public)/about/page'),
  team: () => import('@/app/[locale]/(public)/team/page'),
  partners: () => import('@/app/[locale]/(public)/partners/page'),
  app: () => import('@/app/[locale]/(public)/app/page'),
  contact: () => import('@/app/[locale]/(public)/contact/page'),
  mentorship: () => import('@/app/[locale]/(public)/mentorship/page'),
  services: () => import('@/app/[locale]/(public)/services/page'),
};

async function render(route: keyof typeof PAGES, locale: string) {
  const mod = await PAGES[route]();
  return norm(renderToStaticMarkup(await mod.default({ params: Promise.resolve({ locale }) })));
}

describe('/en/partners v2 (template 21 in English)', () => {
  it('stays the live English page until "partners" is in the English list', async () => {
    const { default: PartnersPage } = await import('@/components/partners/PartnersPage');
    const { partnerCopy } = await import('@/content/partners');
    const live = norm(renderToStaticMarkup(React.createElement(PartnersPage, { copy: partnerCopy('en'), locale: 'en' })));
    expect((await render('partners', 'en')).endsWith(live)).toBe(true);
    // The English shell off: v1 even with the template listed.
    enOn = new Set(['partners']);
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = '';
    expect((await render('partners', 'en')).endsWith(live)).toBe(true);
  });

  it('on: every live English string, the same JSON-LD, links and one h1, no Persian', async () => {
    const { partnerCopy } = await import('@/content/partners');
    const c = partnerCopy('en');
    const v1 = await render('partners', 'en');
    enOn = new Set(['partners']);
    const out = await render('partners', 'en');
    expect(out).toContain('id="pt-title"');
    expect(out).not.toMatch(ARABIC_SCRIPT);
    const t = text(out);
    for (const s of [
      c.eyebrow, c.h1a, c.h1b, c.lede, c.ctaBook, c.ctaHow, c.disclaimer, c.who.title, c.who.body, c.who.entity, c.who.teamLink,
      c.routes.title, c.routes.intro, c.routes.canada.text, c.handoff.title, c.handoff.intro, c.scope.title, c.booking.title,
      c.booking.note, c.booking.fallback, c.faq.title, c.final.title, c.final.body,
      ...c.keep.items, ...c.build.items, ...c.scope.do.items, ...c.scope.dont.items,
      ...c.handoff.steps.flatMap((s) => [s.title, s.body]),
      ...c.routes.items.flatMap((r) => [r.name, r.permit, r.gate]),
      ...c.who.people.flatMap((p) => [p.name, p.role, p.line]),
      ...c.faq.items.flatMap((f) => [f.q, f.a]),
    ])
      expect(t, s).toContain(text(flat(s)));
    for (const r of c.routes.items) {
      expect(out).toContain(`href="${r.href}"`);
      expect(out).toContain(`href="${r.sourceUrl}"`);
    }
    expect(jsonLd(out)).toEqual(jsonLd(v1));
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out.match(/id="book"/g)).toHaveLength(1);
    // Left to right: no mirrored arrows, English chrome.
    expect(out).not.toContain('-scale-x-100" aria');
    expect(out).toContain('aria-label="Breadcrumb"');
    expect(out).toContain('(opens in a new tab)');
  });

  it('Persian keeps its own page', async () => {
    enOn = new Set(['partners']);
    const { default: SrPartnersPage } = await import('@/components/silk-road/partners/SrPartnersPage');
    const { partnerCopy } = await import('@/content/partners');
    const fa = norm(renderToStaticMarkup(React.createElement(SrPartnersPage, { copy: partnerCopy('fa') })));
    expect((await render('partners', 'fa')).endsWith(fa)).toBe(true);
    expect(fa).toContain('aria-label="مسیر صفحه"');
  });
});

describe('/en/app v2 (AppShowcase variant "silk" in English)', () => {
  it('off: the ink variant; on: the silk variant with the same visible words and JSON-LD', async () => {
    const v1 = await render('app', 'en');
    expect(v1).toContain('bg-[#F2F0E9]');
    enOn = new Set(['app']);
    const v2 = await render('app', 'en');
    expect(v2).toContain('bg-sr-blush font-sr');
    expect(v2).toContain('[--font-serif:var(--font-sr-text)]');
    expect(text(v2)).toBe(text(v1));
    expect(jsonLd(v2)).toEqual(jsonLd(v1));
  });

  it('Persian silk wrapper has no English font overrides', async () => {
    const fa = await render('app', 'fa');
    expect(fa).toContain('bg-sr-blush font-sr');
    expect(fa).not.toContain('--font-serif:var(--font-sr-text)');
  });
});

/** Text nodes of a render (decoded, folded), longer than one character. */
const textNodes = (h: string) =>
  h
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .split(/<[^>]+>/)
    .map((s) => text(s))
    .filter((s) => s.length > 1);
/** Headings as "h2:Text", in document order. */
const headings = (h: string) => [...h.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => `${m[1]}:${text(m[2])}`);
const hrefs = (h: string) => new Set([...h.matchAll(/href="([^"]+)"/g)].map((m) => m[1]));
const isSubsequence = (a: string[], b: string[]) => {
  let j = 0;
  for (const x of b) if (x === a[j]) j++;
  return j === a.length;
};

/**
 * The English v2 template of a bespoke English page keeps the live page's
 * words, headings (level and order), links and JSON-LD; adds no Persian.
 */
async function expectParity(route: keyof typeof PAGES, template: SrTemplate, marker: string, dropped: string[] = []) {
  const v1 = await render(route, 'en');
  expect(v1).not.toContain(marker);
  enOn = new Set([template]);
  const v2 = await render(route, 'en');
  expect(v2).toContain(marker);
  expect(v2).not.toMatch(ARABIC_SCRIPT);
  const t2 = text(v2);
  const missing = textNodes(v1).filter((s) => !t2.includes(s) && !dropped.includes(s));
  expect(missing).toEqual([]);
  // A dropped string is dropped as a heading too (the mentorship roster's core names, 17 Dec 2026).
  const h1v = headings(v1).filter((h) => !dropped.includes(h.replace(/^h\d:/, '')));
  expect(isSubsequence(h1v, headings(v2)), `${h1v.join(' | ')}\n≠\n${headings(v2).join(' | ')}`).toBe(true);
  expect(headings(v2).filter((h) => h.startsWith('h1'))).toEqual(headings(v1).filter((h) => h.startsWith('h1')));
  const links = hrefs(v2);
  for (const href of hrefs(v1)) expect(links.has(href), href).toBe(true);
  expect(jsonLd(v2)).toEqual(jsonLd(v1));
  // Persian keeps its own page.
  return v2;
}

describe('/en/team v2 (template 19 in English)', () => {
  it('keeps the live words, headings, links and JSON-LD; Persian unchanged', async () => {
    const v2 = await expectParity('team', 'team', 'id="team-title"');
    expect(v2).toContain('aria-label="Breadcrumb"');
    expect(v2).toContain('(opens in a new tab)');
    const { default: SrTeamPage } = await import('@/components/silk-road/about/SrTeamPage');
    expect((await render('team', 'fa')).endsWith(norm(renderToStaticMarkup(React.createElement(SrTeamPage))))).toBe(true);
  });
});

describe('/en/about v2 (template 19 in English)', () => {
  it('keeps the live words, headings, links and the founder photo with its alt', async () => {
    const v2 = await expectParity('about', 'about', 'id="about-title"');
    expect(v2).toContain('alt="Farjad Pour Mohammad- Startup Mentor"');
    expect(v2).toContain('farjad.png');
  });

  it('17 Dec 2026: no typo, no unsourced figures, the boundary card and the core team', async () => {
    enOn = new Set(['about']);
    const v2 = await render('about', 'en');
    const v1 = (enOn = new Set(), await render('about', 'en'));
    for (const out of [v1, v2]) expect(text(out)).not.toMatch(/VsiaRoads|40%|1%|multi-million|2021/);
    expect(v2).toContain('id="about-boundary"');
    expect(v2).toContain('href="#about-why"');
    expect(v2).toContain('id="about-why"');
    expect(v2).toContain('href="/team"');
    const { TEAM_MEMBERS } = await import('@/content/team');
    for (const m of TEAM_MEMBERS) expect(text(v2)).toContain(m.name);
  });
});

describe('/en/mentorship v2 (template 05 in English)', () => {
  it('keeps the live words, headings, links; core team from content/team.ts; network apart; no stock portraits', async () => {
    const { MENTORSHIP_TEAM_EN } = await import('@/content/mentorship-en');
    const { MENTORSHIP_EN } = await import('@/content/mentorship-copy-en');
    // The core members now show their content/team.ts name and role; the
    // live page's grouped subline names both lists.
    const dropped = [
      `${MENTORSHIP_EN.rosterSub} and the ${MENTORSHIP_EN.networkTitle.toLowerCase()}`,
      ...MENTORSHIP_TEAM_EN.filter((m) => m.core).flatMap((m) => [m.name, m.role, m.bio]),
    ];
    const v2 = await expectParity('mentorship', 'mentorship', 'id="mentorship-title"', dropped);
    expect(MENTORSHIP_TEAM_EN).toHaveLength(12);
    expect(v2).not.toContain('images.unsplash.com');
    expect(v2).toContain('id="mentorship-network"');
    for (const m of MENTORSHIP_TEAM_EN.filter((x) => !x.core)) expect(text(v2)).toContain(m.bio);
  });

  it('the team count follows content/team.ts; no hard-coded twelve', async () => {
    const { TEAM_MEMBERS, coreTeamSizeEn } = await import('@/content/team');
    enOn = new Set(['mentorship']);
    const v2 = text(await render('mentorship', 'en'));
    expect(v2).toContain(`A core team of ${coreTeamSizeEn()} , plus a wider network of specialists who join case by case.`);
    expect(v2).not.toMatch(/12 specialists/);
    expect(coreTeamSizeEn(TEAM_MEMBERS.slice(0, 7))).toBe('seven');
    for (const m of TEAM_MEMBERS) expect(v2).toContain(m.name);
  });

  it('the live page still reads the same roster (moved, not changed)', async () => {
    const v1 = await render('mentorship', 'en');
    const { MENTORSHIP_TEAM_EN } = await import('@/content/mentorship-en');
    for (const m of MENTORSHIP_TEAM_EN) expect(v1).toContain(`alt="${m.name}"`);
  });
});

describe('/en/services v2', () => {
  it('keeps the live words, headings, links and JSON-LD', async () => {
    await expectParity('services', 'services', 'id="services-title"');
  });

  it('/fa/services is untouched by the English switch', async () => {
    enOn = new Set(['services']);
    const { default: SrServicesPage } = await import('@/components/silk-road/SrServicesPage');
    expect((await render('services', 'fa')).endsWith(norm(renderToStaticMarkup(React.createElement(SrServicesPage))))).toBe(true);
  });
});

describe('/en/contact v2 (template 22 in English)', () => {
  it('keeps the live words, headings, links and form fields; Persian unchanged', async () => {
    const v1 = await render('contact', 'en');
    const v2 = await expectParity('contact', 'contact', 'id="contact-title"');
    // Same field names, placeholders and option values as the live form.
    // v2 adds two hidden fields the action reads: `locale` and the `website` honeypot.
    const fields = (h: string) => [...h.matchAll(/<(?:input|textarea|select)[^>]*name="([^"]+)"/g)].map((m) => m[1]).sort();
    expect(fields(v2)).toEqual([...fields(v1), 'locale', 'website'].sort());
    const placeholders = (h: string) => [...h.matchAll(/placeholder="([^"]+)"/g)].map((m) => m[1]).sort();
    expect(placeholders(v2)).toEqual(placeholders(v1));
    const options = (h: string) => [...h.matchAll(/<option[^>]*value="([^"]*)"/g)].map((m) => m[1]).sort();
    expect(options(v2)).toEqual(options(v1));
    expect(v2).toContain('method="post"');
    expect(v2).not.toContain('ASH-2025');
    const { default: SrContactPage } = await import('@/components/silk-road/contact/SrContactPage');
    expect((await render('contact', 'fa')).endsWith(norm(renderToStaticMarkup(React.createElement(SrContactPage, { moments: [], team: [] }))))).toBe(true);
  });
});
