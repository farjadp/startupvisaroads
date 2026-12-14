// /fa/which-path with website v2 on: the route finder (template 07, rebuilt on
// the app's matching engine). Checks the server HTML a crawler and a no-JS
// reader get, and the SEO layer that must not move.
import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('@/routing', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/app/[locale]/(public)/which-path/actions', () => ({ sendWhichPathLead: vi.fn() }));
vi.mock('@/lib/analytics', () => ({ trackLead: vi.fn(), trackNav: vi.fn() }));

describe('/fa/which-path with v2 on', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });

  const render = async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const mod = await import('@/app/[locale]/(public)/which-path/page');
    const params = Promise.resolve({ locale: 'fa' });
    return { html: renderToStaticMarkup(await mod.default({ params })), meta: await mod.generateMetadata({ params: Promise.resolve({ locale: 'fa' }) }) };
  };

  it('server HTML: one h1 with the computed count, every stage-1 option, the atlas and widgets, no seven-question copy', async () => {
    const { html } = await render();
    const { finderCountryCount } = await import('@/lib/fa/route-finder-data');
    const { finder, intro } = await import('@/content/fa/which-path');
    const { toPersianDigits } = await import('@/lib/fa/format');
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain(intro.headline(toPersianDigits(finderCountryCount())));
    // The stats line under the h1 counts from the same set.
    const { finderPageStats } = await import('@/lib/fa/route-finder-data');
    const st = finderPageStats();
    expect(st.countries).toBe(finderCountryCount());
    expect(html).toContain(finder.stats(st.routes, st.countries, st.open));
    for (const o of Object.values(finder.persona.options)) expect(html).toContain(o.label);
    expect(html).toContain('id="atlas-heading"');
    expect(html).toContain('id="compare-heading"');
    expect(html).toContain('id="calc-heading"');
    expect(html).toContain('href="#compare-heading"');
    expect(html).not.toMatch(/هفت سؤال|۷ سؤال/);
    // Nothing announced on load: the one live region is empty.
    expect(html).toMatch(/<p role="status" class="sr-only"><\/p>/);
  });

  it('keeps the live title, the path, the JSON-LD types; the description drops «هفت سؤال»', async () => {
    const { html, meta } = await render();
    const { meta: live } = await import('@/content/fa/which-path');
    expect(JSON.stringify(meta.title)).toContain(live.title);
    expect(String(meta.description)).not.toMatch(/هفت سؤال/);
    expect(String(meta.description)).toContain('کشور');
    expect(html).toContain('"@type":"WebApplication"');
    expect(html).toContain('"@type":"ItemList"');
    expect(html).toContain('"@type":"ProfessionalService"');
  });

  it('the disclaimer is kept on the result view, once', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('components/silk-road/assessment/SrRouteFinder.tsx', 'utf8');
    expect(src.match(/ui\.disclaimer/g)).toHaveLength(1);
  });
});
