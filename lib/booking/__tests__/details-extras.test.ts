// The 15 Dec 2026 additions to the details step: throwaway-email refusal,
// the DNS mail check, the country-code phone, companions (≤ 5) and the
// team guests from BOOKING_TEAM_GUESTS on the calendar event.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES, teamGuests } from '../config';
import { mockAdapter, type MockCalendar } from '../calendar';
import { memoryStore } from '../store';
import { clearSlotCache, createBooking, type Deps } from '../service';
import { detailsErrors } from '../schema';
import { emailTypoSuggestion, isDisposableEmail } from '../email-check';
import { domainReceivesMail } from '../email-mx';
import { dialOptions, joinPhone, splitPhone } from '../dial-codes';

const NOW = new Date('2026-12-14T12:00:00Z');
const SLOT = '2026-12-16T14:00:00.000Z';
let n = 0;

function setup(env: Record<string, string> = {}, mailCheck?: (e: string) => Promise<boolean>) {
  const calendar = mockAdapter();
  const deps: Deps = {
    calendar,
    store: memoryStore(),
    rules: { ...DEFAULT_RULES },
    siteUrl: 'https://visaroads.com',
    now: () => NOW,
    notify: { booked: vi.fn(async () => {}), cancelled: vi.fn(async () => {}) },
    env: { BOOKING_TOKEN_SECRET: 'test-secret-0123456789abcdef', NODE_ENV: 'test', ...env },
    mailCheck,
  };
  return { calendar: calendar as MockCalendar, deps };
}

const details = (over: Record<string, unknown> = {}) => ({ name: 'سارا احمدی', email: 'sara@gmail.com', phone: '+989121234567', whatsappSame: true, whatsapp: '', telegram: 'sara_a', guests: [] as string[], consent: true, ...over });
const request = (d: Record<string, unknown> = {}) => ({
  intake: { route: 'finland', stage: 'mvp', horizon: 'medium', note: '' },
  details: details(d),
  start: SLOT,
  tz: 'Asia/Tehran',
  idempotencyKey: `key-${++n}-abcdefghijklmnop`,
  website: '',
});
const ip = () => `10.1.0.${++n}`;

beforeEach(() => clearSlotCache());

describe('email checks', () => {
  it('refuses throwaway inboxes and their subdomains', () => {
    expect(isDisposableEmail('a@mailinator.com')).toBe(true);
    expect(isDisposableEmail('a@x.yopmail.com')).toBe(true);
    expect(isDisposableEmail('a@gmail.com')).toBe(false);
    expect(detailsErrors(details({ email: 'a@10minutemail.com' }))).toEqual({ email: 'emailFake' });
  });

  it('suggests the provider for a near-miss domain only', () => {
    expect(emailTypoSuggestion('sara@gmial.com')).toBe('sara@gmail.com');
    expect(emailTypoSuggestion('sara@yaho.com')).toBe('sara@yahoo.com');
    expect(emailTypoSuggestion('sara@gmail.com')).toBeNull();
    expect(emailTypoSuggestion('sara@visaroads.com')).toBeNull();
  });

  it('DNS: no domain or a null MX is refused; resolver trouble lets the booking through', async () => {
    const nx = Object.assign(new Error('x'), { code: 'ENOTFOUND' });
    const none = { resolveMx: async () => Promise.reject(nx), resolve4: async () => Promise.reject(nx), resolve6: async () => Promise.reject(nx) };
    expect(await domainReceivesMail('a@nope-nx-1.test', none as never)).toBe(false);
    const nullMx = { resolveMx: async () => [{ exchange: '.', priority: 0 }], resolve4: async () => [], resolve6: async () => [] };
    expect(await domainReceivesMail('a@nullmx-1.test', nullMx as never)).toBe(false);
    const down = Object.assign(new Error('x'), { code: 'ESERVFAIL' });
    const broken = { resolveMx: async () => Promise.reject(down), resolve4: async () => [], resolve6: async () => [] };
    expect(await domainReceivesMail('a@down-1.test', broken as never)).toBe(true);
    const ok = { resolveMx: async () => [{ exchange: 'mx.ok-1.test', priority: 10 }], resolve4: async () => [], resolve6: async () => [] };
    expect(await domainReceivesMail('a@ok-1.test', ok as never)).toBe(true);
  });

  it('createBooking stops a domain that takes no mail before anything is stored', async () => {
    const { deps, calendar } = setup({}, async (e) => !e.endsWith('@deadmail.com'));
    expect(await createBooking(request({ email: 'sara@deadmail.com' }), { ip: ip() }, deps)).toEqual({ ok: false, code: 'invalid', fields: { email: 'emailFake' } });
    expect(calendar.events.size).toBe(0);
  });
});

describe('phone with a country picker', () => {
  it('lists Iran first, then Canada', () => {
    const list = dialOptions();
    expect(list[0]).toMatchObject({ iso: 'IR', code: '98' });
    expect(list[1].iso).toBe('CA');
    expect(new Set(list.map((o) => o.iso)).size).toBe(list.length);
  });

  it('joins and splits E.164, dropping the national 0 and reading Persian digits', () => {
    expect(joinPhone('IR', '۰۹۱۲ ۱۲۳ ۴۵۶۷')).toBe('+989121234567');
    expect(joinPhone('CA', '416 555 0199')).toBe('+14165550199');
    expect(joinPhone('IR', '+44 7700 900123')).toBe('+447700900123');
    expect(joinPhone('IR', '')).toBe('');
    expect(splitPhone('+989121234567')).toEqual({ iso: 'IR', local: '9121234567' });
    expect(splitPhone('+905321234567')).toEqual({ iso: 'TR', local: '5321234567' });
  });
});

describe('companions and team guests', () => {
  it('accepts up to five distinct, real emails other than the visitor', () => {
    expect(detailsErrors(details({ guests: ['ali@gmail.com', 'Reza@Outlook.com'] }))).toEqual({});
    expect(detailsErrors(details({ guests: ['a@gmail.com', 'b@gmail.com', 'c@gmail.com', 'd@gmail.com', 'e@gmail.com', 'f@gmail.com'] }))).toEqual({ guests: 'guests' });
    expect(detailsErrors(details({ guests: ['ali@gmail.com', 'ALI@gmail.com'] }))).toEqual({ guests: 'guests' });
    expect(detailsErrors(details({ guests: ['sara@gmail.com'] }))).toEqual({ guests: 'guests' });
    expect(detailsErrors(details({ guests: ['x@mailinator.com'] }))).toEqual({ guests: 'guests' });
    expect(detailsErrors(details({ guests: ['not-an-email'] }))).toEqual({ guests: 'guests' });
    // An empty row the visitor added and left blank is ignored.
    expect(detailsErrors(details({ guests: ['  '] }))).toEqual({});
  });

  it('teamGuests reads valid, distinct addresses from the environment only', () => {
    expect(teamGuests({})).toEqual([]);
    expect(teamGuests({ BOOKING_TEAM_GUESTS: ' a@team.test, bad, A@team.test ,b@team.test' })).toEqual(['a@team.test', 'b@team.test']);
  });

  it('the event invites the visitor, the companions, then the team; the row keeps the companions', async () => {
    const { deps, calendar } = setup({ BOOKING_TEAM_GUESTS: 'one@team.test,two@team.test' });
    const r = await createBooking(request({ guests: ['Ali@Gmail.com'] }), { ip: ip() }, deps);
    expect(r.ok).toBe(true);
    const [event] = [...calendar.events.values()];
    expect(event.guestEmail).toBe('sara@gmail.com');
    expect(event.extraGuests).toEqual(['ali@gmail.com', 'one@team.test', 'two@team.test']);
    const [row] = [...(deps.store as ReturnType<typeof memoryStore>).rows.values()];
    expect(row.guests).toBe('ali@gmail.com');
  });
});
