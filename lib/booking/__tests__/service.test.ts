import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES, bookingMode, readRules } from '../config';
import { mockAdapter, type MockCalendar } from '../calendar';
import { memoryStore } from '../store';
import { availableSlots, cancelBooking, clearSlotCache, createBooking, isClosedToday, purgeExpired, reconcilePending, viewBooking, type Deps } from '../service';
import { REFERENCE_RE, manageToken, newReference, verifyManageToken } from '../token';
import { teamNotice } from '../notify';
import { buildIcs } from '../ics';

const ENV = { BOOKING_TOKEN_SECRET: 'test-secret-0123456789abcdef', NODE_ENV: 'test' };
const NOW = new Date('2026-12-14T12:00:00Z'); // Monday 07:00 Toronto
const SLOT = '2026-12-16T14:00:00.000Z'; // Wednesday 09:00 Toronto

let ipN = 0;
const ip = () => `10.0.0.${++ipN}`;

function setup() {
  const calendar = mockAdapter();
  const store = memoryStore();
  const notify = { booked: vi.fn(async () => {}), cancelled: vi.fn(async () => {}) };
  const deps: Deps = { calendar, store, rules: { ...DEFAULT_RULES }, siteUrl: 'https://visaroads.com', now: () => NOW, notify, env: ENV };
  return { calendar: calendar as MockCalendar, store, notify, deps };
}

const request = (over: Record<string, unknown> = {}) => ({
  intake: { route: 'finland', stage: 'mvp', horizon: 'medium', note: '' },
  details: { name: 'سارا احمدی', email: 'Sara@Example.com', phone: '+۹۸ ۹۱۲ ۱۲۳ ۴۵۶۷', whatsappSame: true, whatsapp: '', telegram: '@sara_a', consent: true },
  start: SLOT,
  tz: 'Asia/Tehran',
  idempotencyKey: `key-${Math.random().toString(36).slice(2)}-abcdefgh`,
  website: '',
  ...over,
});

beforeEach(() => clearSlotCache());

describe('createBooking', () => {
  it('books an offered slot: event made with the guest, row confirmed, team told', async () => {
    const { deps, calendar, store, notify } = setup();
    const r = await createBooking(request(), { ip: ip() }, deps);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.booking.ref).toMatch(REFERENCE_RE);
    expect(r.booking.start).toBe(SLOT);
    expect(r.booking.manageUrl).toMatch(/^https:\/\/visaroads\.com\/fa\/book-meeting#manage=/);
    const [event] = [...calendar.events.values()];
    expect(event.guestEmail).toBe('sara@example.com');
    expect(event.description).not.toContain('+98'); // nothing personal beyond the guest
    const [row] = [...store.rows.values()];
    expect(row.status).toBe('CONFIRMED');
    expect(row.phone).toBe('+989121234567');
    expect(row.whatsapp).toBe('+989121234567');
    expect(row.telegram).toBe('sara_a');
    expect(notify.booked).toHaveBeenCalledOnce();
  });

  it('never double-books: a second request for the same slot is taken', async () => {
    const { deps } = setup();
    expect((await createBooking(request(), { ip: ip() }, deps)).ok).toBe(true);
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'taken' });
  });

  it('never double-books under a race: two at once, one wins', async () => {
    const { deps, calendar } = setup();
    const [a, b] = await Promise.all([createBooking(request(), { ip: ip() }, deps), createBooking(request(), { ip: ip() }, deps)]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    expect([...calendar.events.values()].filter((e) => !e.cancelled)).toHaveLength(1);
  });

  it('is idempotent: the same key twice returns the same booking and one event', async () => {
    const { deps, calendar } = setup();
    const req = request();
    const a = await createBooking(req, { ip: ip() }, deps);
    const b = await createBooking(req, { ip: ip() }, deps);
    expect(a.ok && b.ok && a.booking.ref === b.booking.ref).toBe(true);
    expect(calendar.events.size).toBe(1);
  });

  it('reports taken when Google filled the slot after the list was shown', async () => {
    const { deps, calendar } = setup();
    await availableSlots(deps); // the visitor saw the slot (cached)
    calendar.busy.push({ start: Date.parse(SLOT), end: Date.parse(SLOT) + 3_600_000 });
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'taken' });
    expect(calendar.events.size).toBe(0);
  });

  it('rejects past, off-grid and out-of-window times (never trusts the client)', async () => {
    const { deps } = setup();
    for (const start of ['2026-12-10T14:00:00.000Z', '2026-12-16T14:17:00.000Z', '2026-12-19T15:00:00.000Z', '2027-03-01T14:00:00.000Z', '2026-12-14T15:00:00.000Z']) {
      const r = await createBooking(request({ start }), { ip: ip() }, deps);
      expect(r, start).toEqual({ ok: false, code: 'invalid', fields: { start: 'start' } });
    }
  });

  it('validates every field and names the bad ones', async () => {
    const { deps } = setup();
    const r = await createBooking(
      request({ details: { name: 'x', email: 'nope', phone: '0912', whatsappSame: false, whatsapp: '12', telegram: '@a', consent: false }, tz: 'Tehran' }),
      { ip: ip() },
      deps,
    );
    expect(r.ok).toBe(false);
    if (r.ok || r.code !== 'invalid') throw new Error('expected invalid');
    expect(r.fields).toMatchObject({ name: 'name', email: 'email', phone: 'phone', telegram: 'telegram', consent: 'consent', tz: 'tz' });
  });

  it('fails honestly when the calendar cannot create the event, and frees the slot', async () => {
    const { deps, calendar, store } = setup();
    calendar.failNext = 'create';
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
    const [row] = [...store.rows.values()];
    expect(row.status).toBe('FAILED');
    expect(row.slotLock).toBeNull();
    expect((await createBooking(request(), { ip: ip() }, deps)).ok).toBe(true);
  });

  it('fails when free/busy is down at confirm time', async () => {
    const { deps, calendar } = setup();
    calendar.failNext = 'freebusy';
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
  });

  it('drops honeypot submissions without booking', async () => {
    const { deps, calendar } = setup();
    expect(await createBooking(request({ website: 'http://spam' }), { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
    expect(calendar.events.size).toBe(0);
  });

  it('rate-limits one address to five attempts in ten minutes', async () => {
    const { deps } = setup();
    const same = ip();
    const codes = [];
    for (let i = 0; i < 6; i++) {
      const r = await createBooking(request({ details: { name: 'x' } }), { ip: same }, deps);
      codes.push(r.ok ? 'ok' : r.code);
    }
    expect(codes.slice(0, 5).every((c) => c === 'invalid')).toBe(true);
    expect(codes[5]).toBe('rate');
  });
});

describe('manage link: view and cancel', () => {
  it('cancels the Google event with the signed token, then the slot is free again', async () => {
    const { deps, calendar, notify } = setup();
    const r = await createBooking(request(), { ip: ip() }, deps);
    if (!r.ok) throw new Error('booking failed');
    const token = r.booking.manageUrl.split('#manage=')[1];
    const view = await viewBooking(token, deps);
    expect(view).toMatchObject({ ok: true, status: 'CONFIRMED', ref: r.booking.ref, firstName: 'سارا' });
    expect(await cancelBooking(token, { ip: ip() }, deps)).toBe('cancelled');
    expect([...calendar.events.values()][0].cancelled).toBe(true);
    expect(notify.cancelled).toHaveBeenCalledOnce();
    expect(await cancelBooking(token, { ip: ip() }, deps)).toBe('already');
    expect((await availableSlots(deps)).some((s) => s.start === SLOT)).toBe(true);
    expect((await createBooking(request(), { ip: ip() }, deps)).ok).toBe(true);
  });

  it('refuses a tampered or foreign token', async () => {
    const { deps } = setup();
    const r = await createBooking(request(), { ip: ip() }, deps);
    if (!r.ok) throw new Error('booking failed');
    const token = r.booking.manageUrl.split('#manage=')[1];
    expect(await cancelBooking(`${token}x`, { ip: ip() }, deps)).toBe('invalid');
    expect(await viewBooking(manageToken('bk00000001', { BOOKING_TOKEN_SECRET: 'another-secret-0123456789' }), deps)).toEqual({ ok: false, code: 'invalid' });
    expect(await viewBooking(r.booking.ref, deps)).toEqual({ ok: false, code: 'invalid' }); // the reference opens nothing
  });

  it('will not cancel a meeting that has started', async () => {
    const { deps } = setup();
    const r = await createBooking(request(), { ip: ip() }, deps);
    if (!r.ok) throw new Error('booking failed');
    const later = { ...deps, now: () => new Date('2026-12-16T14:30:00Z') };
    expect(await cancelBooking(r.booking.manageUrl.split('#manage=')[1], { ip: ip() }, later)).toBe('past');
  });
});

describe('tokens and references', () => {
  it('signs and verifies; fails closed without a key', () => {
    const t = manageToken('bk00000042', ENV);
    expect(verifyManageToken(t, ENV)).toBe('bk00000042');
    expect(verifyManageToken(t.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A')), ENV)).toBeNull();
    expect(verifyManageToken('a.b.c', ENV)).toBeNull();
    expect(verifyManageToken(t, {})).toBeNull();
    expect(() => manageToken('bk1', {})).toThrow();
  });

  it('makes unguessable references in a readable alphabet', () => {
    const refs = new Set(Array.from({ length: 500 }, () => newReference()));
    expect(refs.size).toBeGreaterThan(495);
    for (const r of refs) expect(r).toMatch(REFERENCE_RE);
  });
});

describe('mode and rules', () => {
  it('never uses the real bridge outside production unless asked; off in production without it', () => {
    const bridge = { BOOKING_CALENDAR_URL: 'https://script.google.com/x/exec', BOOKING_CALENDAR_SECRET: 's', BOOKING_TOKEN_SECRET: 'booking-secret-0123456789', NEXT_PUBLIC_SITE_V2: '1' };
    expect(bookingMode({ ...bridge, NODE_ENV: 'production' })).toBe('bridge');
    expect(bookingMode({ ...bridge, NODE_ENV: 'development' })).toBe('mock');
    expect(bookingMode({ ...bridge, NODE_ENV: 'test' })).toBe('mock');
    expect(bookingMode({ ...bridge, NODE_ENV: 'development', BOOKING_ALLOW_BRIDGE_IN_DEV: '1' })).toBe('bridge');
    expect(bookingMode({ NODE_ENV: 'production' })).toBe('off');
    // v2 off: no own booking anywhere, dev included.
    expect(bookingMode({ ...bridge, NEXT_PUBLIC_SITE_V2: undefined, NODE_ENV: 'development' })).toBe('off');
    expect(bookingMode({ ...bridge, NEXT_PUBLIC_SITE_V2: '0', NODE_ENV: 'production' })).toBe('off');
    expect(bookingMode({ ...bridge, NODE_ENV: 'production', BOOKING_DISABLED: '1' })).toBe('off');
    // No key to sign cancel links: never take a booking (Google's frame instead).
    expect(bookingMode({ ...bridge, BOOKING_TOKEN_SECRET: '', NODE_ENV: 'production' })).toBe('off');
    expect(bookingMode({ ...bridge, BOOKING_TOKEN_SECRET: 'short', NODE_ENV: 'development' })).toBe('off');
    // No fallback to other site secrets (security review L3): booking runs in fallback mode instead.
    expect(bookingMode({ ...bridge, BOOKING_TOKEN_SECRET: undefined, JWT_SECRET: 'jwt-secret-0123456789', LINK_SIGNING_SECRET: 'link-secret-0123456789', NODE_ENV: 'production' })).toBe('off');
  });

  it('reads rules from env and keeps defaults for bad values', () => {
    const { closed, curated, days, ...rest } = readRules({ BOOKING_CURATED: '0' });
    expect({ ...rest, days }).toEqual(DEFAULT_RULES);
    expect(closed?.length).toBeGreaterThan(8);
    const r = readRules({ BOOKING_TZ: 'Europe/Helsinki', BOOKING_DAYS: 'sat,sun', BOOKING_HOURS: '10:00-14:30', BOOKING_SLOT_MIN: '45', BOOKING_BUFFER_MIN: 'x', BOOKING_MAX_DAYS: '999' });
    expect(r).toMatchObject({ zone: 'Europe/Helsinki', days: [0, 6], open: 600, close: 870, durationMin: 45, stepMin: 45, bufferMin: 15, maxDays: 21 });
    expect(readRules({ BOOKING_TZ: 'Nowhere/City', BOOKING_HOURS: '17:00-09:00' })).toMatchObject({ zone: 'America/Toronto', open: 540, close: 1020 });
  });
});

describe('what leaves the server', () => {
  it('the team notice carries everything the visitor entered (Farjad, 26 Dec 2026)', async () => {
    const { deps, store } = setup();
    await createBooking(request({ intake: { route: 'finland', stage: 'mvp', horizon: 'medium', note: 'passport X123' } }), { ip: ip() }, deps);
    const [row] = [...store.rows.values()];
    const text = teamNotice(row, 'booked');
    for (const field of ['sara@example.com', '+989121234567', 'sara_a', 'passport X123', 'احمدی']) expect(text).toContain(field);
    expect(text).toContain(row.ref);
    expect(text).toContain('فنلاند');
  });

  it('the .ics is UTC with escaped text and folded lines', () => {
    const ics = buildIcs(
      { ref: 'VR-7K3Q-92', start: SLOT, end: '2026-12-16T15:00:00.000Z', title: 'جلسه, VisaRoads; test', description: 'line1\nline2', url: 'https://visaroads.com/fa/book-meeting' },
      new Date('2026-12-14T12:00:00Z'),
    );
    expect(ics).toContain('DTSTART:20261216T140000Z');
    expect(ics).toContain('SUMMARY:جلسه\\, VisaRoads\\; test');
    expect(ics).toContain('DESCRIPTION:line1\\nline2');
    expect(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
  });
});

describe('abuse limits (security review H1)', () => {
  const at = (h: number) => `2026-12-16T${String(h).padStart(2, '0')}:00:00.000Z`; // Wednesday, 09:00 Toronto = 14:00Z
  const as = (n: number, over: Record<string, unknown> = {}) =>
    request({ start: at(14 + 2 * n), details: { ...request().details, email: `p${n}@example.com` }, ...over });

  it('one IP: at most BOOKING_MAX_PER_IP_DAY bookings in 24 hours, held in the database', async () => {
    const { deps, store } = setup();
    deps.env = { ...ENV, BOOKING_MAX_PER_IP_DAY: '2' };
    const same = '198.51.100.20';
    expect((await createBooking(as(0), { ip: same }, deps)).ok).toBe(true);
    expect((await createBooking(as(1), { ip: same }, deps)).ok).toBe(true);
    expect(await createBooking(as(2), { ip: same }, deps)).toEqual({ ok: false, code: 'rate' });
    // Another IP is not affected; a cancelled booking still counts for the first.
    expect((await createBooking(as(2), { ip: '198.51.100.21' }, deps)).ok).toBe(true);
    expect([...store.rows.values()].filter((r) => r.status === 'CONFIRMED')).toHaveLength(3);
  });
});

describe('upcoming bookings per email (security review H1c)', () => {
  const at = (h: number, email = 'sara@example.com') => request({ start: `2026-12-16T${h}:00:00.000Z`, details: { ...request().details, email } });

  it('one email may hold several upcoming sessions, up to BOOKING_MAX_PER_EMAIL (any case)', async () => {
    const { deps } = setup();
    deps.env = { ...ENV, BOOKING_MAX_PER_EMAIL: '2' };
    expect((await createBooking(at(14), { ip: ip() }, deps)).ok).toBe(true);
    expect((await createBooking(at(16, 'SARA@example.COM '), { ip: ip() }, deps)).ok).toBe(true);
    expect(await createBooking(at(18), { ip: ip() }, deps)).toEqual({ ok: false, code: 'exists' });
  });

  it('defaults to 3 upcoming sessions per email', async () => {
    const { deps } = setup();
    for (const h of [14, 16, 18]) expect((await createBooking(at(h), { ip: ip() }, deps)).ok).toBe(true);
    expect(await createBooking(at(20), { ip: ip() }, deps)).toEqual({ ok: false, code: 'exists' });
  });

  it('after a cancel the email can book again', async () => {
    const { deps } = setup();
    deps.env = { ...ENV, BOOKING_MAX_PER_EMAIL: '1' };
    const first = await createBooking(at(14), { ip: ip() }, deps);
    if (!first.ok) throw new Error('first booking failed');
    const token = first.booking.manageUrl.split('#manage=')[1];
    expect(await cancelBooking(token, { ip: ip() }, deps)).toBe('cancelled');
    expect((await createBooking(at(16), { ip: ip() }, deps)).ok).toBe(true);
  });

  it('racing requests for one email at the cap: only the cap is booked', async () => {
    const { deps, calendar } = setup();
    deps.env = { ...ENV, BOOKING_MAX_PER_EMAIL: '1' };
    const [a, b] = await Promise.all([createBooking(at(14), { ip: ip() }, deps), createBooking(at(16), { ip: ip() }, deps)]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    expect([...calendar.events.values()].filter((e) => !e.cancelled)).toHaveLength(1);
  });
});

describe('site-wide daily cap (security review H1d)', () => {
  it('past BOOKING_DAILY_CAP new bookings in 24 hours, create answers closed and the slot list says so', async () => {
    const { deps } = setup();
    deps.env = { ...ENV, BOOKING_DAILY_CAP: '2' };
    const at = (h: number, n: number) => request({ start: `2026-12-16T${h}:00:00.000Z`, details: { ...request().details, email: `cap${n}@example.com` } });
    expect(await isClosedToday(deps)).toBe(false);
    expect((await createBooking(at(14, 1), { ip: ip() }, deps)).ok).toBe(true);
    expect((await createBooking(at(16, 2), { ip: ip() }, deps)).ok).toBe(true);
    expect(await isClosedToday(deps)).toBe(true);
    expect(await createBooking(at(18, 3), { ip: ip() }, deps)).toEqual({ ok: false, code: 'closed' });
  });
});

describe('names (security review H1e)', () => {
  it('accepts Persian and Latin names', async () => {
    const { isPersonName } = await import('../schema');
    for (const ok of ['سارا احمدی', 'محمدرضا میر‌حسینی', 'Sara O’Neil', "Anne-Marie d'Arc", 'J. R. Smith', 'Élodie Brontë', 'زهرا'])
      expect([ok, isPersonName(ok)]).toEqual([ok, true]);
  });

  it('rejects addresses, @, digits, links, symbols and long input', async () => {
    const { isPersonName } = await import('../schema');
    for (const bad of ['a', 'sara@example.com', 'visit evil.com now', 'www sara', 'https sara', 'سارا ۱۲۳', 'Sara 2', 'Sara <b>', 'Click: here', 'سارا، احمدی', 'Сергей', 'x'.repeat(81)])
      expect([bad, isPersonName(bad)]).toEqual([bad, false]);
  });

  it('refuses a URL-like name at booking; Google gets the first and last word only', async () => {
    const { deps, calendar } = setup();
    const bad = request({ details: { ...request().details, name: 'Free money at evil.com' } });
    const r = await createBooking(bad, { ip: ip() }, deps);
    expect(r).toMatchObject({ ok: false, code: 'invalid', fields: { name: 'name' } });
    const ok = await createBooking(request({ details: { ...request().details, name: '  سارا   بانو   احمدی ' } }), { ip: ip() }, deps);
    expect(ok.ok).toBe(true);
    const [event] = [...calendar.events.values()];
    expect(event.guestName).toBe('سارا احمدی');
    expect(event.title).not.toContain('سارا');
    expect(event.description).not.toContain('سارا');
  });
});

describe('lost calendar answers (security review M2)', () => {
  it('asks again with the same requestId: one event, confirmed', async () => {
    const { deps, calendar, store } = setup();
    calendar.loseNextAnswer = true;
    const r = await createBooking(request(), { ip: ip() }, deps);
    expect(r.ok).toBe(true);
    expect(calendar.events.size).toBe(1);
    expect([...store.rows.values()][0].status).toBe('CONFIRMED');
  });

  it('still unknown: the row stays PENDING and holds the slot; a retry with the same key settles it', async () => {
    const { deps, calendar, store } = setup();
    const req = request();
    let calls = 0;
    const real = calendar.createEvent.bind(calendar);
    calendar.createEvent = async (input) => {
      calls++;
      if (calls <= 2) {
        await real(input);
        return { status: 'unknown', error: 'timeout' };
      }
      return real(input);
    };
    expect(await createBooking(req, { ip: ip() }, deps)).toEqual({ ok: false, code: 'pending' });
    const [row] = [...store.rows.values()];
    expect(row.status).toBe('PENDING');
    expect(row.slotLock).not.toBeNull();
    // The slot is not offered to anyone else meanwhile.
    expect(await createBooking(request({ details: { ...request().details, email: 'other@example.com' } }), { ip: ip() }, deps)).toEqual({ ok: false, code: 'taken' });
    const again = await createBooking(req, { ip: ip() }, deps);
    expect(again.ok).toBe(true);
    expect([...calendar.events.values()].filter((e) => !e.cancelled)).toHaveLength(1);
  });

  it('the reconciler confirms rows whose event exists and frees the rest', async () => {
    const { deps, calendar, store } = setup();
    calendar.createEvent = async () => ({ status: 'unknown', error: 'timeout' });
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'pending' });
    expect(await createBooking(request({ start: '2026-12-16T18:00:00.000Z', details: { ...request().details, email: 'b@example.com' } }), { ip: ip() }, deps)).toEqual({ ok: false, code: 'pending' });
    const [a, b] = [...store.rows.values()];
    // Google did make the first one.
    calendar.events.set('evA', { start: a.startsAt, end: a.endsAt, title: '', description: '', guestEmail: a.email, guestName: '', requestId: a.idempotencyKey, id: 'evA', cancelled: false });
    for (const r of [a, b]) r.createdAt = new Date(NOW.getTime() - 10 * 60_000);
    expect(await reconcilePending(deps)).toEqual({ confirmed: 1, failed: 1, left: 0 });
    expect(a.status).toBe('CONFIRMED');
    expect(a.googleEventId).toBe('evA');
    expect(b.status).toBe('FAILED');
    expect(b.slotLock).toBeNull();
  });
});

describe('retention purge (security review M1)', () => {
  it('deletes the Google event before the row; a failed delete keeps the row for the next run', async () => {
    const { deps, calendar, store } = setup();
    const a = await createBooking(request(), { ip: ip() }, deps);
    const b = await createBooking(request({ start: '2026-12-16T18:00:00.000Z', details: { ...request().details, email: 'b@example.com' } }), { ip: ip() }, deps);
    expect(a.ok && b.ok).toBe(true);
    const later = new Date('2028-06-01T00:00:00Z');
    calendar.failNext = 'purge';
    const first = await purgeExpired({ store, calendar, now: () => later });
    expect(first).toEqual({ deleted: 1, kept: 1 });
    expect(calendar.events.size).toBe(1);
    expect(store.rows.size).toBe(1);
    expect(await purgeExpired({ store, calendar, now: () => later })).toEqual({ deleted: 1, kept: 0 });
    expect(calendar.events.size).toBe(0);
    expect(store.rows.size).toBe(0);
  });

  it('without a calendar, rows that still own an event wait', async () => {
    const { deps, store } = setup();
    expect((await createBooking(request(), { ip: ip() }, deps)).ok).toBe(true);
    expect(await purgeExpired({ store, calendar: null, now: () => new Date('2028-06-01T00:00:00Z') })).toEqual({ deleted: 0, kept: 1 });
  });
});

describe('consent text (security review M3)', () => {
  it('names every service that receives visitor data', async () => {
    const { flow } = await import('@/content/fa/booking');
    const text = flow.details.privacy(12);
    for (const who of ['گوگل', 'تلگرام', 'Resend']) expect(text).toContain(who);
  });
});

describe('error codes only (security review L2)', () => {
  it('a calendar failure is stored and logged as a code, never its text', async () => {
    const { deps, calendar, store } = setup();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    calendar.createEvent = async () => ({ status: 'failed', error: 'Invalid attendee sara@example.com' });
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
    const [row] = [...store.rows.values()];
    expect(row.error).toBe('calendar-failed');
    expect(JSON.stringify(spy.mock.calls)).not.toContain('sara@example.com');
    spy.mockRestore();
  });

  it('errorCode keeps codes and names, drops messages', async () => {
    const { errorCode, BridgeError } = await import('../calendar');
    expect(errorCode(new BridgeError('timeout', false))).toBe('timeout');
    expect(errorCode(Object.assign(new Error('Unique constraint on sara@example.com'), { code: 'P2002' }))).toBe('P2002');
    expect(errorCode(new TypeError('fetch failed for sara@example.com'))).toBe('TypeError');
    expect(errorCode('sara@example.com')).toBe('error');
  });
});

describe('slot step (security review L4)', () => {
  it('a step shorter than the meeting is raised to the meeting length (slots never overlap)', () => {
    expect(readRules({ BOOKING_SLOT_MIN: '60', BOOKING_STEP_MIN: '30' }).stepMin).toBe(60);
    expect(readRules({ BOOKING_SLOT_MIN: '30', BOOKING_STEP_MIN: '45' }).stepMin).toBe(45);
    expect(readRules({ BOOKING_SLOT_MIN: '45' }).stepMin).toBe(45);
  });
});

describe('retry after a failure (design QA blocker 1)', () => {
  it('the same key answers the old failure; a new key books', async () => {
    const { deps, calendar } = setup();
    const req = request();
    calendar.failNext = 'create';
    expect(await createBooking(req, { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
    expect(await createBooking(req, { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
    expect((await createBooking({ ...req, idempotencyKey: `${req.idempotencyKey}-2` }, { ip: ip() }, deps)).ok).toBe(true);
  });
});

describe('store failure after the event exists (design QA blocker 2)', () => {
  it('cancels the event, marks the row failed, answers failed', async () => {
    const { deps, calendar, store } = setup();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const realUpdate = store.update.bind(store);
    store.update = async (id, patch) => {
      if (patch.status === 'CONFIRMED') throw Object.assign(new Error('db down'), { code: 'P1001' });
      return realUpdate(id, patch);
    };
    expect(await createBooking(request(), { ip: ip() }, deps)).toEqual({ ok: false, code: 'failed' });
    expect([...calendar.events.values()].every((e) => e.cancelled)).toBe(true);
    const [row] = [...store.rows.values()];
    expect(row.status).toBe('FAILED');
    expect(row.slotLock).toBeNull();
    spy.mockRestore();
  });

  it('mock event ids are unique random ids', () => {
    const a = mockAdapter();
    return Promise.all([0, 1].map((i) => a.createEvent({ start: new Date(Date.UTC(2027, 0, 4, 14 + 2 * i)), end: new Date(Date.UTC(2027, 0, 4, 15 + 2 * i)), title: '', description: '', guestEmail: 'a@b.co', guestName: '', requestId: `req-${i}-0123456789abcdef` }))).then(([x, y]) => {
      expect(x.status === 'created' && y.status === 'created' && x.eventId !== y.eventId && /^mock[0-9a-f]{32}$/.test(x.eventId)).toBe(true);
    });
  });
});

describe('details errors together (design QA 3)', () => {
  it('a bad WhatsApp number is reported with the other field errors, not after them', async () => {
    const { detailsErrors } = await import('../schema');
    const e = detailsErrors({ name: '', email: 'x', phone: '+98 912 123 4567', whatsappSame: false, whatsapp: '12', telegram: '', consent: false });
    expect(e).toMatchObject({ name: 'name', email: 'email', whatsapp: 'whatsapp', consent: 'consent' });
    expect(detailsErrors({ name: 'سارا احمدی', email: 'a@b.co', phone: '+98 912 123 4567', whatsappSame: true, whatsapp: '', telegram: '', consent: true })).toEqual({});
  });
});
