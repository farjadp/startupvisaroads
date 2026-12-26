import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES, IDEA_CONSENT_VERSION, ideaRules } from '../config';
import { mockAdapter, type MockCalendar } from '../calendar';
import { memoryStore } from '../store';
import { availableSlots, clearSlotCache, createBooking, type Deps } from '../service';
import { IDEA_COUNTRIES, ideaErrors, type IdeaDraft } from '../schema';
import { ideaPage } from '@/content/fa/idea-assessment';
import { ideaBooking } from '@/content/fa/idea-booking';
import { confirmationEmail, teamNotice } from '../notify';
import type { CodeRow } from '@/lib/idea/codes';
import { guestCancelledText, guestConfirmationText, guestReminderText } from '../telegram';

const ENV = { BOOKING_TOKEN_SECRET: 'test-secret-0123456789abcdef', NODE_ENV: 'test' };
const NOW = new Date('2026-12-14T12:00:00Z'); // Monday 07:00 Toronto. In the past: the memory store stamps rows with the real clock.
const at = (day: string, utc: string) => `2026-12-${day}T${utc}:00.000Z`; // Toronto is UTC-5
let n = 0;

function setup() {
  const calendar = mockAdapter() as MockCalendar;
  const store = memoryStore();
  const notify = { booked: vi.fn(async () => {}), cancelled: vi.fn(async () => {}) };
  const base = { calendar, store, siteUrl: 'https://visaroads.com', now: () => NOW, notify, env: ENV };
  const idea: Deps = { ...base, kind: 'idea', rules: ideaRules({}) };
  const consult: Deps = { ...base, rules: { ...DEFAULT_RULES } };
  return { calendar, store, idea, consult };
}

const IDEA: IdeaDraft = { stage: 'mvp', name: 'چوب‌یار', summary: 'برای نجارها برنامه‌ی برش چوب با دورریز کمتر می‌سازد.', country: 'denmark', team: '3', link: 'example.com', plan: 'idea-premium', code: '' };
const details = (email: string) => ({ name: 'سارا احمدی', email, phone: '+989121234567', whatsappSame: true, whatsapp: '', telegram: '', consent: true });
const request = (start: string, over: Record<string, unknown> = {}) => ({
  idea: IDEA,
  details: details(`team${++n}@example.com`),
  start,
  tz: 'Asia/Tehran',
  idempotencyKey: `key-${n}-abcdefghijklmnop`,
  website: '',
  ...over,
});
const book = (deps: Deps, start: string, over: Record<string, unknown> = {}) => createBooking(request(start, over), { ip: `10.1.0.${++n}` }, deps);

beforeEach(() => clearSlotCache());


describe('idea session', () => {
  it('offers 30-minute times from 10:00 to 15:00 Toronto, weekends too', async () => {
    const { idea } = setup();
    const slots = await availableSlots(idea);
    const local = (iso: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Toronto', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
    const starts = new Set(slots.map((s) => local(s.start)));
    expect([...starts].sort()[0]).toBe('10:00');
    expect([...starts].sort().at(-1)).toBe('14:30');
    expect(slots.every((s) => Date.parse(s.end) - Date.parse(s.start) === 30 * 60_000)).toBe(true);
    const days = new Set(slots.map((s) => new Date(s.start).getUTCDay()));
    expect(days.has(0) && days.has(6)).toBe(true);
  });

  it('refuses a time outside its hours', async () => {
    const { idea } = setup();
    expect(await book(idea, at('16', '14:00'))).toMatchObject({ ok: false, code: 'invalid' }); // 09:00
    expect(await book(idea, at('16', '20:00'))).toMatchObject({ ok: false, code: 'invalid' }); // 15:00
  });

  it('closes the day after two sessions, and only that day', async () => {
    const { idea } = setup();
    expect((await book(idea, at('16', '15:00'))).ok).toBe(true);
    expect((await book(idea, at('16', '17:00'))).ok).toBe(true);
    clearSlotCache();
    const slots = await availableSlots(idea);
    expect(slots.some((s) => s.start.startsWith('2026-12-16'))).toBe(false);
    expect(slots.some((s) => s.start.startsWith('2026-12-17'))).toBe(true);
    expect(await book(idea, at('16', '19:00'))).toEqual({ ok: false, code: 'taken' });
  });

  it('keeps the limit under a race: four at once, two stay', async () => {
    const { idea, calendar, store } = setup();
    const r = await Promise.all(['15:00', '16:00', '17:00', '18:00'].map((t) => book(idea, at('16', t))));
    expect(r.filter((x) => x.ok)).toHaveLength(2);
    expect([...calendar.events.values()].filter((e) => !e.cancelled)).toHaveLength(2);
    expect([...store.rows.values()].filter((x) => x.status === 'CONFIRMED')).toHaveLength(2);
  });

  it('gives one session per email', async () => {
    const { idea } = setup();
    expect((await book(idea, at('16', '15:00'), { details: details('one@example.com') })).ok).toBe(true);
    expect(await book(idea, at('17', '15:00'), { details: details('one@example.com') })).toEqual({ ok: false, code: 'exists' });
  });

  it('does not count consultations toward its limit, but never overlaps one', async () => {
    const { idea, consult, store } = setup();
    const c = await createBooking(
      { intake: { route: 'finland', stage: 'mvp', horizon: 'medium', note: '' }, details: details('c@example.com'), start: at('16', '15:00'), tz: 'Asia/Tehran', idempotencyKey: 'consult-key-abcdefghij', website: '' },
      { ip: '10.2.0.1' },
      consult,
    );
    expect(c.ok).toBe(true);
    expect([...store.rows.values()][0].meetingType).toBe('consult');
    clearSlotCache();
    const day = (await availableSlots(idea)).filter((s) => s.start.startsWith('2026-12-16'));
    expect(day.length).toBeGreaterThan(0);
    expect(day.some((s) => s.start === at('16', '15:30'))).toBe(false);
  });

  it('books nothing without the answers, and names every missing one', async () => {
    const { idea, store } = setup();
    const r = await book(idea, at('16', '15:00'), { idea: { ...IDEA, country: '', plan: '' } });
    expect(r).toMatchObject({ ok: false, code: 'invalid', fields: { country: 'ideaCountry', plan: 'ideaPlan' } });
    expect(store.rows.size).toBe(0);
    expect(Object.keys(ideaErrors({ stage: '', name: '', summary: '', country: '', team: '', link: 'not a link', plan: '', code: '' })).sort()).toEqual(['country', 'link', 'name', 'plan', 'stage', 'summary', 'team']);
    expect(ideaErrors({ ...IDEA, stage: 'none', name: '', summary: '' })).toEqual({});
    expect(ideaErrors({ ...IDEA, link: 'javascript:alert(1)' }).link).toBe('ideaLink');
  });

  it('takes a booking for every country the page names, and says its name in the choices', async () => {
    const offered = ideaBooking.idea.country.options;
    expect(offered.map((o) => o.value)).toEqual([...IDEA_COUNTRIES]);
    expect(offered.slice(0, -1).map((o) => o.label)).toEqual(ideaPage.places.items.map((p) => p.name));
    for (const country of IDEA_COUNTRIES) expect(ideaErrors({ ...IDEA, country })).toEqual({});
  });

  it('keeps the idea out of Google and the guest\'s messages, shows it to the team, and links back to its own page', async () => {
    const { idea, calendar, store } = setup();
    const r = await book(idea, at('16', '15:00'));
    expect(r.ok && r.booking.manageUrl).toMatch(/^https:\/\/visaroads\.com\/fa\/idea-assessment\/book#manage=/);
    const [row] = [...store.rows.values()];
    expect(row).toMatchObject({ meetingType: 'idea', route: 'denmark', stage: 'mvp', horizon: 'idea-premium', consentVersion: IDEA_CONSENT_VERSION });
    expect(row.note).toContain('چوب‌یار');
    expect(row.note).toContain('https://example.com');
    const [event] = [...calendar.events.values()];
    const link = 'https://visaroads.com/fa/idea-assessment/book#manage=x';
    const out = [
      JSON.stringify(event),
      JSON.stringify(confirmationEmail(row, link)),
      guestConfirmationText(row, 'https://visaroads.com', ENV),
      guestReminderText(row, '24h', 'https://visaroads.com', ENV),
      guestCancelledText(row, 'https://visaroads.com'),
    ];
    // Farjad, 26 Dec 2026: the team's Telegram shows everything the visitor entered, the idea included.
    expect(teamNotice(row, 'booked')).toContain('چوب‌یار');
    for (const text of out) {
      expect(text).not.toContain('چوب‌یار');
      expect(text).not.toContain('/book-meeting');
      expect(text).not.toContain('مشاوره');
      expect(text).not.toContain('۶۰ دقیقه');
    }
    expect(JSON.stringify(event)).toContain('ارزیابی ایده');
    expect(teamNotice(row, 'booked')).toContain('پریمیوم');
  });
});

describe('discount codes', () => {
  const row = (over: Partial<CodeRow> = {}): CodeRow => ({ code: 'YALDA50', plan: 'idea-premium', kind: 'percent', value: 50, maxUses: null, usedBefore: 0, expiresAt: null, email: null, active: true, ...over });
  const withCode = (over: Partial<CodeRow> = {}) => {
    const s = setup();
    const r = row(over);
    return { ...s, idea: { ...s.idea, codes: { find: async (c: string) => (c === r.code ? r : null) } } as Deps };
  };
  const CODED = { idea: { ...IDEA, code: 'yalda ۵۰' } };

  it('stores the code and the price after it, and tells the team', async () => {
    const { idea, store } = withCode();
    expect((await book(idea, at('16', '15:00'), CODED)).ok).toBe(true);
    const [b] = [...store.rows.values()];
    expect(b).toMatchObject({ discountCode: 'YALDA50', priceAfter: 2500 });
    expect(teamNotice(b, 'booked')).toContain('YALDA50، مبلغ نهایی: ۲٬۵۰۰ دلار');
  });

  it('leaves a booking without a code as it was', async () => {
    const { idea, store } = withCode();
    expect((await book(idea, at('16', '15:00'))).ok).toBe(true);
    expect([...store.rows.values()][0]).toMatchObject({ discountCode: null, priceAfter: null });
  });

  it.each([
    ['unknown', { code: 'OTHER' }, { code: 'codeUnknown' }],
    ['switched off', { active: false }, { code: 'codeExpired' }],
    ['past its date', { expiresAt: NOW }, { code: 'codeExpired' }],
    ['another package', { plan: 'idea-standard' as const }, { code: 'codePlan' }],
    ['another person', { email: 'owner@example.com' }, { email: 'codeEmail' }],
    ['spent by deleted bookings', { maxUses: 1, usedBefore: 1 }, { code: 'codeUsed' }],
  ])('refuses a code that is %s and books nothing', async (_n, over, fields) => {
    const { idea, store } = withCode(over);
    expect(await book(idea, at('16', '15:00'), CODED)).toEqual({ ok: false, code: 'invalid', fields });
    expect(store.rows.size).toBe(0);
  });

  it('takes a personal code from its owner', async () => {
    const { idea } = withCode({ email: 'owner@example.com' });
    expect((await book(idea, at('16', '15:00'), { ...CODED, details: details('Owner@Example.com') })).ok).toBe(true);
  });

  it('keeps its limit under a race, and a cancelled booking gives the use back', async () => {
    const { idea, store } = withCode({ maxUses: 1 });
    const r = await Promise.all([at('16', '15:00'), at('17', '15:00'), at('18', '15:00')].map((t) => book(idea, t, CODED)));
    expect(r.filter((x) => x.ok)).toHaveLength(1);
    expect(r.filter((x) => !x.ok).every((x) => 'fields' in x && x.fields?.code === 'codeUsed')).toBe(true);
    const live = [...store.rows.values()].find((x) => x.status === 'CONFIRMED')!;
    await store.update(live.id, { status: 'CANCELLED', slotLock: null });
    expect((await book(idea, at('19', '15:00'), CODED)).ok).toBe(true);
  });
});
