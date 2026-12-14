// /fa/which-path with the v2 switch off must stay the live page, byte for
// byte: the server HTML and the metadata. The golden file was rendered from
// the branch point (ecf1134) before the route finder was rebuilt on the
// app's engine; regenerate it only on purpose (WRITE_GOLDEN=1).
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/app/[locale]/(public)/which-path/actions', () => ({ sendWhichPathLead: vi.fn() }));
vi.mock('@/lib/analytics', () => ({ trackLead: vi.fn() }));

const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');
const GOLDEN = join(process.cwd(), 'lib/silk-road/__tests__/__golden__/which-path-v2-off.html');
const GOLDEN_META = join(process.cwd(), 'lib/silk-road/__tests__/__golden__/which-path-v2-off.meta.json');

describe('/fa/which-path with v2 off is the live page', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });

  it('renders the same HTML and metadata as before the rebuild', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const mod = await import('@/app/[locale]/(public)/which-path/page');
    const params = Promise.resolve({ locale: 'fa' });
    const html = norm(renderToStaticMarkup(await mod.default({ params })));
    const meta = JSON.stringify(await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) }), null, 2);
    if (process.env.WRITE_GOLDEN === '1') {
      writeFileSync(GOLDEN, html);
      writeFileSync(GOLDEN_META, meta);
    }
    expect(html).toBe(readFileSync(GOLDEN, 'utf8'));
    expect(meta).toBe(readFileSync(GOLDEN_META, 'utf8'));
  });
});
