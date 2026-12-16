// ============================================================================
// The English v2 tools pages and PNP hub (templates 'tools' and 'pnpHub'):
// they render v2 only when the English shell is on and the template is listed;
// they keep every v1 word, heading, link and JSON-LD node; the metadata is the
// same in both designs; the Express Entry tool is the same component (so the
// same results); and the Persian pages do not change with the English switch.
// ============================================================================
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import * as cheerio from 'cheerio';

const messages = (locale: string) => JSON.parse(readFileSync(join(process.cwd(), `messages/${locale}.json`), 'utf8'));
vi.mock('@/navigation', async () => {
  const R = await import('react');
  return { Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => R.createElement('a', { href, ...rest }, children), usePathname: () => '/' };
});
vi.mock('@/routing', async () => {
  const R = await import('react');
  return { Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => R.createElement('a', { href, ...rest }, children), usePathname: () => '/' };
});
vi.mock('next-intl/server', async () => {
  const { readFileSync: read } = await import('node:fs');
  const msgs = (locale: string) => JSON.parse(read(`${process.cwd()}/messages/${locale}.json`, 'utf8'));
  return {
  setRequestLocale: vi.fn(),
  getMessages: async ({ locale }: { locale: string }) => msgs(locale),
  getTranslations: async ({ locale, namespace }: { locale: string; namespace: string }) => (k: string) => msgs(locale)[namespace]?.[k] ?? k,
  };
});
vi.mock('next-intl', () => ({ useTranslations: () => (k: string) => k }));
vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var', className: 'font-sr-num-cls' }) }));
vi.mock('@/components/express-entry/DiagnosticTool', async () => {
  const R = await import('react');
  return {
    default: ({ locale, messages: m }: { locale: string; messages: Record<string, string> }) => R.createElement('div', { 'data-diagnostic': locale, 'data-keys': Object.keys(m).length }),
  };
});
// The English template list is code (EN_V2_TEMPLATES); the tests flip it here.
let enOn = false;
vi.mock('@/lib/silk-road/site-v2', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/silk-road/site-v2')>();
  return {
    ...actual,
    siteV2TemplateFor: (locale: string, template: import('@/lib/silk-road/site-v2').SrTemplate, env: Record<string, string | undefined> = process.env) =>
      actual.siteV2TemplateFor(locale, template, env, new Set(enOn ? (['tools', 'pnpHub'] as const) : [])),
  };
});

type Mod = { default: (p: { params: Promise<{ locale: string }> }) => Promise<React.ReactElement>; generateMetadata: (p: { params: Promise<{ locale: string }> }) => Promise<unknown> };
const PAGES: Record<string, () => Promise<unknown>> = {
  'tools/': () => import('@/app/[locale]/(public)/tools/page'),
  'tools/express-entry/': () => import('@/app/[locale]/(public)/tools/express-entry/page'),
  'pnp/': () => import('@/app/[locale]/(public)/pnp/page'),
};
const load = async (route: string): Promise<Mod> => (await PAGES[route]()) as Mod;

async function render(route: string, locale: string, on: boolean) {
  enOn = on;
  const mod = await load(route);
  const html = renderToStaticMarkup(await mod.default({ params: Promise.resolve({ locale }) }));
  const meta = JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ locale }) }));
  return { html, meta };
}

/** What a crawler reads: words, headings (level + text, in order), link targets, JSON-LD. */
function seo(html: string) {
  const $ = cheerio.load(html);
  const ld = $('script[type="application/ld+json"]').map((_, s) => $(s).html()).get();
  $('script, style').remove();
  const words: string[] = [];
  $('*')
    .contents()
    .each((_, n) => {
      if (n.type === 'text') words.push(...$(n).text().split(/\s+/).filter(Boolean));
    });
  const heads = $('h1,h2,h3,h4,h5,h6')
    .map((_, h) => `${h.tagName} ${$(h).text().replace(/\s+/g, ' ').trim()}`)
    .get();
  const links = [...new Set($('a[href]').map((_, a) => $(a).attr('href')).get())].sort();
  return { words: words.sort(), heads, links, ld };
}

const missing = (v1: string[], v2: string[]) => {
  const left = [...v2];
  return v1.filter((w) => {
    const i = left.indexOf(w);
    if (i === -1) return true;
    left.splice(i, 1);
    return false;
  });
};

const ROUTES = [
  ['tools/', 'Immigration Tools'],
  ['tools/express-entry/', 'Express Entry Pathway Diagnostic'],
  ['pnp/', 'PROVINCIAL NOMINATION.'],
] as const;

describe('English v2 tools pages and PNP hub', () => {
  const prev = { ...process.env };
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev.NEXT_PUBLIC_SITE_V2;
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = prev.NEXT_PUBLIC_SITE_V2_LOCALES;
    enOn = false;
  });

  for (const [route, h1] of ROUTES) {
    it(`/en/${route} renders v2 only with the English shell on and the template listed`, async () => {
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
      const v1 = await render(route, 'en', false);
      const v2 = await render(route, 'en', true);
      expect(v2.html).not.toBe(v1.html);
      expect(v2.html).toContain('bg-sr-blush');
      expect(v1.html).not.toContain('bg-sr-blush');
      // Shell off: the template list alone does not switch the page.
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = '';
      expect((await render(route, 'en', true)).html).toBe(v1.html);
      // One h1, the live words.
      const $ = cheerio.load(v2.html);
      expect($('h1').length).toBe(1);
      expect($('h1').text().replace(/\s+/g, ' ').trim()).toBe(h1);
    });

    it(`/en/${route} keeps every v1 word, heading, link and JSON-LD node; same metadata`, async () => {
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
      const v1 = await render(route, 'en', false);
      const v2 = await render(route, 'en', true);
      const a = seo(v1.html);
      const b = seo(v2.html);
      expect(missing(a.words, b.words)).toEqual([]);
      expect(b.heads).toEqual(a.heads);
      expect(missing(a.links, b.links)).toEqual([]);
      expect(b.ld).toEqual(a.ld);
      expect(v2.meta).toBe(v1.meta);
    });

    it(`/fa/${route} does not change with the English switch`, async () => {
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
      for (const fa of ['1', '']) {
        process.env.NEXT_PUBLIC_SITE_V2 = fa;
        if (fa === '1' && route === 'tools/express-entry/') {
          // The Persian v2 calculator is an async server component (it reads IRCC's rounds); compare what the page returns.
          const mod = await load(route);
          enOn = false;
          const off = await mod.default({ params: Promise.resolve({ locale: 'fa' }) });
          enOn = true;
          const on = await mod.default({ params: Promise.resolve({ locale: 'fa' }) });
          expect(on.type).toBe(off.type);
          expect(on.props).toEqual(off.props);
          continue;
        }
        const off = await render(route, 'fa', false);
        const on = await render(route, 'fa', true);
        expect(on.html).toBe(off.html);
        expect(on.meta).toBe(off.meta);
      }
    });
  }

  it('the English Express Entry page runs the same diagnostic with the full English label set', async () => {
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    const { html } = await render('tools/express-entry/', 'en', true);
    const keys = Object.keys(messages('en').ExpressEntry).length;
    expect(html).toContain(`data-diagnostic="en" data-keys="${keys}"`);
  });

  it('the English v2 pages carry no Persian or Arabic script', async () => {
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    for (const [route] of ROUTES) {
      const { html } = await render(route, 'en', true);
      expect(html).not.toMatch(/[؀-ۿ]/);
    }
  });
});
