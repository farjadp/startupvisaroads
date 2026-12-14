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
});
