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
import { chooserObjective, chooserOptions, objectiveLabel } from '@/lib/silk-road/contact-chooser';
import { contactChannelsV2 } from '@/lib/silk-road/booking';
import { assessmentLabels } from '@/content/fa/silk-road-labels';
import { MAIN_CONTACT } from '@/content/contact';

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

describe('contact chooser (spec 22-1 §5)', () => {
  const channels = contactChannelsV2(contact.channels, assessmentLabels.contactQuizFix);
  const opts = chooserOptions(channels, { title: 'همکاری B2B', sub: 's', cta: 'c' });
  it('builds four options from live channels, assessment first', () => {
    expect(opts.map((o) => o.key)).toEqual(['assess', 'session', 'webinar', 'partner']);
    expect(opts.map((o) => o.href)).toEqual(['/which-path', '/book-meeting', '/webinar', '/partners']);
    expect(opts[0].title).toBe(contact.channels[2].title);
    expect(opts[2].sub).toBe(contact.channels[4].body);
  });
  it('only «همکاری» sets the objective, and only to a live option', () => {
    expect(chooserObjective('partner', contact.form.objectives)).toBe('همکاری B2B (سازمان‌ها و شرکا)');
    expect(chooserObjective('session', contact.form.objectives)).toBeNull();
    expect(chooserObjective('partner', ['هنوز نمی‌دانم'])).toBeNull();
  });
  it('relabels the paused Canada SUV option without changing its value', () => {
    expect(objectiveLabel('ویزای استارتاپ کانادا', 'X (متوقف)')).toBe('X (متوقف)');
    expect(objectiveLabel('EB-2 NIW آمریکا', 'X')).toBe('EB-2 NIW آمریکا');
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

  it('v2 on (22-1): direct channels, chooser radiogroup, live Telegram handle, paused SUV label', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const out = await render();
    expect(out).toContain(`href="${MAIN_CONTACT.tel}"`);
    expect(out).toContain(`href="${MAIN_CONTACT.whatsapp}"`);
    expect(out).toContain(`href="mailto:${MAIN_CONTACT.email}"`);
    expect(out).toContain('href="mailto:b2b@visaroads.com?subject=B2B%20partnership"');
    expect(out).toContain('@startupvisamentor');
    // The founder's own handle stays in the team lines and JSON-LD, never as a company channel.
    expect(out.slice(out.indexOf('id="ct-channels"'), out.indexOf('id="ct-team"'))).not.toContain('farjadtalks');
    expect(out).toContain('role="radiogroup"');
    expect(out.match(/role="radio"/g)).toHaveLength(4);
    expect(out).toMatch(/role="radio" aria-checked="true"[^>]*>[\s\S]*?ارزیابی رایگان مسیر/);
    expect(out).toContain('href="/which-path"');
    expect(out).toContain('<option value="ویزای استارتاپ کانادا">ویزای استارتاپ کانادا (متوقف)</option>');
    // Nothing from the frame's placeholders.
    expect(out).not.toMatch(/CONTACT-2026|\/fa\/consultation|consultation/);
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
