// /fa/destinations SEO audit (14 Dec 2026): the comparison must be in the
// server HTML as a real table, the cards must not repeat the home atlas, the
// ItemList and guide links must name the route, the description must fit.
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { buildDestinations, FACT_ROWS } from '@/lib/silk-road/compare';
import { buildAtlas } from '@/lib/silk-road/atlas';
import { destinationsLabels as L } from '@/content/fa/silk-road-labels';
import { toPersianDigits as fa } from '@/lib/fa/format';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));

const entries = buildDestinations();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

describe('/fa/destinations server-rendered table', () => {
  it('renders one <table> row per destination with every fact value', async () => {
    const { default: Table } = await import('@/components/silk-road/destinations/SrDestinationsTable');
    const html = renderToStaticMarkup(React.createElement(Table, { entries }));
    expect(html.match(/<table/g)?.length).toBe(1);
    expect(html.match(/<th scope="row"/g)?.length).toBe(entries.length);
    expect(html.match(/<th scope="col"/g)?.length).toBe(1 + 2 + FACT_ROWS.length);
    for (const r of FACT_ROWS) expect(html).toContain(L.rows[r]);
    for (const e of entries) {
      expect(html).toContain(`href="${e.href}"`);
      for (const r of FACT_ROWS) for (const v of e.rows[r]) expect(html, `${e.key}/${r}`).toContain(esc(v.value).split(' ')[0]);
    }
    // Fifteen guide links, not one per empty cell.
    expect(html.match(/<a /g)?.length).toBe(entries.length);
    expect(html).toContain(L.inGuide);
  });

  it('cards and ItemList use the guide’s own lines, not the home atlas copy', () => {
    const atlas = Object.fromEntries(buildAtlas().map((a) => [a.key, a]));
    for (const e of entries) {
      expect(e.summary.length, e.key).toBeGreaterThan(80);
      expect(e.summary, e.key).not.toBe(atlas[e.key].body);
      expect(e.routeName.length, e.key).toBeGreaterThan(e.name.length);
    }
    expect(entries.find((e) => e.key === 'canada')!.routeName).toBe('برنامه‌های استانی کانادا (PNP) برای کارآفرینان');
  });

  it('keeps the meta description within 155 characters', () => {
    expect(L.description(fa(String(entries.length))).length).toBeLessThanOrEqual(155);
  });
});

describe('/fa/destinations search reaches names already in the guides', async () => {
  const { matches } = await import('@/lib/silk-road/destinations');
  it('finds a city, a visa code and an evaluator', () => {
    const hit = (q: string) => entries.filter((e) => matches(e, q)).map((e) => e.key);
    expect(hit('آمستردام')).toContain('netherlands');
    expect(hit('O-1A')).toContain('usa');
    expect(hit('Business Finland')).toContain('finland');
  });
});
