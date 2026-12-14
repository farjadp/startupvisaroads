// ============================================================================
// lib/team-match/service.ts
// One team-match submission, from raw request body to stored row. The order
// is: body size cap → per-IP daily limit → JSON → honeypot → zod → save
// (consent record + request, one transaction) → admin Telegram.
//
// Rules: answers are generic ({ ok } or { error: <code> }), nothing the reader
// typed is logged, and Telegram gets the first name and a one-line summary,
// never a contact detail. Dependencies are passed in so tests use mocks and
// never touch a real database or Telegram.
// ============================================================================
import { randomUUID } from 'crypto';
import { rateLimit } from '@/lib/rateLimit';
import { teamMatchSchema, type TeamMatchInput } from './schema';

export const MAX_BODY = 8_000;
export const DAILY_LIMIT = 3;
export const DAY_MS = 24 * 60 * 60 * 1000;
/** The hidden field a person never fills. */
export const HONEYPOT = 'website';
/** Bumped when the consent sentence changes, so each record says which one was agreed to. */
export const CONSENT_VERSION = 'team-match-2026-12-14-r12';

export type SaveRow = {
  id: string;
  consentId: string;
  data: Omit<TeamMatchInput, 'consent' | 'skills' | 'countries'> & { skills: string; countries: string };
  consentScope: string;
  signedAt: Date;
};

export type TeamMatchDeps = {
  save: (row: SaveRow) => Promise<void>;
  notify: (text: string) => Promise<unknown>;
  now?: () => Date;
  limit?: (key: string) => boolean;
};

export type TeamMatchResult = { status: number; body: { ok: true } | { error: 'too_large' | 'bad_request' | 'invalid' | 'rate_limited' | 'server' } };

const BUDGET_EN: Record<string, string> = { lt50k: '<€50k', '50to150k': '€50–150k', '150to500k': '€150–500k', gt500k: '>€500k', undisclosed: 'budget n/a' };
const ROLE_EN: Record<string, string> = { fulltime: 'full-time', parttime: 'part-time', capital: 'capital only' };
const TIME_EN: Record<string, string> = { '3m': '3 months', '6m': '6 months', '12m': '1 year', unsure: 'timeline n/a' };

/** The admin Telegram line: first name and a one-line summary, no contact details. */
export function telegramSummary(v: Pick<TeamMatchInput, 'name' | 'budget' | 'role' | 'countries' | 'timeline' | 'passport'>): string {
  const first = v.name.trim().split(/\s+/)[0]?.slice(0, 40) ?? '';
  const where = v.countries.includes('any') ? 'any country' : v.countries.join(', ');
  const pass = v.passport ? ` · passport ${v.passport}` : '';
  return `🤝 Team-match request: ${first}\n${BUDGET_EN[v.budget]} · ${ROLE_EN[v.role]} · ${where} · ${TIME_EN[v.timeline]}${pass}\nOpen /en/admin/team-match`;
}

const defaultLimit = (key: string) => rateLimit(key, DAILY_LIMIT, DAY_MS).ok;

export async function handleTeamMatch(input: { ip: string; raw: string }, deps: TeamMatchDeps): Promise<TeamMatchResult> {
  if (input.raw.length > MAX_BODY) return { status: 413, body: { error: 'too_large' } };
  const allowed = (deps.limit ?? defaultLimit)(`team-match:${input.ip || 'unknown'}`);
  if (!allowed) return { status: 429, body: { error: 'rate_limited' } };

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
  const id = randomUUID();
  const { consent: _consent, skills, countries, ...rest } = v;
  void _consent;
  try {
    await deps.save({
      id,
      consentId: randomUUID(),
      data: { ...rest, skills: JSON.stringify(skills), countries: JSON.stringify(countries) },
      consentScope: JSON.stringify({ contact: true, shareAnonymisedProfile: true, version: CONSENT_VERSION, page: '/fa/which-path' }),
      signedAt: now,
    });
  } catch (e) {
    // Error name/code only: a database error can echo the values it was given.
    const code = (e as { code?: unknown })?.code;
    console.error('[team-match] save failed', typeof code === 'string' ? code : e instanceof Error ? e.name : 'error');
    return { status: 500, body: { error: 'server' } };
  }

  try {
    await deps.notify(telegramSummary(v));
  } catch {
    console.error('[team-match] notify failed');
  }
  return { status: 200, body: { ok: true } };
}
