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

const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');

describe('aboutPageV2', () => {
  it('says seven questions in v2 and leaves the live page alone', async () => {
    const { page } = await import('@/content/fa/about');
    const { aboutPageV2 } = await import('@/lib/silk-road/about');
    const v2 = JSON.stringify(aboutPageV2(page));
    expect(v2).toContain('رایگان، روی نقشه‌ای که همه‌ی مسیرها را کنار هم نشان می‌دهد');
    expect(v2).not.toMatch(/هفت سؤال|شش سؤال/);
    expect(v2).not.toContain('شش سؤال');
    expect(JSON.stringify(page)).toContain('رایگان، شش سؤال');
    expect(aboutPageV2(page).faqs).toBe(page.faqs);
  });
});

describe('SrTeamPage (spec 19 §3.2)', () => {
  const html = async () => {
    const { default: SrTeamPage } = await import('@/components/silk-road/about/SrTeamPage');
    return renderToStaticMarkup(React.createElement(SrTeamPage));
  };
  it('lists every member (eight since Raham, 14 Dec 2026) in content order as h3 under one h2, no credentials', async () => {
    const { TEAM_MEMBERS } = await import('@/content/team');
    const out = await html();
    const names = [...out.matchAll(/<h3 class="text-\[16\.5px\][^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
    expect(names).toEqual(TEAM_MEMBERS.map((m) => m.nameFa));
    expect(out).not.toMatch(/بانکدار|خروج‌کرده/);
    expect(out.match(/<h1/g)).toHaveLength(1);
  });
  it('uses the silk contact links with 44px targets and books on /book-meeting', async () => {
    const out = await html();
    expect(out).toMatch(/href="tel:[^"]+" class="inline-flex min-h-11/);
    expect(out).toContain('href="/book-meeting"');
    expect(out).toContain('"@type":"FAQPage"');
  });
});

describe('v2 switch on /fa/about and /fa/team', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  it('team: off is the live FaTeam byte for byte; on is SrTeamPage', async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/team/page');
    const { default: FaTeam } = await import('@/components/fa/FaTeam');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const off = norm(renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'fa' }) })));
    expect(off).toBe(norm(renderToStaticMarkup(React.createElement(FaTeam))));
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    expect(renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'fa' }) }))).toContain('team-roster');
  });
  it('about: off is the live FaPageLayout byte for byte; on adds boundary and team', async () => {
    const { default: Page } = await import('@/app/[locale]/(public)/about/page');
    const { default: FaPageLayout } = await import('@/components/fa/FaPageLayout');
    const { page } = await import('@/content/fa/about');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const off = norm(renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'fa' }) })));
    expect(off).toBe(norm(renderToStaticMarkup(React.createElement(FaPageLayout, { page, trail: [{ name: 'درباره ما', path: page.path }] }))));
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const on = renderToStaticMarkup(await Page({ params: Promise.resolve({ locale: 'fa' }) }));
    expect(on).toContain('about-boundary');
    expect(on).toContain('about-team');
    expect(on).toContain('همه‌ی مسیرها را کنار هم');
    expect(on).not.toContain('هفت سؤال');
  });
});

describe('rosterCell (QA 14 Dec: centred last row)', () => {
  it('centres a lone last card on 2 and 3 columns, a pair of two on 3', async () => {
    const { rosterCell } = await import('@/components/silk-road/SrTeamRoster');
    expect(rosterCell(6, 7)).toBe('sm:col-span-2 sm:col-start-2 lg:col-start-3');
    expect(rosterCell(5, 7)).toBe('sm:col-span-2');
    expect(rosterCell(3, 5)).toBe('sm:col-span-2 lg:col-start-2');
    expect(rosterCell(4, 5)).toBe('sm:col-span-2 sm:col-start-2 lg:col-start-auto');
    expect(rosterCell(5, 6)).toBe('sm:col-span-2');
  });
  it('leaves out the contact block (and its rule) for members without a direct line', async () => {
    const { default: SrTeamRoster } = await import('@/components/silk-road/SrTeamRoster');
    const { TEAM_MEMBERS, hasDirectLine } = await import('@/content/team');
    const html = renderToStaticMarkup(React.createElement(SrTeamRoster, { variant: 'full' }));
    const blocks = html.match(/class="mt-auto pt-4"/g) ?? [];
    expect(blocks).toHaveLength(TEAM_MEMBERS.filter(hasDirectLine).length);
  });
});
