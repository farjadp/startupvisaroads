// ============================================================================
// lib/booking/telegram.ts
// Server only. Our bot (TELEGRAM_BOT_TOKEN, the same bot that posts the team
// notice) talking to a guest who pressed «یادآوری در تلگرام»:
//  - botApiSend: one sendMessage call, never throws, tells a passing failure
//    (network, 429, 5xx: try again) from a final one (400/403: chat gone or
//    bot blocked);
//  - guestSender: the real API only in production with a token; anywhere
//    else a silent stand-in, so dev, tests and local runs message nobody;
//  - the Persian texts (copy in content/fa/booking.ts `bot`).
// Plain text, no parse_mode: nothing a guest typed can render as markup.
// What a guest message holds: their own booking (time, reference, Meet
// link, manage link) and our contacts. No other person's data.
// ============================================================================
import { bot, ZONE_NAMES } from '@/content/fa/booking';
import { labelOf, ROUTE_OPTIONS } from '@/content/fa/booking-options';
import { MAIN_CONTACT } from '@/content/contact';
import type { Env } from './config';
import type { BookingRow, ReminderKind } from './store';
import { faGregorianDate, faJalaliDate, faTime } from './time';
import { manageToken, manageUrl } from './token';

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

type Guest = Pick<BookingRow, 'id' | 'ref' | 'name' | 'startsAt' | 'inviteeTz' | 'route' | 'stage' | 'meetUrl'>;

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';
const zoneName = (tz: string) => ZONE_NAMES[tz] ?? tz;

function when(b: Guest): string[] {
  const tz = b.inviteeTz;
  return [`📅 ${bot.date}: ${faJalaliDate(b.startsAt, tz)} (${faGregorianDate(b.startsAt, tz)})`, `🕘 ${bot.time(faTime(b.startsAt, tz), zoneName(tz))}`];
}

const meet = (b: Guest) => (b.meetUrl ? `🎥 ${bot.meet}: ${b.meetUrl}` : `🎥 ${bot.meetInInvite}`);
const contact = () => bot.contact(MAIN_CONTACT.telegramHandle, MAIN_CONTACT.whatsapp);
const bullets = (items: string[]) => items.map((x) => `• ${x}`);

/** What to bring: Meet check, one line for the stage, one for the route, and «no documents». */
export function prepareList(b: Pick<BookingRow, 'route' | 'stage'>): string[] {
  const out: string[] = [bot.prepareMeet];
  const stage = bot.prepareStage[b.stage];
  if (stage) out.push(stage);
  const known = b.route !== 'unsure' && ROUTE_OPTIONS.some((o) => o.value === b.route);
  out.push(known ? bot.prepareRoute(labelOf(ROUTE_OPTIONS, b.route)) : bot.prepareUnsure);
  out.push(bot.prepareNoDocs);
  return out;
}

/** The reply to «/start <token>». */
export function guestConfirmationText(b: Guest, siteUrl: string, env: Env = process.env): string {
  return [
    bot.linked(firstName(b.name)),
    '',
    ...when(b),
    `🔖 ${bot.ref}: ${b.ref}`,
    meet(b),
    '',
    bot.prepareTitle,
    ...bullets(prepareList(b)),
    '',
    bot.remindersNext,
    '',
    `${bot.manage} ${manageUrl(siteUrl, manageToken(b.id, env))}`,
    contact(),
  ].join('\n');
}

/** 24 hours or 1 hour before: the time, the Meet link and a short prepare list. */
export function guestReminderText(b: Guest, kind: ReminderKind, siteUrl: string, env: Env = process.env): string {
  return [
    kind === '24h' ? bot.reminder24 : bot.reminder1,
    '',
    ...when(b),
    meet(b),
    '',
    bot.prepareTitle,
    ...bullets(prepareList(b).slice(0, 3)),
    '',
    `${bot.manage} ${manageUrl(siteUrl, manageToken(b.id, env))}`,
    contact(),
  ].join('\n');
}

export function guestCancelledText(b: Guest, siteUrl: string): string {
  return [bot.cancelled, `🔖 ${bot.ref}: ${b.ref}`, ...when(b), '', `${bot.rebook} ${siteUrl.replace(/\/$/, '')}/fa/book-meeting`, contact()].join('\n');
}

export const guestWelcomeText = () => [bot.welcome, '', contact()].join('\n');
export const guestForeignText = () => [bot.foreign, contact()].join('\n');
export const guestInactiveText = (siteUrl: string) => [bot.inactive, `${siteUrl.replace(/\/$/, '')}/fa/book-meeting`, contact()].join('\n');
