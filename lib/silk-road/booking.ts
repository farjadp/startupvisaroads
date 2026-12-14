// ============================================================================
// lib/silk-road/booking.ts
// /fa/book-meeting (spec 08) helpers. Pure, tested in
// lib/silk-road/__tests__/booking.test.ts. No booking logic lives here: the
// booking happens inside Google's appointment frame and is never seen by us.
// ============================================================================
import { BOOKING_IFRAME_URL } from '@/content/fa/contact';

/** The same schedule as a full page, for the new-tab link and the no-JS path: the embed URL without ?gv=true. */
export function bookingPageUrl(embedUrl: string = BOOKING_IFRAME_URL): string {
  try {
    const u = new URL(embedUrl);
    u.searchParams.delete('gv');
    return u.toString();
  } catch {
    return embedUrl;
  }
}

export const BOOKING_EMBED_URL = BOOKING_IFRAME_URL;
export const BOOKING_PAGE_URL = bookingPageUrl(BOOKING_IFRAME_URL);

/** Working hours for the clock strip's dot (spec 08 §12.1): 09:00 up to 17:00, local. */
export const WORK_START = 9;
export const WORK_END = 17;

export type ClockReading = { hour: number; minute: number; working: boolean };

/** The wall-clock hour and minute in a zone. Display only: no time-zone maths beyond Intl. */
export function clockIn(zone: string, at: Date): ClockReading {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at);
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return { hour, minute, working: hour >= WORK_START && hour < WORK_END };
}

/** «۰۹:۰۵» in Persian digits. */
export function faClock(r: Pick<ClockReading, 'hour' | 'minute'>): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(r.hour)}:${two(r.minute)}`.replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

/** Milliseconds to the next minute boundary, so the strip ticks with the clock. */
export function msToNextMinute(at: Date): number {
  return 60_000 - (at.getSeconds() * 1000 + at.getMilliseconds());
}

/**
 * /fa/contact's channel cards with website v2 on (spec 08 §8, caller's
 * decision): channel ۰۳ counts the assessment's seven questions (the live
 * text says six; the quiz has seven), and channel ۰۴'s button goes to the
 * new booking page. The page's own #booking calendar stays. With v2 off the
 * cards are passed through untouched.
 */
export function contactChannelsV2<T extends { body: string; cta: { label: string; href: string } }>(
  channels: readonly T[],
  fix: { from: string; to: string },
): T[] {
  return channels.map((ch) => ({
    ...ch,
    body: ch.cta.href === '/which-path' ? ch.body.replace(fix.from, fix.to) : ch.body,
    cta: ch.cta.href === '#booking' ? { ...ch.cta, href: '/book-meeting' } : ch.cta,
  }));
}
