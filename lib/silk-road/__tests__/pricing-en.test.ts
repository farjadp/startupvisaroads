// ============================================================================
// The English v2 pricing page (/en/pricing, SrPricingPage locale="en",
// template 'pricing'): the switch, search parity with the live English page
// (every visible text, link, image alt and the JSON-LD), English only, no
// Persian text, the English instalment board (content/en/pricing-board), and the Persian v2
// pricing page byte-identical to the branch point (golden rendered from
// ae39eef, regenerated 1 Jan 2027 for the Persian four-instalment guides;
// regenerate only on purpose with WRITE_GOLDEN=1).
// ============================================================================
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { localeless } from '@/lib/silk-road/links';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
  usePathname: () => '/pricing',
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var', className: 'font-sr-num-cls' }) }));
vi.mock('@/lib/pricing/store', async () => {
  const { DEFAULT_PRICING } = await import('@/lib/pricing/defaults');
  return { loadPricing: vi.fn(async () => ({ doc: DEFAULT_PRICING })) };
});

let enPricing = false;
vi.mock('@/lib/silk-road/site-v2', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/silk-road/site-v2')>();
  return {
    ...actual,
    siteV2TemplateFor: (locale: string, template: Parameters<typeof actual.siteV2TemplateFor>[1], env: Record<string, string | undefined> = process.env) =>
      actual.siteV2TemplateFor(locale, template, env, new Set(enPricing ? ['pricing' as const] : [])),
  };
});

const ARABIC_SCRIPT = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');
const GOLDEN_FA = join(process.cwd(), 'lib/silk-road/__tests__/__golden__/pricing-fa-v2.html');

const decode = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
const noScripts = (h: string) => h.replace(/<script[\s\S]*?<\/script>/g, '');
/** Visible text runs, whitespace-collapsed. */
const texts = (h: string) =>
  noScripts(h)
    .split(/<[^>]+>/)
    .map((t) => decode(t).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
const flat = (h: string) => texts(h).join(' ');
const attrs = (h: string, name: string) => [...noScripts(h).matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map((m) => decode(m[1]));
const jsonLd = (h: string) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);

async function render(locale: 'en' | 'fa'): Promise<string> {
  const mod = await import('@/app/[locale]/(public)/pricing/page');
  return norm(renderToStaticMarkup(await mod.default({ params: Promise.resolve({ locale }) })));
}

describe('/en/pricing in website v2', () => {
  const prev = { v2: process.env.NEXT_PUBLIC_SITE_V2, locales: process.env.NEXT_PUBLIC_SITE_V2_LOCALES };
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev.v2;
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = prev.locales;
    enPricing = false;
  });

  const v1 = async () => {
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    enPricing = false;
    return render('en');
  };
  const v2 = async () => {
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
    enPricing = true;
    return render('en');
  };

  it('renders v2 only when the shell is on and the template is listed', async () => {
    expect(await v1()).not.toContain('font-sr');
    process.env.NEXT_PUBLIC_SITE_V2_LOCALES = '';
    enPricing = true;
    expect(await render('en')).not.toContain('font-sr');
    expect(await v2()).toContain('font-sr');
  });

  it('keeps every visible text, link, image alt and the JSON-LD of the live English page', async () => {
    const [a, b] = [await v1(), await v2()];
    const all = flat(b);
    // The price list (SrPriceLedger, 25 Dec 2026) replaces the card's milestones toggle with a
    // "Payment milestones" heading in each row's details; that button label is the only text dropped.
    const DROPPED = new Set(['Show payment milestones']);
    for (const t of texts(a)) if (!DROPPED.has(t)) expect(all, `missing text: ${t}`).toContain(t);
    expect(all).toContain('Payment milestones');
    // next-intl's Link adds /en in the app (mocked here), so compare without the locale prefix.
    const hrefs = new Set(attrs(b, 'href').map(localeless));
    for (const h of attrs(a, 'href').map(localeless)) expect(hrefs.has(h), `missing link: ${h}`).toBe(true);
    const alts = new Set(attrs(b, 'alt'));
    for (const alt of attrs(a, 'alt')) expect(alts.has(alt), `missing alt: ${alt}`).toBe(true);
    expect(jsonLd(b)).toEqual(jsonLd(a));
    expect(b.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it('is English only and shows the English instalment board', async () => {
    const b = await v2();
    expect(noScripts(b)).not.toMatch(ARABIC_SCRIPT);
    expect(b).toContain('role="radiogroup"');
    expect(b).toContain('Four phases, three instalments, a twelve-month contract');
    expect(b).toContain('Approval from the Start-up Denmark panel.');
    expect(b).toContain('What we undertake is a facilitator&#x27;s approval, and only that.');
    expect(b).toContain('href="/europe/spain"');
    expect(b).toContain('Helsinki harbour at sunrise');
    expect(b).toContain('-scale-x-100');
  });

  it('leaves the Persian v2 page byte-identical', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const html = await render('fa');
    if (process.env.WRITE_GOLDEN === '1') writeFileSync(GOLDEN_FA, html);
    expect(html).toBe(readFileSync(GOLDEN_FA, 'utf8'));
  });
});
