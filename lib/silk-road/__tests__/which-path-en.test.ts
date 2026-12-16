// ============================================================================
// /en/which-path in website v2 (template 'whichPath', SrWhichPathEn): the
// switch, the live English page kept byte-for-byte when it is off (golden
// rendered from ae39eef; regenerate only on purpose with WRITE_GOLDEN=1),
// search parity in v2 (every visible text, link, image alt, the JSON-LD and
// the metadata), and English only.
// ============================================================================
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { localeless } from '@/lib/silk-road/links';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => '/which-path',
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var', className: 'font-sr-num-cls' }) }));
vi.mock('@/app/[locale]/(public)/which-path/actions', () => ({ sendWhichPathLead: vi.fn() }));
vi.mock('@/lib/analytics', () => ({ trackLead: vi.fn() }));

let enWhichPath = false;
vi.mock('@/lib/silk-road/site-v2', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/silk-road/site-v2')>();
  return {
    ...actual,
    siteV2TemplateFor: (locale: string, template: Parameters<typeof actual.siteV2TemplateFor>[1], env: Record<string, string | undefined> = process.env) =>
      actual.siteV2TemplateFor(locale, template, env, new Set(enWhichPath ? ['whichPath' as const] : [])),
  };
});

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');
const GOLDEN = join(process.cwd(), 'lib/silk-road/__tests__/__golden__/which-path-en-v1.html');
const GOLDEN_META = join(process.cwd(), 'lib/silk-road/__tests__/__golden__/which-path-en-v1.meta.json');

const decode = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
const noScripts = (h: string) => h.replace(/<script[\s\S]*?<\/script>/g, '');
const texts = (h: string) =>
  noScripts(h)
    .split(/<[^>]+>/)
    .map((t) => decode(t).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
const attrs = (h: string, name: string) => [...noScripts(h).matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => decode(m[1]));
const jsonLd = (h: string) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const headings = (h: string) => [...h.matchAll(/<(h[1-6])[\s>][\s\S]*?<\/\1>/g)].map((m) => `${m[1]}:${texts(m[0]).join(' ')}`);

async function page(on: boolean) {
  process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
  enWhichPath = on;
  const mod = await import('@/app/[locale]/(public)/which-path/page');
  const html = norm(renderToStaticMarkup(await mod.default({ params: Promise.resolve({ locale: 'en' }) })));
  const meta = JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ locale: 'en' }) }), null, 2);
  return { html, meta };
}

describe('/en/which-path in website v2', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2_LOCALES;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = prev;
    enWhichPath = false;
  });

  it('is the live English page, byte for byte, when the template is off', async () => {
    const { html, meta } = await page(false);
    if (process.env.WRITE_GOLDEN === '1') {
      writeFileSync(GOLDEN, html);
      writeFileSync(GOLDEN_META, meta);
    }
    expect(html).toBe(readFileSync(GOLDEN, 'utf8'));
    expect(meta).toBe(readFileSync(GOLDEN_META, 'utf8'));
  });

  it('renders v2 only when the shell is on and the template is listed', async () => {
    expect((await page(true)).html).toContain('font-sr');
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = '';
    enWhichPath = true;
    const mod = await import('@/app/[locale]/(public)/which-path/page');
    const html = renderToStaticMarkup(await mod.default({ params: Promise.resolve({ locale: 'en' }) }));
    expect(html).not.toContain('font-sr');
  });

  it('keeps every visible text, heading, link, alt, the JSON-LD and the metadata', async () => {
    const a = (await page(false)).html;
    const { html: b, meta } = await page(true);
    const all = texts(b).join(' ');
    // The breadcrumb separator is aria-hidden decoration (› live, / in the v2 masthead).
    for (const t of texts(a).filter((x) => x !== '›')) expect(all, `missing text: ${t}`).toContain(t);
    expect(headings(b)).toEqual(headings(a));
    const hrefs = new Set(attrs(b, 'href').map(localeless));
    for (const h of attrs(a, 'href').map(localeless)) expect(hrefs.has(h), `missing link: ${h}`).toBe(true);
    const alts = new Set(attrs(b, 'alt'));
    for (const alt of attrs(a, 'alt')) expect(alts.has(alt), `missing alt: ${alt}`).toBe(true);
    expect(jsonLd(b)).toEqual(jsonLd(a));
    expect(meta).toBe(readFileSync(GOLDEN_META, 'utf8'));
  });

  it('is English only', async () => {
    expect(noScripts((await page(true)).html)).not.toMatch(ARABIC_SCRIPT);
  });
});
