// ============================================================================
// lib/booking/telegram.ts
// Server only. Our bot (TELEGRAM_BOT_TOKEN, the same bot that posts the team
// notice) talking to a guest who pressed «یادآوری در تلگرام»:
//  - botApiSend: one sendMessage call, never throws, tells a passing failure
//    (network, 429, 5xx: try again) from a final one (400/403: chat gone or
//    bot blocked);
//  - guestSender: the real API only in production with a token; anywhere
//    else a silent stand-in, so dev, tests and local runs message nobody;
//  - the texts: Persian (content/fa/booking.ts `bot`), or English for a
//    booking made on /en/book-meeting (content/en/booking-bot.ts).
// Plain text, no parse_mode: nothing a guest typed can render as markup.
// What a guest message holds: their own booking (time, reference, Meet
// link, manage link) and our contacts. No other person's data.
// ============================================================================
import { bot, ZONE_NAMES } from '@/content/fa/booking';
import { botEn, ROUTE_NAMES_EN } from '@/content/en/booking-bot';
import { labelOf, ROUTE_OPTIONS } from '@/content/fa/booking-options';
import { MAIN_CONTACT } from '@/content/contact';
import type { Env } from './config';
import type { BookingRow, ReminderKind } from './store';
import { enDate, enTime, faGregorianDate, faJalaliDate, faTime } from './time';
import { bookingLocale } from './schema';
import { manageToken, bookingPath, manageUrl } from './token';

export type TelegramResult = { ok: true } | { ok: false; retry: boolean; code: string };
export type TelegramSend = (chatId: string, text: string) => Promise<TelegramResult>;

export function botApiSend(token: string, fetchImpl: typeof fetch = fetch): TelegramSend {
  return async (chatId, text) => {
    try {
      const res = await fetchImpl(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
        signal: AbortSignal.timeout(10_000),
      });
      if (res.ok) return { ok: true };
      return { ok: false, retry: res.status === 429 || res.status >= 500, code: `http-${res.status}` };
    } catch (e) {
      return { ok: false, retry: true, code: e instanceof Error && e.name === 'TimeoutError' ? 'timeout' : 'network' };
    }
  };
}

/**
 * The real bot in production; a silent stand-in everywhere else. Guests talk
 * to the public @visaroads_bot (BOOKING_TELEGRAM_BOT_TOKEN, whose webhook is
 * ours); the team notice stays on TELEGRAM_BOT_TOKEN, whose bot is shared with
 * other services. Without the booking token, the shared bot is used.
 */
export function guestSender(env: Env = process.env): TelegramSend {
  const token = env.BOOKING_TELEGRAM_BOT_TOKEN || env.TELEGRAM_BOT_TOKEN;
  if (env.NODE_ENV === 'production' && token) return botApiSend(token);
  return async () => {
    console.info('[booking] telegram (mock): message not sent');
    return { ok: true };
  };
}

// ─── texts ─────────────────────────────────────────────────────────────────
// Persian by default; a booking made on /en/book-meeting (row.locale 'en')
// gets the English texts (content/en/booking-bot.ts).

type Guest = Pick<BookingRow, 'id' | 'ref' | 'name' | 'startsAt' | 'inviteeTz' | 'route' | 'stage' | 'meetUrl'> & { locale?: string | null; meetingType?: string | null };

/** The idea session is not a «consultation»: same sentences, its own name. */
const named = (b: Guest, text: string) => (b.meetingType === 'idea' ? text.replace('جلسه‌ی مشاوره‌ی', 'جلسه‌ی ارزیابی ایده‌ی') : text);

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
/** English zone name: the city of the IANA id («America/Toronto» → «Toronto»). */
const enZone = (tz: string) => (tz.split('/').pop() ?? tz).replace(/_/g, ' ');

type Texts = {
  t: typeof bot | typeof botEn;
  when(b: Guest): string[];
  routeLabel(route: string): string | null;
  page: string;
};

const FA: Texts = {
  t: bot,
  when(b) {
    const tz = b.inviteeTz;
    return [`📅 ${bot.date}: ${faJalaliDate(b.startsAt, tz)} (${faGregorianDate(b.startsAt, tz)})`, `🕘 ${bot.time(faTime(b.startsAt, tz), ZONE_NAMES[tz] ?? tz)}`];
  },
  routeLabel: (route) => (ROUTE_OPTIONS.some((o) => o.value === route) ? labelOf(ROUTE_OPTIONS, route) : null),
  page: 'fa',
};

const EN: Texts = {
  t: botEn,
  when(b) {
    const tz = b.inviteeTz;
    return [`📅 ${botEn.date}: ${enDate(b.startsAt, tz)}`, `🕘 ${botEn.time(enTime(b.startsAt, tz), enZone(tz))}`];
  },
  routeLabel: (route) => ROUTE_NAMES_EN[route] ?? null,
  page: 'en',
};

const textsFor = (locale: string | null | undefined): Texts => (bookingLocale(locale) === 'en' ? EN : FA);

const meet = (x: Texts, b: Guest) => (b.meetUrl ? `🎥 ${x.t.meet}: ${b.meetUrl}` : `🎥 ${x.t.meetInInvite}`);
const contact = (x: Texts) => x.t.contact(MAIN_CONTACT.telegramHandle, MAIN_CONTACT.whatsapp);
const bullets = (items: string[]) => items.map((x) => `• ${x}`);
const bookPage = (x: Texts, siteUrl: string, meetingType?: string | null) => `${siteUrl.replace(/\/$/, '')}/${x.page}${bookingPath(meetingType)}`;
const manageLink = (b: Guest, siteUrl: string, env: Env) => manageUrl(siteUrl, manageToken(b.id, env), bookingLocale(b.locale), bookingPath(b.meetingType));

/** What to bring: Meet check, one line for the stage, one for the route, and «no documents». */
export function prepareList(b: Pick<BookingRow, 'route' | 'stage'> & { locale?: string | null }): string[] {
  const x = textsFor(b.locale);
  const out: string[] = [x.t.prepareMeet];
  const stage = x.t.prepareStage[b.stage];
  if (stage) out.push(stage);
  const label = b.route !== 'unsure' ? x.routeLabel(b.route) : null;
  out.push(label ? x.t.prepareRoute(label) : x.t.prepareUnsure);
  out.push(x.t.prepareNoDocs);
  return out;
}

/** The reply to «/start <token>». */
export function guestConfirmationText(b: Guest, siteUrl: string, env: Env = process.env): string {
  const x = textsFor(b.locale);
  return [
    x.t.linked(firstName(b.name)),
    '',
    ...x.when(b),
    `🔖 ${x.t.ref}: ${b.ref}`,
    meet(x, b),
    '',
    x.t.prepareTitle,
    ...bullets(prepareList(b)),
    '',
    x.t.remindersNext,
    '',
    `${x.t.manage} ${manageLink(b, siteUrl, env)}`,
    contact(x),
  ].join('\n');
}

/** 24 hours or 1 hour before: the time, the Meet link and a short prepare list. */
export function guestReminderText(b: Guest, kind: ReminderKind, siteUrl: string, env: Env = process.env): string {
  const x = textsFor(b.locale);
  return [
    named(b, kind === '24h' ? x.t.reminder24 : x.t.reminder1),
    '',
    ...x.when(b),
    meet(x, b),
    '',
    x.t.prepareTitle,
    ...bullets(prepareList(b).slice(0, 3)),
    '',
    `${x.t.manage} ${manageLink(b, siteUrl, env)}`,
    contact(x),
  ].join('\n');
}

export function guestCancelledText(b: Guest, siteUrl: string): string {
  const x = textsFor(b.locale);
  return [x.t.cancelled, `🔖 ${x.t.ref}: ${b.ref}`, ...x.when(b), '', `${x.t.rebook} ${bookPage(x, siteUrl, b.meetingType)}`, contact(x)].join('\n');
}

/** A chat with no booking to go on (no token): Persian, then English. */
export const guestWelcomeText = () => [bot.welcome, '', contact(FA), '', '—', '', botEn.welcome, '', contact(EN)].join('\n');
export const guestForeignText = (locale?: string | null) => {
  const x = textsFor(locale);
  return [x.t.foreign, contact(x)].join('\n');
};
/** The booking's own language when it is known; with no booking found, Persian then English. */
export const guestInactiveText = (siteUrl: string, locale?: string | null) => {
  const one = (x: Texts) => [x.t.inactive, bookPage(x, siteUrl), contact(x)].join('\n');
  return locale === undefined ? [one(FA), '', '—', '', one(EN)].join('\n') : one(textsFor(locale));
};
