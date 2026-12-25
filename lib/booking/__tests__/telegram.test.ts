import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES } from '../config';
import { mockAdapter } from '../calendar';
import { memoryStore, type BookingRow, type BookingStore } from '../store';
import { cancelBooking, clearSlotCache, createBooking, type Deps } from '../service';
import { manageToken, telegramStartToken, telegramStartUrl, verifyManageToken, verifyTelegramStartToken } from '../token';
import { teamNotice } from '../notify';
import { guestCancelledText, guestSender, prepareList } from '../telegram';
import { handleTelegramUpdate, webhookAuthorised, type TelegramDeps } from '../telegram-webhook';
import { sendDueReminders, type ReminderDeps } from '../reminders';
import type { TelegramSend } from '../telegram';

const ENV = { BOOKING_TOKEN_SECRET: 'test-secret-0123456789abcdef', NODE_ENV: 'test', TELEGRAM_BOT_USERNAME: '@VisaRoadsBot' };
const NOW = new Date('2026-12-14T12:00:00Z');
const SLOT = '2026-12-16T14:00:00.000Z'; // Wednesday 09:00 Toronto, 17:30 Tehran
const START = Date.parse(SLOT);

let n = 0;
const ip = () => `10.9.0.${++n}`;
const chat = () => 700_000 + ++n;
let updateId = 1;

const request = () => ({
  intake: { route: 'finland', stage: 'mvp', horizon: 'medium', note: '' },
  details: { name: 'سارا احمدی', email: `sara${++n}@example.com`, phone: '+989121234567', whatsappSame: true, whatsapp: '', telegram: '@sara_a', consent: true },
  start: SLOT,
  tz: 'Asia/Tehran',
  idempotencyKey: `key-${Math.random().toString(36).slice(2)}-abcdefgh`,
  website: '',
});

async function booked(env: Record<string, string | undefined> = ENV) {
  const calendar = mockAdapter();
  const store = memoryStore();
  const deps: Deps = { calendar, store, rules: { ...DEFAULT_RULES }, siteUrl: 'https://visaroads.com', now: () => NOW, env };
  const r = await createBooking(request(), { ip: ip() }, deps);
  if (!r.ok) throw new Error(`booking failed: ${r.code}`);
  const row = [...store.rows.values()][0];
  return { deps, store, row, confirmation: r.booking };
}

function tg(store: BookingStore, at: Date = NOW) {
  const send = vi.fn<TelegramSend>(async () => ({ ok: true }));
  const deps: TelegramDeps & ReminderDeps = { store, send, env: ENV, siteUrl: 'https://visaroads.com', now: () => at };
  return { send, deps };
}

const start = (chatId: number, text: string, type = 'private') => ({
  update_id: updateId++,
  message: { message_id: 1, date: 0, chat: { id: chatId, type }, from: { id: chatId, is_bot: false, first_name: 'S' }, text },
});

beforeEach(() => clearSlotCache());

describe('Telegram start token', () => {
  it('fits a t.me start parameter, round-trips, and is domain-separated from the manage token', () => {
    const t = telegramStartToken('ckabc123def456ghi789jkl0m', ENV);
    expect(t.length).toBeLessThanOrEqual(64);
    expect(t).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(verifyTelegramStartToken(t, ENV)).toBe('ckabc123def456ghi789jkl0m');
    expect(verifyTelegramStartToken(t.slice(0, -1) + (t.endsWith('A') ? 'B' : 'A'), ENV)).toBeNull();
    expect(verifyTelegramStartToken(manageToken('ckabc123def456ghi789jkl0m', ENV), ENV)).toBeNull();
    expect(verifyManageToken(t, ENV)).toBeNull();
    expect(verifyTelegramStartToken(t, { ...ENV, BOOKING_TOKEN_SECRET: 'another-secret-0123456789' })).toBeNull();
    expect(verifyTelegramStartToken(t, {})).toBeNull();
  });

  it('builds the t.me link only when TELEGRAM_BOT_USERNAME is a valid bot name', () => {
    expect(telegramStartUrl('bk00000001', ENV)).toMatch(/^https:\/\/t\.me\/VisaRoadsBot\?start=bk00000001-[A-Za-z0-9_-]{22}$/);
    expect(telegramStartUrl('bk00000001', { ...ENV, TELEGRAM_BOT_USERNAME: undefined })).toBeNull();
    expect(telegramStartUrl('bk00000001', { ...ENV, TELEGRAM_BOT_USERNAME: 'bad name!' })).toBeNull();
  });

  it('the confirmation carries the Telegram link only when the bot is configured, and the Meet link is stored', async () => {
    const { confirmation, row } = await booked();
    expect(confirmation.telegramUrl).toMatch(/^https:\/\/t\.me\/VisaRoadsBot\?start=/);
    expect(row.meetUrl).toMatch(/^https:\/\/meet\.google\.com\//);
    const off = await booked({ ...ENV, TELEGRAM_BOT_USERNAME: undefined });
    expect(off.confirmation.telegramUrl).toBeNull();
  });
});

describe('POST /api/telegram/booking-webhook', () => {
  it('accepts only the configured secret header', () => {
    expect(webhookAuthorised('s3cret-value-123', { TELEGRAM_WEBHOOK_SECRET: 's3cret-value-123' })).toBe(true);
    expect(webhookAuthorised('wrong', { TELEGRAM_WEBHOOK_SECRET: 's3cret-value-123' })).toBe(false);
    expect(webhookAuthorised(null, { TELEGRAM_WEBHOOK_SECRET: 's3cret-value-123' })).toBe(false);
    expect(webhookAuthorised('', {})).toBe(false);
  });

  it('/start <token> links the chat and replies in Persian with the time, Meet link, prepare list, manage link and contacts', async () => {
    const { store, row } = await booked();
    const { send, deps } = tg(store);
    const c = chat();
    expect(await handleTelegramUpdate(start(c, `/start ${telegramStartToken(row.id, ENV)}`), deps)).toBe('linked');
    expect(row.telegramChatId).toBe(String(c));
    expect(row.telegramLinkedAt).toEqual(NOW);
    expect(send).toHaveBeenCalledOnce();
    const [to, text] = send.mock.calls[0];
    expect(to).toBe(String(c));
    expect(text).toContain('۱۷:۳۰'); // 14:00Z in Tehran
    expect(text).toContain(row.meetUrl);
    expect(text).toContain('https://visaroads.com/fa/book-meeting#manage=');
    expect(text).toContain('@startupvisamentor');
    expect(text).toContain('wa.me/14372860787');
    expect(text).toContain('فنلاند');
    expect(text).not.toContain('sara');
  });

  it('is idempotent: a repeated update does nothing, a repeated /start re-sends without relinking', async () => {
    const { store, row } = await booked();
    const { send, deps } = tg(store);
    const c = chat();
    const u = start(c, `/start ${telegramStartToken(row.id, ENV)}`);
    expect(await handleTelegramUpdate(u, deps)).toBe('linked');
    expect(await handleTelegramUpdate(u, deps)).toBe('duplicate');
    expect(send).toHaveBeenCalledOnce();
    expect(await handleTelegramUpdate(start(c, `/start ${telegramStartToken(row.id, ENV)}`), deps)).toBe('linked');
    expect(send).toHaveBeenCalledTimes(2);
    expect(row.telegramChatId).toBe(String(c));
  });

  it('a second Telegram account cannot take over a linked booking', async () => {
    const { store, row } = await booked();
    const { send, deps } = tg(store);
    const a = chat();
    const b = chat();
    await handleTelegramUpdate(start(a, `/start ${telegramStartToken(row.id, ENV)}`), deps);
    expect(await handleTelegramUpdate(start(b, `/start ${telegramStartToken(row.id, ENV)}`), deps)).toBe('foreign');
    expect(row.telegramChatId).toBe(String(a));
    expect(send.mock.calls[1][1]).not.toContain(row.meetUrl);
  });

  it('answers anything else politely, links nothing, and ignores groups', async () => {
    const { store, row } = await booked();
    const { send, deps } = tg(store);
    expect(await handleTelegramUpdate(start(chat(), '/start not-a-token'), deps)).toBe('other');
    expect(await handleTelegramUpdate(start(chat(), 'سلام'), deps)).toBe('other');
    expect(await handleTelegramUpdate(start(chat(), `/start ${telegramStartToken(row.id, ENV)}`, 'group'), deps)).toBe('ignored');
    expect(await handleTelegramUpdate({ update_id: updateId++ }, deps)).toBe('ignored');
    expect(await handleTelegramUpdate('garbage', deps)).toBe('ignored');
    expect(row.telegramChatId).toBeNull();
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0][1]).toContain('@startupvisamentor');
  });

  it('a cancelled booking is not linked', async () => {
    const { store, row, deps: bookingDeps } = await booked();
    await cancelBooking(manageToken(row.id, ENV), { ip: ip() }, bookingDeps);
    const { send, deps } = tg(store);
    expect(await handleTelegramUpdate(start(chat(), `/start ${telegramStartToken(row.id, ENV)}`), deps)).toBe('inactive');
    expect(row.telegramChatId).toBeNull();
    expect(send).toHaveBeenCalledOnce();
  });

  it('rate-limits one chat', async () => {
    const { store } = await booked();
    const { send, deps } = tg(store);
    const c = chat();
    const out = [];
    for (let i = 0; i < 12; i++) out.push(await handleTelegramUpdate(start(c, 'hi'), deps));
    expect(out.filter((x) => x === 'rate').length).toBeGreaterThan(0);
    expect(send.mock.calls.length).toBeLessThan(12);
  });
});

describe('reminders', () => {
  async function linked() {
    const { store, row, deps: bookingDeps } = await booked();
    const c = chat();
    await handleTelegramUpdate(start(c, `/start ${telegramStartToken(row.id, ENV)}`), tg(store).deps);
    return { store, row, bookingDeps, c };
  }

  it('sends the 24-hour reminder once, then the 1-hour reminder once', async () => {
    const { store, row, c } = await linked();
    const day = tg(store, new Date(START - 23 * 3_600_000 - 55 * 60_000));
    expect(await sendDueReminders(day.deps)).toEqual({ sent24: 1, sent1: 0, failed: 0 });
    expect(day.send).toHaveBeenCalledWith(String(c), expect.stringContaining(row.meetUrl as string));
    expect(day.send.mock.calls[0][1]).toContain('۱۷:۳۰');
    expect(await sendDueReminders(day.deps)).toEqual({ sent24: 0, sent1: 0, failed: 0 });
    const hour = tg(store, new Date(START - 55 * 60_000));
    expect(await sendDueReminders(hour.deps)).toEqual({ sent24: 0, sent1: 1, failed: 0 });
    expect(await sendDueReminders(hour.deps)).toEqual({ sent24: 0, sent1: 0, failed: 0 });
    expect(row.reminder24SentAt).not.toBeNull();
    expect(row.reminder1SentAt).not.toBeNull();
  });

  it('skips the 24-hour reminder when the 1-hour one is due, and skips cancelled or unlinked bookings', async () => {
    const { store, row } = await linked();
    const hour = tg(store, new Date(START - 30 * 60_000));
    expect(await sendDueReminders(hour.deps)).toEqual({ sent24: 0, sent1: 1, failed: 0 });
    expect(row.reminder24SentAt).not.toBeNull();

    const other = await linked();
    other.row.status = 'CANCELLED';
    const unlinked = await booked();
    for (const s of [other.store, unlinked.store]) {
      const r = tg(s, new Date(START - 30 * 60_000));
      expect(await sendDueReminders(r.deps)).toEqual({ sent24: 0, sent1: 0, failed: 0 });
      expect(r.send).not.toHaveBeenCalled();
    }
  });

  it('a send that failed for a passing reason is retried on the next run; a blocked bot is not', async () => {
    const { store, row } = await linked();
    const at = new Date(START - 20 * 3_600_000);
    const flaky = tg(store, at);
    flaky.send.mockResolvedValueOnce({ ok: false, retry: true, code: 'http-502' });
    expect(await sendDueReminders(flaky.deps)).toEqual({ sent24: 0, sent1: 0, failed: 1 });
    expect(row.reminder24SentAt).toBeNull();
    expect(await sendDueReminders(flaky.deps)).toEqual({ sent24: 1, sent1: 0, failed: 0 });

    const blocked = tg(store, new Date(START - 40 * 60_000));
    blocked.send.mockResolvedValueOnce({ ok: false, retry: false, code: 'http-403' });
    expect(await sendDueReminders(blocked.deps)).toEqual({ sent24: 0, sent1: 0, failed: 1 });
    expect(row.reminder1SentAt).not.toBeNull();
  });
});

describe('notices', () => {
  it('the team notice has both times, route, stage, first name, the Meet link and the admin link, and no contact data', async () => {
    const { row } = await booked();
    const text = teamNotice(row, 'booked', 'https://visaroads.com');
    expect(text).toContain('تورنتو');
    expect(text).toContain('Asia/Tehran');
    expect(text).toContain('سارا');
    expect(text).toContain('فنلاند');
    expect(text).toContain(row.meetUrl);
    expect(text).toContain(`https://visaroads.com/en/admin/bookings#${row.ref}`);
    for (const secret of [row.email, '+989121234567', 'sara_a', 'احمدی']) expect(text).not.toContain(secret);
  });

  it('the guest cancel message and the prepare list are Persian and route-aware', async () => {
    const { row } = await booked();
    const text = guestCancelledText(row, 'https://visaroads.com');
    expect(text).toContain(row.ref);
    expect(text).toContain('https://visaroads.com/fa/book-meeting');
    expect(prepareList({ ...row, route: 'finland' } as BookingRow).join('\n')).toContain('فنلاند');
    expect(prepareList({ ...row, route: 'unsure' } as BookingRow).join('\n')).not.toContain('undefined');
  });

  it('the live notifier tells a linked guest on Telegram when the booking is cancelled', async () => {
    const { liveNotifier } = await import('../notify');
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('TELEGRAM_BOT_TOKEN', 'test-token');
    vi.stubEnv('TELEGRAM_CHAT_ID', '-100123');
    try {
      const { row } = await booked();
      row.telegramChatId = '4242';
      row.status = 'CANCELLED';
      await liveNotifier.cancelled(row);
      const chats = fetchMock.mock.calls.map((c) => JSON.parse(String((c as unknown as [string, RequestInit])[1].body)).chat_id);
      expect(chats).toEqual(expect.arrayContaining(['-100123', '4242']));
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });
});

describe('guestSender token', () => {
  it('uses the booking bot when BOOKING_TELEGRAM_BOT_TOKEN is set, else the shared bot', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (u: string) => { urls.push(String(u)); return new Response('{}', { status: 200 }); }));
    try {
      await guestSender({ NODE_ENV: 'production', TELEGRAM_BOT_TOKEN: 'shared', BOOKING_TELEGRAM_BOT_TOKEN: 'booking' })('1', 'x');
      await guestSender({ NODE_ENV: 'production', TELEGRAM_BOT_TOKEN: 'shared' })('1', 'x');
    } finally {
      vi.unstubAllGlobals();
    }
    expect(urls).toEqual(['https://api.telegram.org/botbooking/sendMessage', 'https://api.telegram.org/botshared/sendMessage']);
  });
});
