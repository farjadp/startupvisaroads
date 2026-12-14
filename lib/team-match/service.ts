// ============================================================================
// lib/team-match/service.ts
// One team-match submission, from raw request body to stored row. The order
// is: body size cap → JSON → honeypot → zod → site-wide daily cap → per-IP
// daily limit (both counted in the database) → save (consent record +
// request, one transaction) → admin Telegram, throttled per hour.
//
// The IP is the visitor's own (lib/client-ip.ts: the rightmost untrusted
// X-Forwarded-For hop, as own booking reads it), stored only as a salted hash
// (lib/booking/service.ts hashIp). Counting rows in the database, not in each
// Cloud Run instance's memory, is what makes the limit hold.
//
// Rules: answers are generic ({ ok } or { error: <code> }), nothing the reader
// typed is logged, and Telegram gets a cleaned first name and a one-line
// summary, never a contact detail. Dependencies are passed in so tests use
// mocks and never touch a real database or Telegram.
// ============================================================================
import { createHash, randomUUID } from 'crypto';
import { hashIp } from '@/lib/booking/service';
import { teamMatch as C, TEAM_MATCH_PRIVACY } from '@/content/fa/team-match';
import { teamMatchSchema, type TeamMatchInput } from './schema';

export const MAX_BODY = 8_000;
/** Requests per IP (IPv6: per /64) in 24 h. */
export const DAILY_LIMIT = 3;
/** Requests site-wide in 24 h; past it the API answers the generic error. */
export const GLOBAL_DAILY_CAP = 50;
/** Full Telegram alerts per rolling hour; the next one is a single summary line, then silence. */
export const ALERTS_PER_HOUR = 10;
export const DAY_MS = 24 * 60 * 60 * 1000;
export const HOUR_MS = 60 * 60 * 1000;
/** The hidden field a person never fills. */
export const HONEYPOT = 'website';
/** Bumped when the consent sentence changes, so each record says which one was agreed to. */
export const CONSENT_VERSION = 'team-match-2026-12-14-r12';
/** Short hash of the exact consent text shown (sentence + privacy link), stored with the version. */
export const CONSENT_TEXT_HASH = createHash('sha256')
  .update(`${C.contact.consent}\n${TEAM_MATCH_PRIVACY.label} ${TEAM_MATCH_PRIVACY.href}`)
  .digest('hex')
  .slice(0, 12);

export type SaveRow = {
  id: string;
  consentId: string;
  ipHash: string;
  data: Omit<TeamMatchInput, 'consent' | 'skills' | 'countries'> & { skills: string; countries: string };
  consentScope: string;
  signedAt: Date;
};

export type TeamMatchDeps = {
  save: (row: SaveRow) => Promise<void>;
  notify: (text: string) => Promise<unknown>;
  /** Requests created at or after `since`, all of them or only this IP hash's. */
  countSince: (since: Date, ipHash?: string) => Promise<number>;
  now?: () => Date;
  env?: Record<string, string | undefined>;
};

export type TeamMatchResult = { status: number; body: { ok: true } | { error: 'too_large' | 'bad_request' | 'invalid' | 'rate_limited' | 'server' } };

const BUDGET_EN: Record<string, string> = { lt50k: '<€50k', '50to150k': '€50–150k', '150to500k': '€150–500k', gt500k: '>€500k', undisclosed: 'budget n/a' };
const ROLE_EN: Record<string, string> = { fulltime: 'full-time', parttime: 'part-time', capital: 'capital only' };
const TIME_EN: Record<string, string> = { '3m': '3 months', '6m': '6 months', '12m': '1 year', unsure: 'timeline n/a' };

/** Bidi controls (LRM/RLM/ALM, embeddings, overrides, isolates): they can reorder what the admin reads. */
const BIDI = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/** The first name as Telegram may show it: letters only (marks kept for Persian), at most 30 characters. */
export function safeFirstName(name: string): string {
  const clean = name
    .normalize('NFC')
    .replace(BIDI, '')
    .replace(/[^\p{L}\p{M}\s]/gu, ' ')
    .trim();
  const first = clean.split(/\s+/)[0] ?? '';
  return Array.from(first).slice(0, 30).join('') || '(no name)';
}

/** The admin Telegram line: first name and a one-line summary, no contact details. */
export function telegramSummary(v: Pick<TeamMatchInput, 'name' | 'budget' | 'role' | 'countries' | 'timeline' | 'passport'>): string {
  const first = safeFirstName(v.name);
  const where = v.countries.includes('any') ? 'any country' : v.countries.join(', ');
  const pass = v.passport ? ` · passport ${v.passport}` : '';
  return `🤝 Team-match request: ${first}\n${BUDGET_EN[v.budget]} · ${ROLE_EN[v.role]} · ${where} · ${TIME_EN[v.timeline]}${pass}\nOpen /en/admin/team-match`;
}

/** Sent instead of the 11th alert in an hour; nothing more is sent until the hour's count drops. */
export const THROTTLED_ALERT = `🤝 Team-match: more than ${ALERTS_PER_HOUR} requests in the last hour. Alerts paused for now. Open /en/admin/team-match`;

/** `ip` is the visitor's rate-limit key from lib/client-ip.ts clientIpBucket, never the raw first X-Forwarded-For value. */
export async function handleTeamMatch(input: { ip: string; raw: string }, deps: TeamMatchDeps): Promise<TeamMatchResult> {
  if (input.raw.length > MAX_BODY) return { status: 413, body: { error: 'too_large' } };

  let json: unknown;
  try {
    json = JSON.parse(input.raw);
  } catch {
    return { status: 400, body: { error: 'bad_request' } };
  }
  if (!json || typeof json !== 'object' || Array.isArray(json)) return { status: 400, body: { error: 'bad_request' } };

  // A bot filled the hidden field: answer as if it worked, keep nothing.
  const trap = (json as Record<string, unknown>)[HONEYPOT];
  if (typeof trap === 'string' && trap.trim() !== '') return { status: 200, body: { ok: true } };

  const parsed = teamMatchSchema().safeParse(json);
  if (!parsed.success) return { status: 400, body: { error: 'invalid' } };
  const v = parsed.data;

  const now = (deps.now ?? (() => new Date()))();
  const ipHash = hashIp(input.ip || 'unknown', deps.env);
  const dayAgo = new Date(now.getTime() - DAY_MS);
  try {
    if ((await deps.countSince(dayAgo)) >= GLOBAL_DAILY_CAP) {
      console.error('[team-match] site-wide daily cap reached');
      return { status: 503, body: { error: 'server' } };
    }
    if ((await deps.countSince(dayAgo, ipHash)) >= DAILY_LIMIT) return { status: 429, body: { error: 'rate_limited' } };
  } catch (e) {
    const code = (e as { code?: unknown })?.code;
    console.error('[team-match] count failed', typeof code === 'string' ? code : e instanceof Error ? e.name : 'error');
    return { status: 500, body: { error: 'server' } };
  }

  const id = randomUUID();
  const { consent: _consent, skills, countries, ...rest } = v;
  void _consent;
  try {
    await deps.save({
      id,
      consentId: randomUUID(),
      ipHash,
      data: { ...rest, skills: JSON.stringify(skills), countries: JSON.stringify(countries) },
      consentScope: JSON.stringify({ contact: true, shareAnonymisedProfile: true, version: CONSENT_VERSION, textHash: CONSENT_TEXT_HASH, page: '/fa/which-path' }),
      signedAt: now,
    });
  } catch (e) {
    // Error name/code only: a database error can echo the values it was given.
    const code = (e as { code?: unknown })?.code;
    console.error('[team-match] save failed', typeof code === 'string' ? code : e instanceof Error ? e.name : 'error');
    return { status: 500, body: { error: 'server' } };
  }

  try {
    // Counted after the save, so this request is included: alerts 1–10 in an hour are full, the 11th is one summary line, the rest are silent.
    const lastHour = await deps.countSince(new Date(now.getTime() - HOUR_MS));
    if (lastHour <= ALERTS_PER_HOUR) await deps.notify(telegramSummary(v));
    else if (lastHour === ALERTS_PER_HOUR + 1) await deps.notify(THROTTLED_ALERT);
  } catch {
    console.error('[team-match] notify failed');
  }
  return { status: 200, body: { ok: true } };
}
