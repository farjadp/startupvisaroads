// ============================================================================
// lib/team-match/options.ts
// Investor team-matching on /fa/which-path (website v2): the answer ids, the
// countries a reader may pick, the admin settings and their parsing, and the
// per-step checks the form runs before it moves on. Plain TypeScript, no zod,
// so the browser bundle stays small; the server re-validates everything with
// lib/team-match/schema.ts.
//
// Retention: 12 months from the day the request was sent (Farjad, 14 Dec
// 2026), then the row and its unlinked ConsentRecord are deleted by
// GET /api/cron/team-match-purge (lib/team-match/purge.ts). The consent line
// in content/fa/team-match.ts states it.
// Settings (teams count, countries, reply time): lib/team-match/settings.ts.
// ============================================================================

export const BUDGETS = ['lt50k', '50to150k', '150to500k', 'gt500k', 'undisclosed'] as const;
export const ROLES = ['fulltime', 'parttime', 'capital'] as const;
export const SKILLS = ['tech', 'sales', 'finance', 'ops', 'domain'] as const;
export const ENGLISH = ['basic', 'working', 'fluent'] as const;
export const TIMELINES = ['3m', '6m', '12m', 'unsure'] as const;
export const STATUSES = ['NEW', 'CONTACTED', 'INTRODUCED', 'CLOSED'] as const;
export const PASSPORTS = ['ir', 'eu', 'other'] as const;
export const ANY_COUNTRY = 'any';

export type Budget = (typeof BUDGETS)[number];
export type Role = (typeof ROLES)[number];
export type Skill = (typeof SKILLS)[number];
export type English = (typeof ENGLISH)[number];
export type Timeline = (typeof TIMELINES)[number];
export type TeamMatchStatus = (typeof STATUSES)[number];

/** The map persona that opens the team-match card. Only this one. */
export const TEAM_MATCH_PERSONA = 'investor';
export const showTeamMatch = (persona: string | undefined | null): boolean => persona === TEAM_MATCH_PERSONA;

// ---------------------------------------------------------------- the form
export type TeamMatchDraft = {
  budget?: Budget;
  role?: Role;
  skills: Skill[];
  skillsNote: string;
  english?: English;
  otherLanguages: string;
  countries: string[];
  timeline?: Timeline;
  name: string;
  telegram: string;
  email: string;
  whatsapp: string;
  notes: string;
  consent: boolean;
};

export const EMPTY_DRAFT: TeamMatchDraft = {
  skills: [],
  skillsNote: '',
  otherLanguages: '',
  countries: [],
  name: '',
  telegram: '',
  email: '',
  whatsapp: '',
  notes: '',
  consent: false,
};

/** Steps 1–5 are the questions, 6 is contact and consent. */
export const QUESTION_STEPS = 5;
export const LAST_STEP = 6;

export type StepErrorKey = 'pick' | 'pickMany' | 'name' | 'contact' | 'email' | 'telegram' | 'whatsapp' | 'consent';
export type StepErrors = Partial<Record<keyof TeamMatchDraft, StepErrorKey>>;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const TELEGRAM_RE = /^@?[A-Za-z0-9_]{4,32}$/;
export const WHATSAPP_RE = /^\+?[0-9 ()-]{7,24}$/;

/** What is missing on one step, in the order the fields appear (the first key gets focus). */
export function stepErrors(step: number, d: TeamMatchDraft): StepErrors {
  const e: StepErrors = {};
  if (step === 1 && !d.budget) e.budget = 'pick';
  if (step === 2 && !d.role) e.role = 'pick';
  if (step === 3 && !d.skills.length) e.skills = 'pickMany';
  if (step === 4) {
    if (!d.english) e.english = 'pick';
    if (!d.countries.length) e.countries = 'pickMany';
  }
  if (step === 5 && !d.timeline) e.timeline = 'pick';
  if (step === 6) {
    if (!d.name.trim()) e.name = 'name';
    const t = d.telegram.trim();
    const m = d.email.trim();
    const w = d.whatsapp.trim();
    if (!t && !m && !w) e.telegram = 'contact';
    else {
      if (t && !TELEGRAM_RE.test(t)) e.telegram = 'telegram';
      if (m && !EMAIL_RE.test(m)) e.email = 'email';
      if (w && !WHATSAPP_RE.test(w)) e.whatsapp = 'whatsapp';
    }
    if (!d.consent) e.consent = 'consent';
  }
  return e;
}

/** Choosing «هر کجا مناسب باشد» clears the list; choosing a country clears «هر کجا». */
export function toggleCountry(list: string[], code: string): string[] {
  if (code === ANY_COUNTRY) return list.includes(ANY_COUNTRY) ? [] : [ANY_COUNTRY];
  const rest = list.filter((c) => c !== ANY_COUNTRY);
  return rest.includes(code) ? rest.filter((c) => c !== code) : [...rest, code];
}
