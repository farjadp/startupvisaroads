// The tools section is website v2 only (spec tools.md). With the switch off:
// the English hub and Express Entry pages, and the Persian fa branches they
// carry, render byte for byte as before the tools work (goldens rendered from
// e042645, before any page changed; regenerate only on purpose with
// WRITE_GOLDEN=1); the new Persian pages answer 404. Middleware still sends
// /fa/tools/* to /en/tools/* (lib/fa/__tests__/redirects.test.ts).
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';

const messages = (locale: string) => JSON.parse(readFileSync(join(process.cwd(), `messages/${locale}.json`), 'utf8'));

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({
  setRequestLocale: vi.fn(),
  getMessages: async ({ locale }: { locale: string }) => messages(locale),
  getTranslations: async ({ locale, namespace }: { locale: string; namespace: string }) => (k: string) => messages(locale)[namespace]?.[k] ?? k,
}));
vi.mock('@/components/express-entry/DiagnosticTool', () => ({ default: ({ locale }: { locale: string }) => React.createElement('div', { 'data-diagnostic': locale }) }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const GOLDEN = (name: string) => join(process.cwd(), `lib/silk-road/__tests__/__golden__/${name}`);

async function snap(page: string, locale: string) {
  const mod = await import(`@/app/[locale]/(public)/tools/${page}page`);
  const params = Promise.resolve({ locale });
  const html = renderToStaticMarkup(await mod.default({ params }));
  const meta = JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ locale }) }), null, 2);
  return `${html}\n---\n${meta}`;
}

describe('tools with v2 off', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });

  for (const [page, name] of [
    ['', 'hub'],
    ['express-entry/', 'express-entry'],
  ] as const) {
    for (const locale of ['en', 'fa']) {
      it(`/${locale}/tools/${page} is unchanged`, async () => {
        process.env.NEXT_PUBLIC_SITE_V2 = '';
        const out = await snap(page, locale);
        const file = GOLDEN(`tools-${name}-${locale}-v2-off.txt`);
        if (process.env.WRITE_GOLDEN === '1') writeFileSync(file, out);
        expect(out).toBe(readFileSync(file, 'utf8'));
      });
    }
  }

  it('the new Persian pages answer 404 and carry no metadata', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const funds = await import('@/app/[locale]/(public)/tools/settlement-funds/page');
    await expect(funds.default({ params: Promise.resolve({ locale: 'fa' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(await funds.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) })).toEqual({});
    const check = await import('@/app/[locale]/(public)/tools/check/[slug]/page');
    await expect(check.default({ params: Promise.resolve({ locale: 'fa', slug: 'denmark-startup' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    expect(await check.generateMetadata({ params: Promise.resolve({ locale: 'fa', slug: 'denmark-startup' }) })).toEqual({});
  });

  it('with v2 on, an unknown checker slug is a 404 and English has no checker', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const check = await import('@/app/[locale]/(public)/tools/check/[slug]/page');
    await expect(check.default({ params: Promise.resolve({ locale: 'fa', slug: 'nope' }) })).rejects.toThrow('NEXT_NOT_FOUND');
    await expect(check.default({ params: Promise.resolve({ locale: 'en', slug: 'denmark-startup' }) })).rejects.toThrow('NEXT_NOT_FOUND');
  });
});
