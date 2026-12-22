import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_RULES, IDEA_CONSENT_VERSION, ideaRules } from '../config';
import { mockAdapter, type MockCalendar } from '../calendar';
import { memoryStore } from '../store';
import { availableSlots, clearSlotCache, createBooking, type Deps } from '../service';
import { ideaErrors, type IdeaDraft } from '../schema';
import { confirmationEmail, teamNotice } from '../notify';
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

const IDEA: IdeaDraft = { stage: 'mvp', name: 'چوب‌یار', summary: 'برای نجارها برنامه‌ی برش چوب با دورریز کمتر می‌سازد.', country: 'denmark', team: '3', link: 'example.com', plan: 'idea-premium' };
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
    expect(Object.keys(ideaErrors({ stage: '', name: '', summary: '', country: '', team: '', link: 'not a link', plan: '' })).sort()).toEqual(['country', 'link', 'name', 'plan', 'stage', 'summary', 'team']);
    expect(ideaErrors({ ...IDEA, stage: 'none', name: '', summary: '' })).toEqual({});
    expect(ideaErrors({ ...IDEA, link: 'javascript:alert(1)' }).link).toBe('ideaLink');
  });

  it('keeps the idea out of Google, Telegram and email, and links back to its own page', async () => {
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
      teamNotice(row, 'booked'),
      JSON.stringify(confirmationEmail(row, link)),
      guestConfirmationText(row, 'https://visaroads.com', ENV),
      guestReminderText(row, '24h', 'https://visaroads.com', ENV),
      guestCancelledText(row, 'https://visaroads.com'),
    ];
    for (const text of out) {
      expect(text).not.toContain('چوب‌یار');
      expect(text).not.toContain('/book-meeting');
      expect(text).not.toContain('مشاوره');
      expect(text).not.toContain('۶۰ دقیقه');
    }
    expect(JSON.stringify(event)).toContain('ارزیابی ایده');
    expect(out[1]).toContain('پریمیوم');
  });
});
