import { describe, it, expect, vi, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
vi.mock('@/app/[locale]/(public)/contact/actions', () => ({ sendContactForm: vi.fn() }));
vi.mock('@/lib/team-photos', async () => {
  const { TEAM_MEMBERS } = await import('@/content/team');
  return { getMoments: async () => [{ url: '/img/moments/team-call.webp', caption: 'جلسه' }], getTeamWithPhotos: async () => TEAM_MEMBERS };
});
vi.mock('@/app/[locale]/(public)/contact/ContactEn', () => ({ default: () => React.createElement('div', null, 'EN') }));

import { contactTopic, contactErrors } from '@/lib/silk-road/contact-topic';
import { contact } from '@/content/fa/contact';

const norm = (h: string) => h.replace(/_R_[a-z0-9]+_|«r[a-z0-9]+»|:r[a-z0-9]+:/gi, 'ID');

describe('contactTopic / contactErrors (spec 22 §5.3–5.4)', () => {
  it('maps only whitelisted keys to live objectives', () => {
    expect(contactTopic('b2b', contact.form.objectives)).toBe('همکاری B2B (سازمان‌ها و شرکا)');
    expect(contactTopic(' NIW ', contact.form.objectives)).toBe('EB-2 NIW آمریکا');
    expect(contactTopic('pricing', contact.form.objectives)).toBeNull();
    expect(contactTopic('<script>', contact.form.objectives)).toBeNull();
    expect(contactTopic(null, contact.form.objectives)).toBeNull();
    expect(contactTopic('b2b', ['هنوز نمی‌دانم'])).toBeNull();
  });
  it('mirrors the server rule: name and a well-formed email', () => {
    expect(contactErrors('', '')).toEqual({ name: true, email: true });
    expect(contactErrors(' علی ', 'a@b')).toEqual({ email: true });
    expect(contactErrors('علی', ' a@b.co ')).toEqual({});
  });
});

describe('/fa/contact route', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
  });
  const render = async (locale = 'fa') => {
    const { default: Page } = await import('@/app/[locale]/(public)/contact/page');
    return renderToStaticMarkup(await Page({ params: Promise.resolve({ locale }) }));
  };

  it('v2 off renders the live FaContact byte for byte; English never changes', async () => {
    const { default: FaContact } = await import('@/components/fa/FaContact');
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    expect(norm(await render())).toBe(norm(renderToStaticMarkup(React.createElement(FaContact))));
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    expect(await render('en')).toBe('<div>EN</div>');
  });

  it('v2 on: same six channels, live form fields, no iframe on load, booking and team kept', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const out = await render();
    expect(out.match(/<h1/g)).toHaveLength(1);
    for (const ch of contact.channels) expect(out).toContain(ch.title);
    for (const n of ['name', 'email', 'phone', 'company', 'objective', 'brief']) expect(out).toContain(`name="${n}"`);
    expect(out).not.toContain('<iframe');
    expect(out).toContain('id="booking"');
    expect(out).toContain('id="form"');
    expect(out).toContain('href="/book-meeting"');
    expect(out).toContain(contact.teamSection.heading);
    expect(out).toContain('"@type":"ContactPage"');
    expect(out).not.toMatch(/role="alert"/);
    expect(out).not.toMatch(/honeypot|website_url/);
    // QA 14 Dec: before hydration a native submit must never GET the PII into the URL.
    expect(out).toMatch(/<form[^>]*method="post"/);
    expect(out).toMatch(/<button type="submit" disabled=""/);
  });

  it('v2 on: the free session opens with our step 1, never Google Calendar (spec 19-1)', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const out = await render();
    expect(out).not.toContain('calendar.google');
    expect(out).not.toContain(contact.booking.body);
    const { flow } = await import('@/content/fa/booking');
    expect(out).toContain(flow.intake.route);
    expect(out).toContain('href="/book-meeting?route=canada"');
    expect(out).toContain('href="/book-meeting?route=unsure"');
    expect(out).toMatch(/aria-current="step"/);
  });
});
