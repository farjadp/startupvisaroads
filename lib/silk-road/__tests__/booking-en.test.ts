// /en/book-meeting: the own-booking flow in English (content/en/booking.ts,
// components/silk-road/booking/own/copy.tsx). Server-renders with
// react-dom/server; no DOM needed.
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { flow as faFlow, ZONE_NAMES as faZones, meetApps as faMeet } from '@/content/fa/booking';
import { bookingLabels as faLabels } from '@/content/fa/silk-road-labels';
import * as faOptions from '@/content/fa/booking-options';
import { flow as enFlow, ZONE_NAMES as enZones, COMMON_ZONES as enCommon, meetApps as enMeet, bookingLabels as enLabels, momentsForEn } from '@/content/en/booking';
import * as enOptions from '@/content/en/booking-options';
import { EN_BOOKING, FA_BOOKING, BookingCopyProvider } from '@/components/silk-road/booking/own/copy';
import { weekRows, weekdayOf } from '@/lib/booking/time';

vi.mock('@/app/[locale]/(public)/book-meeting/actions', () => ({
  createBookingAction: async () => ({ ok: false, code: 'failed' }),
  viewBookingAction: async () => ({ ok: false, code: 'invalid' }),
  cancelBookingAction: async () => 'failed',
}));
vi.mock('@/navigation', () => ({ Link: ({ href, className, children }: { href: string; className?: string; children?: React.ReactNode }) => h('a', { href, className }, children) }));

const PERSIAN = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿]/;
const BIDI = /[⁦-⁩‪-‮‎‏]/;

/** Every key path, with arrays as their length and functions as "fn". */
function shape(v: unknown, path = ''): string[] {
  if (typeof v === 'function') return [`${path}:fn`];
  if (Array.isArray(v)) return [`${path}:[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${path}[${i}]`))];
  if (v && typeof v === 'object') return Object.keys(v).sort().flatMap((k) => shape((v as Record<string, unknown>)[k], `${path}.${k}`));
  return [`${path}:${typeof v}`];
}

/** Every string the value can produce (functions called with sample arguments). */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (typeof v === 'function') return [String((v as (...a: unknown[]) => unknown)(...(v.length === 1 ? [3] : [1, 2]))), String((v as (...a: unknown[]) => unknown)('name', 'x'))];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

describe('English booking copy mirrors the Persian copy', () => {
  it('has every key the Persian flow, labels and Meet panel have', () => {
    expect(shape(enFlow)).toEqual(shape(faFlow));
    expect(shape(enLabels)).toEqual(shape(faLabels));
    expect(shape(enMeet)).toEqual(shape(faMeet));
    expect(Object.keys(enZones).sort()).toEqual(Object.keys(faZones).sort());
    expect(enCommon[0]).toBe('America/Toronto');
  });

  it('the bundles have the same shape', () => {
    expect(Object.keys(EN_BOOKING).sort()).toEqual(Object.keys(FA_BOOKING).sort());
    expect(Object.keys(EN_BOOKING.fmt).sort()).toEqual(Object.keys(FA_BOOKING.fmt).sort());
    expect(EN_BOOKING.week).toHaveLength(7);
  });

  it('contains no Persian or Arabic script and no bidi control characters', () => {
    const all = [enFlow, enLabels, enMeet, enZones, EN_BOOKING.week, EN_BOOKING.newWindow, EN_BOOKING.telegram, enOptions.ROUTE_OPTIONS, enOptions.STAGE_OPTIONS, enOptions.HORIZON_OPTIONS, enOptions.QUIZ_TITLES].flatMap(strings);
    expect(all.length).toBeGreaterThan(200);
    for (const s of all) {
      expect(s, s).not.toMatch(PERSIAN);
      expect(s, s).not.toMatch(BIDI);
    }
  });

  it('keeps the session facts: notice, 60 minutes, five companions, no prices', () => {
    expect(enFlow.notice).toBe('This session is an initial assessment; it does not guarantee a visa or an admission.');
    expect(enFlow.time.lead).toContain('60-minute');
    expect(enFlow.details.guestsHint).toContain('Up to 5');
    expect(enFlow.details.privacy(12)).toContain('12 months');
    expect(enLabels.reminders[0].v).toBe('We are startup mentors. We have never claimed to be lawyers or immigration agencies.');
    expect([enFlow, enLabels].flatMap(strings).join(' ')).not.toMatch(/\$|CAD|EUR|€|USD/);
  });

  it('answers carry the same keys as the Persian answers', () => {
    const values = (o: { value: string }[]) => o.map((x) => x.value);
    expect(values(enOptions.ROUTE_OPTIONS)).toEqual(values(faOptions.ROUTE_OPTIONS));
    expect(values(enOptions.STAGE_OPTIONS)).toEqual(values(faOptions.STAGE_OPTIONS));
    expect(values(enOptions.HORIZON_OPTIONS)).toEqual(values(faOptions.HORIZON_OPTIONS));
  });

  it('weeks start on Monday in English and the headers follow', () => {
    const days = ['2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21'];
    const rows = weekRows(days, EN_BOOKING.weekStart);
    const firstMonday = rows.flat().find((k) => k && weekdayOf(k) === 1);
    expect(rows[1][0]).toBe(firstMonday);
    expect(EN_BOOKING.week[0].l).toBe('Monday');
  });

  it('drops Persian photo captions on the English page', () => {
    const out = momentsForEn([
      { url: '/img/moments/team-call.webp', caption: 'جلسه' },
      { url: '/x.webp', caption: 'یک عکس' },
      { url: '/y.webp', caption: 'Latin' },
    ]);
    expect(out.map((p) => p.caption)).toEqual(["The mentor team's weekly meeting", '', 'Latin']);
  });
});

describe('English flow renders without Persian', () => {
  const day = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
  const slot = { start: `${day}T14:00:00.000Z`, end: `${day}T15:00:00.000Z` };
  const noop = () => {};
  const inEn = (el: ReturnType<typeof h>) => renderToStaticMarkup(h(BookingCopyProvider, { locale: 'en', children: el }));
  const clean = (html: string) => html.replace(/<!-- -->/g, '');

  it('time, details, review, confirmation and manage steps', async () => {
    const { default: SrTimeStep } = await import('@/components/silk-road/booking/own/SrTimeStep');
    const { default: SrDetailsStep } = await import('@/components/silk-road/booking/own/SrDetailsStep');
    const { default: SrReviewStep } = await import('@/components/silk-road/booking/own/SrReviewStep');
    const { default: SrBookingConfirmed } = await import('@/components/silk-road/booking/own/SrBookingConfirmed');
    const { default: SrManageBooking } = await import('@/components/silk-road/booking/own/SrManageBooking');
    const { default: SrIntakeStep } = await import('@/components/silk-road/booking/own/SrIntakeStep');
    const options = { route: enOptions.ROUTE_OPTIONS, stage: enOptions.STAGE_OPTIONS, horizon: enOptions.HORIZON_OPTIONS, horizonTitle: enOptions.QUIZ_TITLES.horizon, b2bStage: enOptions.B2B_STAGE_OPTIONS, b2bTopic: enOptions.B2B_TOPIC_OPTIONS };
    const details = { name: 'Sam Lee', email: 'sam@example.com', phone: '+14165550123', whatsappSame: true, whatsapp: '', telegram: 'sam_lee', guests: ['a@b.com', 'c@d.com'], consent: false };
    const answers = { audience: 'person' as const, route: 'finland' as const, stage: 'mvp' as const, horizon: 'medium' as const, note: '' };
    const pages = [
      ...[0, 1, 2, 3].map((q) =>
        inEn(h(SrIntakeStep, { answers: q ? answers : { audience: 'person' as const, note: '' }, question: q as 0, prefilled: false, remembered: null, options, onAnswer: noop, onAudience: noop, onQuestion: noop, onNote: noop, onNext: noop, focusQuestion: 0 })),
      ),
      inEn(h(SrTimeStep, { state: { status: 'ready', slots: [slot] }, tz: 'America/Toronto', day, start: slot.start, takenNotice: null, onZone: noop, onDay: noop, onSlot: noop, onNext: noop, onRetry: noop, onFallback: noop, telegramUrl: 't', businessZone: 'America/Toronto' })),
      inEn(h(SrTimeStep, { state: { status: 'error' }, tz: 'America/Toronto', day: null, start: null, takenNotice: null, onZone: noop, onDay: noop, onSlot: noop, onNext: noop, onRetry: noop, onFallback: noop, telegramUrl: 't', businessZone: 'America/Toronto' })),
      inEn(h(SrDetailsStep, { details, serverErrors: { name: 'name', consent: 'consent', phone: 'phone' }, privacyHref: '/en/privacy', retentionMonths: 12, honeypot: '', onChange: noop, onHoneypot: noop, onNext: noop })),
      inEn(h(SrReviewStep, { answers, labels: { route: 'Finland', stage: 'MVP', horizon: 'Soon' }, details, start: slot.start, end: slot.end, tz: 'Europe/London', zoneName: 'London', zoneNameOf: (z: string) => z, zonePicked: false, onZone: noop, businessZone: 'America/Toronto', submitting: false, problem: null, onEdit: noop, onConfirm: noop })),
      inEn(h(SrBookingConfirmed, { booking: { ref: 'VR-AB12', start: slot.start, end: slot.end, tz: 'Europe/London', manageUrl: 'https://x/en/book-meeting#manage=t', telegramUrl: 'https://t.me/bot' }, zoneName: 'London', businessZone: 'America/Toronto', telegramUrl: 't', telegramHandle: 'sam_lee' })),
      inEn(h(SrManageBooking, { token: 't', tz: 'America/Toronto', zoneNameOf: (z: string) => z, view: async () => ({ ok: false as const, code: 'invalid' as const }), cancel: async () => 'failed' as const, telegramUrl: 't', onRebook: noop })),
    ].map(clean);
    for (const html of pages) {
      expect(html).not.toMatch(PERSIAN);
      expect(html).not.toMatch(BIDI);
    }
    // A Canadian phone shown London time: the zone hint asks, in English.
    expect(pages[7]).toContain('Your phone number is from Canada');
    expect(pages[7]).toContain('Choose a time zone');
    const time = pages[4];
    expect(time).toContain('Times shown in');
    expect(time).toMatch(/\d{1,2}:\d{2} (AM|PM)/);
    // One calendar only: no Gregorian line in parentheses after the month caption.
    expect(time).not.toMatch(/\(\w+ \d{4}\)/);
    expect(pages[7]).toContain('sam_lee');
    expect(pages[7]).toContain('a@b.com, c@d.com');
  });

  it('the whole English page, with own booking on and off', async () => {
    const { default: SrBookMeeting } = await import('@/components/silk-road/booking/SrBookMeeting');
    const prev = { ...process.env };
    try {
      process.env.NEXT_PUBLIC_SITE_V2 = '1';
      process.env.BOOKING_TOKEN_SECRET = 'test-only-signing-key-123';
      delete process.env.BOOKING_DISABLED;
      const photos = [{ url: '/img/moments/team-call.webp', caption: 'جلسه‌ی هفتگی تیم منتورها' }, { url: '/z.webp', caption: 'یک عکس' }];
      const on = clean(renderToStaticMarkup(h(SrBookMeeting, { locale: 'en', title: 'Book a Free Startup Consultation', description: 'D', image: 'I', photos })));
      expect(on).toContain('booking-step-title');
      expect(on).toContain('"inLanguage":"en"');
      expect(on).toContain('/en/book-meeting');
      expect(on).not.toContain('/fa/book-meeting');
      expect(on).not.toContain('href="/webinar"');
      expect(on).toContain('href="/which-path"');
      expect(on).not.toMatch(PERSIAN);
      expect(on).not.toMatch(BIDI);
      process.env.BOOKING_DISABLED = '1';
      const off = clean(renderToStaticMarkup(h(SrBookMeeting, { locale: 'en', title: 'T', description: 'D', image: 'I' })));
      expect(off).toContain('Online booking is temporarily unavailable');
      expect(off).not.toMatch(PERSIAN);
    } finally {
      process.env = prev;
    }
  });
});

describe('/en/book-meeting behind its v2 template switch', () => {
  it('renders the own-booking page in English when English v2 is on, the old page when off', async () => {
    vi.resetModules();
    vi.doMock('next/navigation', () => ({ notFound: vi.fn(() => { throw new Error('NEXT_NOT_FOUND'); }), permanentRedirect: vi.fn(), redirect: vi.fn() }));
    vi.doMock('next-intl/server', () => ({ setRequestLocale: vi.fn() }));
    const connection = vi.fn(async () => {});
    vi.doMock('next/server', () => ({ connection }));
    vi.doMock('@/navigation', () => ({ Link: () => null }));
    vi.doMock('@/lib/team-photos', () => ({ getMoments: async () => [], getTeamWithPhotos: async () => [] }));
    const SrBookMeeting = vi.fn(() => null);
    vi.doMock('@/components/silk-road/booking/SrBookMeeting', () => ({ default: SrBookMeeting }));
    const prev = process.env.NEXT_PUBLIC_SITE_V2_LOCALES;
    try {
      const mod = await import('@/app/[locale]/(public)/book-meeting/page');
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = '';
      const off = (await mod.default({ params: Promise.resolve({ locale: 'en' }) })) as { type: unknown };
      expect(off.type).not.toBe(SrBookMeeting);
      expect(connection).not.toHaveBeenCalled();
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = 'en';
      const on = (await mod.default({ params: Promise.resolve({ locale: 'en' }) })) as { type: unknown; props: Record<string, unknown> };
      expect(on.type).toBe(SrBookMeeting);
      expect(on.props.locale).toBe('en');
      expect(on.props.title).toBe('Book a Free Startup Consultation');
      expect(connection).toHaveBeenCalledTimes(1);
      // SEO metadata for /en is unchanged by the switch.
      const meta = await mod.generateMetadata({ params: Promise.resolve({ locale: 'en' }) });
      expect(meta.title).toBeTruthy();
    } finally {
      process.env.NEXT_PUBLIC_SITE_V2_LOCALES = prev;
      vi.doUnmock('next/navigation');
      vi.doUnmock('next/server');
      vi.doUnmock('@/lib/team-photos');
      vi.doUnmock('@/components/silk-road/booking/SrBookMeeting');
    }
  });
});
