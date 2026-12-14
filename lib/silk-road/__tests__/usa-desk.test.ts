import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/app/[locale]/(public)/usa/assessment/actions', () => ({ sendUsaAssessment: vi.fn() }));
vi.mock('@/lib/analytics', () => ({ trackLead: vi.fn() }));

/** Every form control as name=value (checkbox values included), in document order. */
function controls(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) {
    const attrs = m[2];
    const name = /\bname="([^"]*)"/.exec(attrs)?.[1];
    if (!name) continue;
    const value = /\bvalue="([^"]*)"/.exec(attrs)?.[1];
    const type = /\btype="([^"]*)"/.exec(attrs)?.[1];
    out.push(`${name}=${m[1] === 'input' && type === 'checkbox' ? (value ?? 'on') : m[1] === 'input' && type === 'hidden' ? value : ''}`);
  }
  return out;
}

describe('/fa/usa/assessment v2 desk sends what v1 sends', () => {
  it('has the same named controls with the same checkbox values as the live form', async () => {
    const { default: V1 } = await import('@/components/usa/UsaAssessment');
    const { default: V2 } = await import('@/components/silk-road/assessment/SrUsaDesk');
    const v1 = controls(renderToStaticMarkup(React.createElement(V1, { locale: 'fa' })));
    const v2 = controls(renderToStaticMarkup(React.createElement(V2)));
    expect(v1.length).toBeGreaterThan(15);
    expect([...v2].sort()).toEqual([...v1].sort());
  });

  it('is a desk: one form, the fieldsets in the working pane, the verdict in a sticky side pane, a noscript line (design QA 14 Dec 2026)', async () => {
    const { default: V2 } = await import('@/components/silk-road/assessment/SrUsaDesk');
    const html = renderToStaticMarkup(React.createElement(V2));
    expect(html.match(/<form\b/g)).toHaveLength(1);
    expect(html).toMatch(/<aside aria-label="[^"]+"/);
    expect(html).toContain('lg:sticky lg:top-[104px]');
    expect(html).toContain('<noscript>');
    // The verdict lines live in one polite region, inside the side pane.
    const aside = html.slice(html.indexOf('<aside'));
    expect(aside).toContain('aria-live="polite"');
    expect(html.indexOf('name="passports"')).toBeLessThan(html.indexOf('<aside'));
  });

  it('usaRoute renders the whole Silk page with v2 on and the live layout with it off', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('components/usa/usaRoute.tsx', 'utf8');
    expect(src).toContain("if (lang === 'fa' && opts.withAssessment && siteV2For('fa')) return <SrUsaAssessmentPage");
    expect(src).toContain('<FaPageLayout page={page} trail={trail} extra={extra} overview={overview} />');
    expect(src).toContain("lang === 'fa' && siteV2For('fa') ? <SrUsaDesk /> : <UsaAssessment locale={lang} />");
  });
});
