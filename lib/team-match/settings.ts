// ============================================================================
// lib/team-match/settings.ts
// The admin-set figures the team-match card shows: how many teams are looking
// for an investor co-founder, their target countries, and an optional reply
// time. They live in Setting rows (key/value) and are edited at
// /en/admin/team-match. Nothing here is a default figure: unset means the
// card shows its fallback copy and the success message names no timeframe.
// ============================================================================
import { ROUTES_V2, type V2Country } from '@/lib/routes-v2';

/**
 * Countries with at least one open startup route in lib/routes-v2, in that
 * file's order. Paused, limited and closed routes do not count.
 */
export function openStartupCountries(routes = ROUTES_V2): V2Country[] {
  const out: V2Country[] = [];
  for (const r of routes) if (r.family === 'startup' && r.status === 'open' && !out.includes(r.country)) out.push(r.country);
  return out;
}

export const SETTING_KEYS = { teams: 'teamMatch.teams', countries: 'teamMatch.countries', replyTime: 'teamMatch.replyTime' } as const;
export const SETTING_KEY_LIST = Object.values(SETTING_KEYS);

export type TeamMatchSettings = {
  /** Teams looking for an investor co-founder now; null = not set or 0 (the card shows the fallback copy). */
  teams: number | null;
  /** Their target countries: only codes that still have an open startup route. */
  countries: V2Country[];
  /** Optional reply time in Persian («دو روز کاری»); null = the success message promises no timeframe. */
  replyTime: string | null;
};

export const REPLY_TIME_MAX = 40;
export const TEAMS_MAX = 9999;

/** Setting rows (key → value) into settings. Anything malformed reads as unset. */
export function parseSettings(rows: Record<string, string | undefined>, open: readonly string[] = openStartupCountries()): TeamMatchSettings {
  const rawTeams = rows[SETTING_KEYS.teams]?.trim() ?? '';
  const n = /^\d{1,4}$/.test(rawTeams) ? Number(rawTeams) : 0;
  let picked: unknown = [];
  try {
    picked = JSON.parse(rows[SETTING_KEYS.countries] || '[]');
  } catch {
    picked = [];
  }
  const countries = Array.isArray(picked) ? (open.filter((c) => (picked as unknown[]).includes(c)) as V2Country[]) : [];
  const reply = (rows[SETTING_KEYS.replyTime] ?? '').trim().slice(0, REPLY_TIME_MAX);
  return { teams: n > 0 ? n : null, countries, replyTime: reply || null };
}

/** Admin form values → the strings stored in Setting rows. Unknown countries are dropped. */
export function settingsToRows(input: { teams: string; countries: string[]; replyTime: string }, open: readonly string[] = openStartupCountries()): Record<string, string> {
  const t = input.teams.trim();
  const n = /^\d{1,4}$/.test(t) ? Math.min(Number(t), TEAMS_MAX) : 0;
  return {
    [SETTING_KEYS.teams]: n > 0 ? String(n) : '',
    [SETTING_KEYS.countries]: JSON.stringify(open.filter((c) => input.countries.includes(c))),
    [SETTING_KEYS.replyTime]: input.replyTime.trim().slice(0, REPLY_TIME_MAX),
  };
}

/** Reads the three rows. A database that does not answer reads as unset. */
export async function loadTeamMatchSettings(db: { setting: { findMany(args: { where: { key: { in: string[] } } }): Promise<{ key: string; value: string }[]> } }): Promise<TeamMatchSettings> {
  try {
    const rows = await db.setting.findMany({ where: { key: { in: SETTING_KEY_LIST } } });
    return parseSettings(Object.fromEntries(rows.map((r) => [r.key, r.value])));
  } catch (e) {
    console.error('[team-match] settings read failed', e instanceof Error ? e.name : 'error');
    return { teams: null, countries: [], replyTime: null };
  }
}
