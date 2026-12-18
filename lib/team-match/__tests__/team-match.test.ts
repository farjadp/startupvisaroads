// Investor team-matching on /fa/which-path (website v2): who sees the card,
// the zod schema, the honeypot and the daily limit, the admin settings that
// drive the count, and the API's v2 gate. No real database or Telegram:
// every dependency is a mock.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PERSONAS } from '@/lib/fa/route-finder';
import { EMPTY_DRAFT, showTeamMatch, stepErrors, toggleCountry } from '@/lib/team-match/options';
import { openStartupCountries, parseSettings, settingsToRows, SETTING_KEYS } from '@/lib/team-match/settings';
import { teamMatchSchema } from '@/lib/team-match/schema';
import { ALERTS_PER_HOUR, CONSENT_TEXT_HASH, DAILY_LIMIT, GLOBAL_DAILY_CAP, handleTeamMatch, MAX_BODY, safeFirstName, telegramSummary, THROTTLED_ALERT, type SaveRow, type TeamMatchDeps } from '@/lib/team-match/service';
import { clientIpBucket } from '@/lib/client-ip';
import { readCapped } from '@/lib/read-capped';
import { TEAM_MATCH_HONESTY, TEAM_MATCH_PRIVACY, teamMatch as C } from '@/content/fa/team-match';
import { ROUTES_V2 } from '@/lib/routes-v2';

vi.mock('@/lib/analytics', () => ({ trackLead: vi.fn(), trackNav: vi.fn(), trackToolCard: vi.fn(), trackToolResult: vi.fn() }));
vi.mock('@/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => React.createElement('a', { href, ...rest }, children),
}));
vi.mock('@/app/[locale]/(public)/which-path/actions', () => ({ sendWhichPathLead: vi.fn() }));

const VALID = {
  budget: '50to150k',
  role: 'fulltime',
  skills: ['tech', 'sales', 'tech'],
  skillsNote: '',
  english: 'working',
  otherLanguages: ' ',
  countries: ['FI', 'NL'],
  timeline: '6m',
  name: '  Sara Ahmadi ',
  telegram: 'sara_a',
  email: '',
  whatsapp: '',
  notes: '',
  consent: true,
  passport: 'ir',
  persona: 'investor',
};

const NOW = new Date('2026-12-14T12:00:00Z');

/** An in-memory table: save stores { ipHash, createdAt }, countSince counts it, as the route's Prisma calls do. */
function deps(over: Partial<TeamMatchDeps> = {}, rows: { ipHash: string; createdAt: Date }[] = []) {
  const d = {
    save: vi.fn(async (row: SaveRow) => {
      rows.push({ ipHash: row.ipHash, createdAt: NOW });
    }),
    notify: vi.fn(async () => ({ status: 'sent' })),
    countSince: vi.fn(async (since: Date, ipHash?: string) => rows.filter((r) => r.createdAt >= since && (!ipHash || r.ipHash === ipHash)).length),
    now: () => NOW,
    env: { BOOKING_TOKEN_SECRET: 'test-salt' },
    ...over,
  };
  return d satisfies TeamMatchDeps;
}

describe('who sees the card', () => {
  it('only the investor persona', () => {
    for (const p of PERSONAS) expect(showTeamMatch(p)).toBe(p === 'investor');
    expect(showTeamMatch(undefined)).toBe(false);
    expect(showTeamMatch('')).toBe(false);
  });

  it('the route map renders no card before a persona is chosen (server HTML)', async () => {
    const { default: SrRouteMap } = await import('@/components/silk-road/assessment/SrRouteMap');
    const { finderRoutes } = await import('@/lib/fa/route-finder-data');
    const html = renderToStaticMarkup(React.createElement(SrRouteMap, { routes: finderRoutes(), fxDate: 'x', teamCountries: [{ code: 'FI', name: 'فنلاند' }] }));
    expect(html).not.toContain(C.heading);
  });

  it('the card itself: heading, honesty line, sources, start button; no figure before the settings load', async () => {
    const { default: SrTeamMatch } = await import('@/components/silk-road/assessment/SrTeamMatch');
    const html = renderToStaticMarkup(React.createElement(SrTeamMatch, { countries: [{ code: 'FI', name: 'فنلاند' }], persona: 'investor' }));
    expect(html).toContain(C.heading);
    expect(html).toContain(TEAM_MATCH_HONESTY);
    expect(html).toContain('startupdenmarkprogramme.dk');
    expect(html).toContain(C.start);
    expect(html).not.toContain(C.fallback);
    expect(html).not.toMatch(/الان .* تیم/);
    // No crawlable result URL.
    expect(html).not.toMatch(/href="[^"]*team-match/);
  });
});

describe('admin settings drive the count', () => {
  const open = openStartupCountries();

  it('open startup countries come from lib/routes-v2 (open only)', () => {
    for (const c of open) expect(ROUTES_V2.some((r) => r.country === c && r.family === 'startup' && r.status === 'open')).toBe(true);
    expect(open).not.toContain('CA'); // Start-up Visa paused
  });

  it('unset or 0 → fallback copy, no number', () => {
    expect(parseSettings({}).teams).toBeNull();
    expect(parseSettings({ [SETTING_KEYS.teams]: '0' }).teams).toBeNull();
    expect(parseSettings({ [SETTING_KEYS.teams]: 'abc' }).teams).toBeNull();
    expect(C.lines(null, [])).toEqual([C.fallback]);
    expect(C.lines(0, [])).toEqual([C.fallback]);
  });

  it('set → the count line with the countries, from the setting only', () => {
    const s = parseSettings({ [SETTING_KEYS.teams]: '3', [SETTING_KEYS.countries]: JSON.stringify(['NL', 'CA', 'FI', 'XX']), [SETTING_KEYS.replyTime]: ' دو روز کاری ' }, open);
    expect(s.teams).toBe(3);
    expect(s.countries).toEqual(open.filter((c) => c === 'NL' || c === 'FI'));
    expect(s.replyTime).toBe('دو روز کاری');
    const [count, next] = C.lines(s.teams, ['فنلاند', 'هلند']);
    expect(count).toBe('الان ۳ تیم دنبال هم‌بنیان‌گذار سرمایه‌دارند — فنلاند و هلند.');
    expect(next).toBe(C.countNext);
  });

  it('reply time: unset promises no timeframe', () => {
    expect(C.done(null)).toBe('ممنون. یکی از ما با شما تماس می‌گیرد.');
    expect(C.done('دو روز کاری')).toContain('ظرف دو روز کاری');
  });

  it('settingsToRows cleans admin input', () => {
    const rows = settingsToRows({ teams: ' 12 ', countries: ['FI', 'ZZ'], replyTime: 'x'.repeat(80) }, open);
    expect(rows[SETTING_KEYS.teams]).toBe('12');
    expect(JSON.parse(rows[SETTING_KEYS.countries])).toEqual(['FI']);
    expect(rows[SETTING_KEYS.replyTime]).toHaveLength(40);
    expect(settingsToRows({ teams: '', countries: [], replyTime: '' }, open)[SETTING_KEYS.teams]).toBe('');
  });
});

describe('zod schema', () => {
  const schema = teamMatchSchema();

  it('accepts a full request and normalises it', () => {
    const r = schema.safeParse(VALID);
    expect(r.success).toBe(true);
    if (!r.success) return;
    expect(r.data.name).toBe('Sara Ahmadi');
    expect(r.data.skills).toEqual(['tech', 'sales']);
    expect(r.data.telegram).toBe('@sara_a');
    expect(r.data.otherLanguages).toBeUndefined();
    expect(r.data.email).toBeUndefined();
  });

  it('«هر کجا» stands alone', () => {
    const r = schema.safeParse({ ...VALID, countries: ['FI', 'any'] });
    expect(r.success && r.data.countries).toEqual(['any']);
  });

  it.each([
    ['no contact', { telegram: '', email: '', whatsapp: '' }],
    ['bad email', { telegram: '', email: 'not-an-email' }],
    ['bad telegram', { telegram: 'a b' }],
    ['no consent', { consent: false }],
    ['unknown budget', { budget: '1m' }],
    ['no skills', { skills: [] }],
    ['closed country', { countries: ['CA'] }],
    ['unknown persona', { persona: 'spy' }],
    ['empty name', { name: '   ' }],
    ['long notes', { notes: 'x'.repeat(1001) }],
  ])('rejects %s', (_, patch) => {
    expect(schema.safeParse({ ...VALID, ...patch }).success).toBe(false);
  });

  it('email or WhatsApp alone is enough', () => {
    expect(schema.safeParse({ ...VALID, telegram: '', email: 'a@b.co' }).success).toBe(true);
    expect(schema.safeParse({ ...VALID, telegram: '', whatsapp: '+98 912 000 0000' }).success).toBe(true);
  });
});

describe('the browser step checks', () => {
  it('each step names its missing answer', () => {
    expect(stepErrors(1, EMPTY_DRAFT)).toEqual({ budget: 'pick' });
    expect(stepErrors(3, EMPTY_DRAFT)).toEqual({ skills: 'pickMany' });
    expect(stepErrors(4, EMPTY_DRAFT)).toEqual({ english: 'pick', countries: 'pickMany' });
    expect(stepErrors(6, EMPTY_DRAFT)).toEqual({ name: 'name', telegram: 'contact', consent: 'consent' });
    expect(stepErrors(6, { ...EMPTY_DRAFT, name: 'x', email: 'bad', consent: true })).toEqual({ email: 'email' });
  });

  it('country toggling keeps «هر کجا» exclusive', () => {
    expect(toggleCountry(['FI'], 'any')).toEqual(['any']);
    expect(toggleCountry(['any'], 'FI')).toEqual(['FI']);
    expect(toggleCountry(['FI', 'NL'], 'FI')).toEqual(['NL']);
  });
});

describe('submission: size cap, rate limit, honeypot, save, notify', () => {
  let errSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => errSpy.mockRestore());

  it('saves a valid request with its consent, then sends a summary without contact details', async () => {
    const d = deps();
    const r = await handleTeamMatch({ ip: '1.2.3.4', raw: JSON.stringify({ ...VALID, email: 'sara@example.com' }) }, d);
    expect(r).toEqual({ status: 200, body: { ok: true } });
    expect(d.save).toHaveBeenCalledOnce();
    const row = (d.save as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(row.data.passport).toBe('ir');
    expect(row.data.persona).toBe('investor');
    expect(JSON.parse(row.data.countries)).toEqual(['FI', 'NL']);
    expect(JSON.parse(row.consentScope)).toMatchObject({ contact: true, shareAnonymisedProfile: true });
    const text = (d.notify as ReturnType<typeof vi.fn>).mock.calls[0][0] as string;
    expect(text).toContain('Sara');
    expect(text).not.toContain('Ahmadi');
    expect(text).not.toContain('sara_a');
    expect(text).not.toContain('sara@example.com');
  });

  it('honeypot: answers ok, stores nothing, notifies nobody', async () => {
    const d = deps();
    const r = await handleTeamMatch({ ip: '1.2.3.4', raw: JSON.stringify({ ...VALID, website: 'http://spam' }) }, d);
    expect(r.status).toBe(200);
    expect(d.save).not.toHaveBeenCalled();
    expect(d.notify).not.toHaveBeenCalled();
  });

  it('rate limit: DAILY_LIMIT a day per IP, counted in the database; the row stores a hash, never the IP', async () => {
    const d = deps();
    const ip = '203.0.113.7';
    for (let i = 0; i < DAILY_LIMIT; i++) expect((await handleTeamMatch({ ip, raw: JSON.stringify(VALID) }, d)).status).toBe(200);
    expect(await handleTeamMatch({ ip, raw: JSON.stringify(VALID) }, d)).toEqual({ status: 429, body: { error: 'rate_limited' } });
    expect((await handleTeamMatch({ ip: '203.0.113.8', raw: JSON.stringify(VALID) }, d)).status).toBe(200);
    const row = vi.mocked(d.save).mock.calls[0][0] as SaveRow;
    expect(row.ipHash).toMatch(/^[0-9a-f]{32}$/);
    expect(JSON.stringify(row)).not.toContain(ip);
  });

  it('a spoofed X-Forwarded-For prefix does not buy more requests', async () => {
    const d = deps();
    const cf = '172.70.1.1'; // a Cloudflare edge, trusted
    let last = 0;
    for (let i = 0; i < DAILY_LIMIT + 2; i++) {
      // Each request claims a new first hop; the visitor's real address, appended by Cloudflare, stays the same.
      const h = new Headers({ 'x-forwarded-for': `10.0.0.${i}, 198.51.100.9, ${cf}` });
      expect(clientIpBucket(h, {})).toBe('198.51.100.9');
      last = (await handleTeamMatch({ ip: clientIpBucket(h, {}), raw: JSON.stringify(VALID) }, d)).status;
    }
    expect(last).toBe(429);
    expect(d.save).toHaveBeenCalledTimes(DAILY_LIMIT);
  });

  it('site-wide cap: past GLOBAL_DAILY_CAP a day every IP gets the generic error', async () => {
    const rows = Array.from({ length: GLOBAL_DAILY_CAP }, (_, i) => ({ ipHash: `h${i}`, createdAt: NOW }));
    const d = deps({}, rows);
    expect(await handleTeamMatch({ ip: '192.0.2.1', raw: JSON.stringify(VALID) }, d)).toEqual({ status: 503, body: { error: 'server' } });
    expect(d.save).not.toHaveBeenCalled();
    const older = Array.from({ length: GLOBAL_DAILY_CAP }, (_, i) => ({ ipHash: `h${i}`, createdAt: new Date(NOW.getTime() - 25 * 3600_000) }));
    expect((await handleTeamMatch({ ip: '192.0.2.1', raw: JSON.stringify(VALID) }, deps({}, older))).status).toBe(200);
  });

  it('Telegram: ALERTS_PER_HOUR full alerts an hour, then one summary line, then silence', async () => {
    const rows = Array.from({ length: ALERTS_PER_HOUR - 1 }, (_, i) => ({ ipHash: `h${i}`, createdAt: NOW }));
    const d = deps({}, rows);
    await handleTeamMatch({ ip: '192.0.2.10', raw: JSON.stringify(VALID) }, d);
    await handleTeamMatch({ ip: '192.0.2.11', raw: JSON.stringify(VALID) }, d);
    await handleTeamMatch({ ip: '192.0.2.12', raw: JSON.stringify(VALID) }, d);
    const sent = vi.mocked(d.notify).mock.calls.map((c) => c[0] as string);
    expect(sent).toHaveLength(2);
    expect(sent[0]).toContain('Team-match request');
    expect(sent[1]).toBe(THROTTLED_ALERT);
    expect(d.save).toHaveBeenCalledTimes(3);
  });

  it('the consent scope stores the version and a short hash of the exact text', async () => {
    const d = deps();
    await handleTeamMatch({ ip: '192.0.2.20', raw: JSON.stringify(VALID) }, d);
    const scope = JSON.parse((vi.mocked(d.save).mock.calls[0][0] as SaveRow).consentScope);
    expect(scope.textHash).toBe(CONSENT_TEXT_HASH);
    expect(CONSENT_TEXT_HASH).toMatch(/^[0-9a-f]{12}$/);
  });

  it('readCapped stops a body without Content-Length at the cap', async () => {
    const stream = (s: string) => new Response(s).body;
    expect(await readCapped(stream('{"a":1}'), MAX_BODY)).toBe('{"a":1}');
    expect(await readCapped(stream('x'.repeat(MAX_BODY + 1)), MAX_BODY)).toBe('too_large');
    expect(await readCapped(null, MAX_BODY)).toBe('');
  });

  it('body cap, bad JSON and invalid answers get generic errors', async () => {
    const d = deps();
    expect((await handleTeamMatch({ ip: 'a', raw: 'x'.repeat(MAX_BODY + 1) }, d)).status).toBe(413);
    expect(await handleTeamMatch({ ip: 'a', raw: '{nope' }, d)).toEqual({ status: 400, body: { error: 'bad_request' } });
    expect(await handleTeamMatch({ ip: 'a', raw: '[]' }, d)).toEqual({ status: 400, body: { error: 'bad_request' } });
    expect(await handleTeamMatch({ ip: 'a', raw: JSON.stringify({ ...VALID, consent: false }) }, d)).toEqual({ status: 400, body: { error: 'invalid' } });
    expect(d.save).not.toHaveBeenCalled();
  });

  it('a database failure is a generic 500 and logs no personal data', async () => {
    const d = deps({ save: vi.fn(async () => Promise.reject(Object.assign(new Error('value Sara Ahmadi'), { code: 'P2002' }))) });
    const r = await handleTeamMatch({ ip: 'b', raw: JSON.stringify(VALID) }, d);
    expect(r).toEqual({ status: 500, body: { error: 'server' } });
    const logged = JSON.stringify(errSpy.mock.calls);
    expect(logged).toContain('P2002');
    expect(logged).not.toContain('Sara');
    expect(d.notify).not.toHaveBeenCalled();
  });

  it('a Telegram failure does not lose the request', async () => {
    const d = deps({ notify: vi.fn(async () => Promise.reject(new Error('down'))) });
    expect((await handleTeamMatch({ ip: 'c', raw: JSON.stringify(VALID) }, d)).status).toBe(200);
    expect(d.save).toHaveBeenCalledOnce();
  });

  it('the name Telegram gets: letters and spaces only, 30 characters, no bidi controls', () => {
    expect(safeFirstName('  Sara Ahmadi')).toBe('Sara');
    expect(safeFirstName('\u202Eniamod\u202C Ali')).toBe('niamod');
    expect(safeFirstName('<b>Ali</b>')).toBe('b');
    expect(safeFirstName('http://evil.example')).toBe('http');
    expect(safeFirstName('سارا احمدی')).toBe('سارا');
    expect(safeFirstName('A'.repeat(50))).toHaveLength(30);
    expect(safeFirstName('1234 @@')).toBe('(no name)');
    expect(telegramSummary({ name: '\u2066Ali\u2069', budget: 'gt500k', role: 'capital', countries: ['any'], timeline: 'unsure', passport: undefined })).not.toMatch(/[\u2066\u2069]/);
  });

  it('the consent line states the 12-month retention, and the privacy link goes to the Persian policy', () => {
    expect(C.contact.consent).toContain('اطلاعات شما حداکثر ۱۲ ماه نگه داشته می‌شود.');
    expect(TEAM_MATCH_PRIVACY.href).toBe('/fa/privacy');
  });

  it('the summary is one line after the name', () => {
    const t = telegramSummary({ name: 'Ali', budget: 'gt500k', role: 'capital', countries: ['any'], timeline: 'unsure', passport: undefined });
    expect(t.split('\n')).toHaveLength(3);
    expect(t).toContain('capital only · any country');
  });
});

describe('/api/team-match', () => {
  const prev = process.env.NEXT_PUBLIC_SITE_V2;
  afterEach(() => {
    process.env.NEXT_PUBLIC_SITE_V2 = prev;
    vi.resetModules();
    vi.doUnmock('@/lib/prisma');
    vi.doUnmock('@/lib/agent-reports/telegram');
  });

  const load = async (rows: { key: string; value: string }[]) => {
    const tx = { consentRecord: { create: vi.fn() }, teamMatchRequest: { create: vi.fn() } };
    const prisma = { setting: { findMany: vi.fn(async () => rows) }, teamMatchRequest: { count: vi.fn(async () => 0) }, $transaction: vi.fn(async (fn: (t: typeof tx) => Promise<void>) => fn(tx)) };
    const send = vi.fn(async () => ({ status: 'skipped' }));
    vi.doMock('@/lib/prisma', () => ({ default: prisma }));
    vi.doMock('@/lib/agent-reports/telegram', () => ({ sendAdminTelegram: send }));
    const mod = await import('@/app/api/team-match/route');
    return { mod, prisma, tx, send };
  };

  it('v2 off: both methods are 404 and touch nothing', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '';
    const { mod, prisma } = await load([]);
    expect((await mod.GET()).status).toBe(404);
    const req = new Request('http://x/api/team-match', { method: 'POST', body: JSON.stringify(VALID) });
    expect((await mod.POST(req as never)).status).toBe(404);
    expect(prisma.setting.findMany).not.toHaveBeenCalled();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('GET: unset settings → no number; set → the number and Persian country names', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    let { mod } = await load([]);
    expect(await (await mod.GET()).json()).toEqual({ teams: null, countries: [], replyTime: null });
    vi.resetModules();
    ({ mod } = await load([
      { key: SETTING_KEYS.teams, value: '4' },
      { key: SETTING_KEYS.countries, value: '["FI","NL"]' },
    ]));
    const res = await mod.GET();
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(await res.json()).toEqual({ teams: 4, countries: ['فنلاند', 'هلند'], replyTime: null });
  });

  it('POST: writes the consent record and the request in one transaction (mocked)', async () => {
    process.env.NEXT_PUBLIC_SITE_V2 = '1';
    const { mod, tx, send } = await load([]);
    const req = new Request('http://x/api/team-match', { method: 'POST', headers: { 'x-forwarded-for': '7.7.7.7' }, body: JSON.stringify(VALID) });
    const res = await mod.POST(req as never);
    expect(res.status).toBe(200);
    const consent = tx.consentRecord.create.mock.calls[0][0].data;
    const request = tx.teamMatchRequest.create.mock.calls[0][0].data;
    expect(request.consentId).toBe(consent.id);
    expect(consent.clientRef).toBe(`team-match:${request.id}`);
    expect(consent.clientRef).not.toContain('Sara');
    expect(request.ipHash).toMatch(/^[0-9a-f]{32}$/);
    expect(send).toHaveBeenCalledOnce();
  });
});
