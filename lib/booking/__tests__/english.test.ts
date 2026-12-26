// English bookings (/en/book-meeting, 16 Dec 2026): the request's locale is
// stored on the row and picks the language of the calendar event, the manage
// link, the guest email and every Telegram text. A booking with no locale
// stays Persian, exactly as before. No real calendar, email or Telegram.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES } from '../config';
import { mockAdapter, type MockCalendar } from '../calendar';
import { memoryStore, type BookingStore } from '../store';
import { cancelBooking, clearSlotCache, createBooking, type Deps } from '../service';
import { manageToken, telegramStartToken } from '../token';
import { confirmationEmail, teamNotice } from '../notify';
import { guestCancelledText, guestReminderText, guestWelcomeText, prepareList, type TelegramSend } from '../telegram';
import { handleTelegramUpdate, type TelegramDeps } from '../telegram-webhook';
import { sendDueReminders, type ReminderDeps } from '../reminders';
import { dialOptions } from '../dial-codes';
import { enDate, enTime, weekRows } from '../time';
import { requestSchema } from '../schema';

const ENV = { BOOKING_TOKEN_SECRET: 'test-secret-0123456789abcdef', NODE_ENV: 'test', TELEGRAM_BOT_USERNAME: '@VisaRoadsBot' };
const NOW = new Date('2026-12-14T12:00:00Z');
const SLOT = '2026-12-16T14:00:00.000Z'; // Wednesday 09:00 Toronto
const PERSIAN = /[؀-ۿ]/;

let n = 0;
const request = (locale?: 'fa' | 'en', tz = 'America/Toronto') => ({
  intake: { route: 'finland', stage: 'mvp', horizon: 'medium', note: '' },
  details: { name: 'Sara Ahmadi', email: `sara${++n}@example.com`, phone: '+14165550123', whatsappSame: true, whatsapp: '', telegram: '', consent: true },
  start: SLOT,
  tz,
  idempotencyKey: `key-${Math.random().toString(36).slice(2)}-abcdefgh`,
  website: '',
  ...(locale ? { locale } : {}),
});

async function booked(locale?: 'fa' | 'en', tz?: string) {
  const calendar = mockAdapter() as MockCalendar;
  const store = memoryStore();
  const deps: Deps = { calendar, store, rules: { ...DEFAULT_RULES }, siteUrl: 'https://visaroads.com', now: () => NOW, env: ENV };
  const r = await createBooking(request(locale, tz), { ip: `10.7.0.${++n}` }, deps);
  if (!r.ok) throw new Error(`booking failed: ${r.code}`);
  const row = [...store.rows.values()][0];
  const event = [...calendar.events.values()][0];
  return { deps, store, row, event, confirmation: r.booking };
}

function tg(store: BookingStore, at: Date = NOW) {
  const send = vi.fn<TelegramSend>(async () => ({ ok: true }));
  const deps: TelegramDeps & ReminderDeps = { store, send, env: ENV, siteUrl: 'https://visaroads.com', now: () => at };
  return { send, deps };
}

beforeEach(() => clearSlotCache());

describe('the request locale', () => {
  it('defaults to Persian and accepts only fa or en', () => {
    expect(requestSchema.parse(request()).locale).toBe('fa');
    expect(requestSchema.parse(request('en')).locale).toBe('en');
    expect(requestSchema.safeParse({ ...request(), locale: 'ar' }).success).toBe(false);
  });
});

describe('an English booking', () => {
  it('is stored as en, with an English event and an /en manage link', async () => {
    const { row, event, confirmation } = await booked('en');
    expect(row.locale).toBe('en');
    expect(confirmation.manageUrl).toMatch(/^https:\/\/visaroads\.com\/en\/book-meeting#manage=/);
    expect(event.title).toBe(`VisaRoads consultation · ${row.ref}`);
    expect(event.description).toContain('/en/book-meeting#manage=');
    expect(event.title + event.description).not.toMatch(PERSIAN);
  });

  it('gets an English, left-to-right email', async () => {
    const { row, confirmation } = await booked('en');
    const mail = confirmationEmail(row, confirmation.manageUrl, 'https://t.me/VisaRoadsBot?start=x');
    expect(mail.subject).toBe(`Your session is booked · ${row.ref}`);
    expect(mail.html).toContain('dir="ltr"');
    expect(mail.html).toContain('Wednesday 16 December 2026');
    expect(mail.html).toContain('9:00 AM');
    expect(mail.subject + mail.html).not.toMatch(PERSIAN);
  });

  it('tells the team (in Persian) that the session is in English', async () => {
    const en = await booked('en');
    expect(teamNotice(en.row, 'booked')).toContain('جلسه به انگلیسی');
    const fa = await booked();
    expect(teamNotice(fa.row, 'booked')).not.toContain('جلسه به انگلیسی');
  });

  it('gets the Telegram confirmation, reminders and cancel notice in English', async () => {
    const { row, store, deps } = await booked('en');
    const { send, deps: t } = tg(store);
    expect(await handleTelegramUpdate({ update_id: 91_001, message: { chat: { id: 555_001, type: 'private' }, text: `/start ${telegramStartToken(row.id, ENV)}` } }, t)).toBe('linked');
    const confirmation = send.mock.calls[0][1];
    expect(confirmation).toContain('Hi Sara, your session is booked');
    expect(confirmation).toContain('9:00 AM, Toronto time');
    expect(confirmation).toContain('Your questions about the Finland route');
    expect(confirmation).toContain('https://visaroads.com/en/book-meeting#manage=');
    expect(confirmation).not.toMatch(PERSIAN);

    const { send: send2, deps: t2 } = tg(store, new Date(Date.parse(SLOT) - 23 * 3_600_000));
    await sendDueReminders(t2);
    expect(send2.mock.calls[0][1]).toMatch(/^Reminder: your consultation is in one day\./);
    expect(send2.mock.calls[0][1]).not.toMatch(PERSIAN);

    const linked = (await store.byId(row.id))!;
    expect(guestReminderText(linked, '1h', 'https://visaroads.com', ENV)).toMatch(/^Reminder: your consultation starts within the hour\./);
    expect(await cancelBooking(manageToken(row.id, ENV), { ip: '10.7.9.9' }, deps)).toBe('cancelled');
    const cancelled = guestCancelledText((await store.byId(row.id))!, 'https://visaroads.com');
    expect(cancelled).toContain('https://visaroads.com/en/book-meeting');
    expect(cancelled).not.toMatch(PERSIAN);
  });

  it('keeps "not sure yet" and unknown routes on the generic prepare line', () => {
    expect(prepareList({ route: 'unsure', stage: 'idea', locale: 'en' })).toContain('The two or three countries you are considering, and your questions about each.');
    expect(prepareList({ route: 'atlantis', stage: 'idea', locale: 'en' }).join(' ')).not.toContain('atlantis');
  });
});

describe('the guest language follows where they book from (Farjad, 26 Dec 2026)', () => {
  it('a guest in Iran gets a Persian-only invitation and email', async () => {
    const { row, event, confirmation } = await booked(undefined, 'Asia/Tehran');
    expect(event.title).toBe(`جلسه‌ی مشاوره‌ی VisaRoads · ${row.ref}`);
    expect(event.description).not.toContain('Booking reference');
    expect(confirmationEmail(row, confirmation.manageUrl).html).toContain('dir="rtl"');
    expect(teamNotice(row, 'booked')).toContain('فارسی (از ایران)');
  });

  it('a guest outside Iran gets no Persian at all, even from the Persian page', async () => {
    const { row, event, confirmation } = await booked(undefined, 'Asia/Kuala_Lumpur');
    expect(row.locale).toBe('fa');
    expect(event.title + event.description).not.toMatch(PERSIAN);
    const mail = confirmationEmail(row, confirmation.manageUrl);
    expect(mail.subject + mail.html).not.toMatch(PERSIAN);
    expect(teamNotice(row, 'booked')).toContain('انگلیسی (خارج از ایران)');
  });
});

describe('a Persian booking from Iran is unchanged', () => {
  it('keeps the Persian event, /fa manage link and Persian bot texts', async () => {
    const { row, event, confirmation } = await booked(undefined, 'Asia/Tehran');
    expect(row.locale).toBe('fa');
    expect(confirmation.manageUrl).toMatch(/\/fa\/book-meeting#manage=/);
    expect(event.title).toBe(`جلسه‌ی مشاوره‌ی VisaRoads · ${row.ref}`);
    expect(prepareList(row)[0]).toMatch(PERSIAN);
    expect(confirmationEmail(row, confirmation.manageUrl).html).toContain('dir="rtl"');
  });

  it('a row stored before this change (no locale) is Persian', async () => {
    const { row } = await booked();
    const old = { ...row, locale: undefined };
    expect(guestReminderText(old, '24h', 'https://visaroads.com', ENV)).toMatch(PERSIAN);
  });

  it('a chat with no booking gets the welcome in Persian, then English', () => {
    const text = guestWelcomeText();
    expect(text.indexOf('سلام')).toBeLessThan(text.indexOf('Hello!'));
  });
});

describe('English display helpers', () => {
  it('formats time and date in the guest zone', () => {
    expect(enTime(Date.parse(SLOT), 'America/Toronto')).toBe('9:00 AM');
    expect(enTime(Date.parse('2026-12-16T17:30:00Z'), 'America/Toronto')).toBe('12:30 PM');
    expect(enTime(Date.parse('2026-12-16T05:05:00Z'), 'America/Toronto')).toBe('12:05 AM');
    expect(enDate(Date.parse(SLOT), 'America/Toronto')).toBe('Wednesday 16 December 2026');
    expect(enDate(Date.parse(SLOT), 'America/Toronto', false)).toBe('Wednesday 16 December');
  });

  it('lays weeks out Monday-first for English, Saturday-first by default', () => {
    const days = ['2026-12-14', '2026-12-15']; // Monday, Tuesday
    expect(weekRows(days, 1)[0].slice(0, 2)).toEqual(days);
    expect(weekRows(days)[0].indexOf('2026-12-14')).toBe(2);
  });

  it('lists dial codes in English with Canada first; Persian list unchanged', () => {
    const en = dialOptions('en');
    expect(en[0]).toMatchObject({ iso: 'CA', name: 'Canada' });
    expect(en.find((o) => o.iso === 'IR')?.name).toBe('Iran');
    expect(dialOptions()[0].iso).toBe('IR');
    expect(new Set(en.map((o) => o.iso)).size).toBe(dialOptions().length);
  });
});
