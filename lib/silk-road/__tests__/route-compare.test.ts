// The route comparison on /en/destinations and /fa/destinations (17 Dec 2026).
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ROUTES_V2 } from '@/lib/routes-v2';
import { buildRouteRows, fits, NO_FIT, sortRows, usdOf, withBadges, type RouteRow } from '@/lib/silk-road/route-compare';
import { toUsdExact } from '@/lib/fx';
import { buildAlternates } from '@/lib/seo';
import { faTwinOf } from '@/lib/fa/paths';
import { routeCompareCopy } from '@/content/silk-road/route-compare';
import { EN_INDEXABLE_PATHS } from '@/lib/pageMeta';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));

const en = buildRouteRows('en');
const fa = buildRouteRows('fa');

describe('route rows', () => {
  it('has one row per route in lib/routes-v2, in its order, in both locales', () => {
    expect(en.map((r) => r.key)).toEqual(ROUTES_V2.map((r) => r.key));
    expect(fa.map((r) => r.key)).toEqual(ROUTES_V2.map((r) => r.key));
  });

  it('reads every line from the route data, never typed', () => {
    for (const [i, r] of ROUTES_V2.entries()) {
      expect(en[i].name).toBe(r.name.en);
      expect(fa[i].name).toBe(r.name.fa ?? r.name.en);
      expect(en[i].pr).toBe(r.pr.en);
      expect(en[i].status).toBe(r.status);
      expect(en[i].criteria).toBe(r.criteria.length);
      expect(en[i].sources).toBe(r.sources.length);
      expect(en[i].money.map((m) => m.amount)).toEqual(r.money.map((m) => m.amount));
    }
  });

  it('converts only the first money line; a monthly line × 12; no line → null', () => {
    const es = ROUTES_V2.find((r) => r.key === 'es-entrepreneur')!;
    expect(usdOf(es)).toEqual({ usd: Math.round(toUsdExact(600, 'EUR') * 12), basis: 'month12' });
    const niw = ROUTES_V2.find((r) => r.key === 'us-eb2-niw')!;
    expect(usdOf(niw)).toBeNull();
  });

  it('keeps business partner capital out of the family column', () => {
    expect(en.find((r) => r.key === 'tr-company-formation')!.familyLines).toEqual([]);
    expect(en.find((r) => r.key === 'se-self-employed')!.familyLines.length).toBe(2);
  });

  it('awards the lowest-figure badge to one open route per type, never to a closed one', () => {
    for (const r of en.filter((x) => x.badges.includes('lowestMoney'))) {
      const peers = en.filter((x) => x.family === r.family && x.status !== 'closed' && x.usd !== null);
      expect(r.status).not.toBe('closed');
      expect(peers.every((p) => p.usd! >= r.usd!)).toBe(true);
    }
    expect(withBadges(en).map((r) => r.badges)).toEqual(en.map((r) => r.badges));
  });

  it('links only to guides that exist in that locale', () => {
    expect(en.find((r) => r.key === 'ca-start-up-visa')!.href).toBe('/startup-visa-canada');
    expect(fa.find((r) => r.key === 'ca-start-up-visa')!.href).toBe('/canada-startup-visa');
    expect(en.find((r) => r.key === 'no-study')!.href).toBeNull();
    expect(fa.find((r) => r.key === 'ae-student')!.href).toBeNull();
  });
});

describe('quick filter and sort', () => {
  const row = (k: string) => en.find((r) => r.key === k)!;
  it('a closed route never fits; a route closed to the passport never fits', () => {
    expect(fits(row('au-biip'), NO_FIT)).toBe(false);
    expect(fits(row('ca-start-up-visa'), NO_FIT)).toBe(false);
    expect(fits(row('us-o1a'), { ...NO_FIT, passport: 'IR' })).toBe(false);
    expect(fits(row('us-o1a'), NO_FIT)).toBe(true);
  });
  it('goal and budget narrow; a route without a money line passes the budget', () => {
    expect(fits(row('ca-pnp-alberta'), { ...NO_FIT, goal: 'business', budget: 100_000 })).toBe(false);
    expect(fits(row('us-eb2-niw'), { ...NO_FIT, goal: 'talent', budget: 25_000 })).toBe(true);
    expect(fits(row('es-study'), { ...NO_FIT, goal: 'startup' })).toBe(false);
  });
  it('sorts by money with routes without a figure last, both ways', () => {
    const c = new Intl.Collator('en');
    const name = (x: string) => x;
    const asc = sortRows(en, 'money', 'asc', name, c);
    const desc = sortRows(en, 'money', 'desc', name, c);
    const firstNull = (rows: RouteRow[]) => rows.findIndex((r) => r.usd === null);
    expect(asc.slice(firstNull(asc)).every((r) => r.usd === null)).toBe(true);
    expect(desc.slice(firstNull(desc)).every((r) => r.usd === null)).toBe(true);
    expect(asc[0].usd!).toBeLessThanOrEqual(asc[1].usd!);
    expect(desc[0].usd!).toBeGreaterThanOrEqual(desc[1].usd!);
  });
});

describe('server HTML', () => {
  for (const locale of ['en', 'fa'] as const) {
    it(`${locale}: the whole table is in the first render, with every route and guide link`, async () => {
      const { default: Explorer } = await import('@/components/silk-road/destinations/SrRouteExplorer');
      const rows = locale === 'en' ? en : fa;
      const html = renderToStaticMarkup(React.createElement(Explorer, { rows, locale }));
      expect(html.match(/<table/g)?.length).toBe(1);
      expect(html.match(/<th scope="row"/g)?.length).toBe(rows.length);
      expect(html).not.toMatch(/<tr[^>]*class="[^"]*\bhidden\b/);
      for (const r of rows) if (r.href) expect(html).toContain(`href="${r.href}"`);
      expect(html).toContain(routeCompareCopy(locale).heading);
      if (locale === 'fa') expect(html).toMatch(/[۰-۹]/);
    });
  }

  it('the Dataset and ItemList JSON-LD name every route', async () => {
    const { routesDatasetJsonLd, routesItemListJsonLd } = await import('@/components/silk-road/destinations/SrRoutesCompare');
    const ds = routesDatasetJsonLd('en', en);
    expect(ds['@type']).toBe('Dataset');
    expect(ds.isBasedOn.length).toBeGreaterThan(50);
    const list = routesItemListJsonLd('en', en);
    expect(list.itemListElement.length).toBe(ROUTES_V2.length);
  });
});

describe('/en/destinations in the site', () => {
  it('is indexable and pairs with /fa/destinations while the Persian switch is on', () => {
    expect(EN_INDEXABLE_PATHS).toContain('/destinations');
    expect(faTwinOf('/destinations', true)).toBe('/destinations');
    expect(faTwinOf('/destinations', false)).toBeNull();
  });
  it('hreflang on the Persian page now names the English twin', () => {
    const alt = buildAlternates('/destinations', 'fa') as { languages: Record<string, string> };
    expect(alt.languages.en).toBe('https://visaroads.com/en/destinations');
    expect(alt.languages['x-default']).toBe('https://visaroads.com/en/destinations');
  });
});
