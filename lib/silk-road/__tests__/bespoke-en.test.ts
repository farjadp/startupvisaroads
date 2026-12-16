// The hand-built English route pages in website v2 (template 'country'):
// /en/country/* and /en/startup-visa-canada/*. They keep their own body and
// take the Silk palette from SrBespokeFrame + app/sr-bespoke.css.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import React from 'react';
import { siteV2TemplateFor, EN_V2_TEMPLATES } from '@/lib/silk-road/site-v2';
import SrBespokeFrame from '@/components/silk-road/bespoke/SrBespokeFrame';
import { currentCss, OUT } from '../../../scripts/sr-bespoke-css.mjs';

const PUBLIC = 'app/[locale]/(public)';
const WRAPPED = [
  'country/page.tsx',
  'country/denmark/page.tsx',
  'country/finland/page.tsx',
  'country/australia/page.tsx',
  'country/canada/page.tsx',
  'country/israel/page.tsx',
  'country/italy/page.tsx',
  'country/turkey/page.tsx',
  'country/uae/page.tsx',
  'startup-visa-canada/page.tsx',
  'startup-visa-canada/cost/page.tsx',
  'startup-visa-canada/requirements/page.tsx',
  'startup-visa-canada/designated-organizations/page.tsx',
];

describe('the country template switch', () => {
  it('is off without the English shell, on with it when listed', () => {
    expect(siteV2TemplateFor('en', 'country', {})).toBe(false);
    const env = { NEXT_PUBLIC_SITE_V2_LOCALES: 'en' };
    expect(siteV2TemplateFor('en', 'country', env, new Set())).toBe(false);
    expect(siteV2TemplateFor('en', 'country', env, new Set(['country']))).toBe(true);
    expect(siteV2TemplateFor('en', 'country', env, EN_V2_TEMPLATES)).toBe(EN_V2_TEMPLATES.has('country'));
  });

  it.each(WRAPPED)('%s frames its body only in English v2', (file) => {
    const src = readFileSync(join(PUBLIC, file), 'utf8');
    expect(src).toContain("siteV2TemplateFor('en', 'country')");
    expect(src).toContain('<SrBespokeFrame>');
    // Persian never reaches the frame: either the gate names English, or the
    // route 404s every locale but English before it.
    expect(/locale === 'en' && siteV2TemplateFor|if \(locale !== 'en'\) notFound\(\)/.test(src)).toBe(true);
  });
});

describe('SrBespokeFrame', () => {
  it('marks its children for the Silk palette and changes no words', () => {
    const html = renderToStaticMarkup(React.createElement(SrBespokeFrame, null, React.createElement('h1', null, 'Denmark Startup.')));
    expect(html).toContain('data-sr-bespoke=""');
    expect(html).toContain('<h1>Denmark Startup.</h1>');
  });
});

describe('app/sr-bespoke.css', () => {
  it('is up to date with scripts/sr-bespoke-css.mjs (run it after a colour change)', () => {
    expect(readFileSync(OUT, 'utf8')).toBe(currentCss().css);
  });

  it('only ever applies inside the frame', () => {
    const rules = readFileSync(OUT, 'utf8').split('\n').filter((l) => l.includes('{'));
    expect(rules.length).toBeGreaterThan(100);
    for (const r of rules) expect(r).toMatch(/\[data-sr-bespoke\] /);
  });
});
