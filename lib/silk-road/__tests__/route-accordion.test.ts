// The /fa/pnp route accordion must carry every province photo with its live
// alt in the server HTML (SEO parity with production, which renders all six).
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { provinces } from '@/content/fa/pnp';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next/image', () => ({
  default: ({ src, alt, width, height, loading, className }: Record<string, unknown>) =>
    React.createElement('img', { src, alt, width, height, loading, className }),
}));

describe('SrRouteAccordion server HTML', () => {
  it('renders every province image with its descriptive alt, closed rows included', async () => {
    const { default: SrRouteAccordion } = await import('@/components/silk-road/guide/SrRouteAccordion');
    const routes = provinces.map((p) => ({
      key: p.href.split('/').pop() ?? p.name,
      title: p.name,
      href: p.href,
      image: { src: `/fa/img/${p.image}.webp`, alt: p.imageAlt },
      cta: p.name,
    }));
    const html = renderToStaticMarkup(React.createElement(SrRouteAccordion, { routes, idBase: 'provinces' }));
    expect(provinces).toHaveLength(6);
    for (const p of provinces) {
      expect(p.imageAlt.length).toBeGreaterThan(0);
      expect(html).toContain(`alt="${p.imageAlt}"`);
      expect(html).toContain(`src="/fa/img/${p.image}.webp"`);
    }
    // Lazy and sized, so the closed rows cost nothing up front.
    expect(html.match(/loading="lazy"/g)?.length).toBe(6);
    // Exactly one row is open, and its number is navy (no gold-dark small text, AA).
    expect(html.match(/aria-expanded="true"/g)?.length).toBe(1);
    expect(html).not.toContain('text-sr-gold-dark');
  });
});
