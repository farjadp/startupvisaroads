// ============================================================================
// lib/booking/config.ts
// Own booking (spec 19-1 phase 2): availability rules and the on/off mode.
//
// Every rule below has a DEFAULT that Farjad must confirm before launch
// (docs/engineering/booking-calendar.md §Availability). Each is overridden by
// an env var on Cloud Run; nothing here is a secret.
//
// Mode:
//   bridge — BOOKING_CALENDAR_URL + BOOKING_CALENDAR_SECRET are set, in
//            production (or with BOOKING_ALLOW_BRIDGE_IN_DEV=1). Real Google.
//   mock   — any non-production run without that opt-in: dev and tests never
//            call the real bridge; an in-memory calendar answers instead.
//   off    — production without the bridge, or BOOKING_DISABLED=1. The page
//            shows Google's own appointment frame, as before (template 08).
// Server only (reads env; the signing-key check uses node:crypto via ./token).
// ============================================================================
import { closedDates, extraClosedDates } from './holidays';
import { hasSigningKey } from './token';
import { isSiteV2 } from '@/lib/silk-road/site-v2';
import { TEAM_WINDOWS, TEAM_ZONE } from './team-windows';
import { MOURNING_DAYS } from '@/lib/mourning';

export type Env = Record<string, string | undefined>;
export type BookingMode = 'bridge' | 'mock' | 'off';

/** Curated days: a few random times a day inside the team's windows (lib/booking/team-windows.ts). */
export type Curated = {
  /** Zone the windows are written in (Iran). */
  zone: string;
  /** Minutes after midnight in `zone`; a meeting must end by `to`. */
  windows: { from: number; to: number }[];
  /** Mixed into the daily draw; BOOKING_SLOT_SEED changes every day's picks. Not a secret. */
  seed: string;
};

export type Rules = {
  /** IANA zone the working hours are written in. DEFAULT America/Toronto. */
  zone: string;
  /** Working weekdays, 0 = Sunday. DEFAULT Monday–Friday. */
  days: number[];
  /** Working hours, minutes after midnight in `zone`. DEFAULT 09:00–17:00. */
  open: number;
  close: number;
  /** Meeting length in minutes. 60: the live free session. */
  durationMin: number;
  /** Minutes between slot starts. DEFAULT 60 (on the hour). */
  stepMin: number;
  /** Clear minutes required before and after any busy time. DEFAULT 15. */
  bufferMin: number;
  /** Earliest bookable start, hours from now. DEFAULT 24. */
  noticeHours: number;
  /** Dates with no slots (YYYY-MM-DD in `zone`): Ontario statutory holidays + BOOKING_HOLIDAYS (lib/booking/holidays.ts). */
  closed?: string[];
  /** Latest bookable day, days from today. DEFAULT 21. */
  maxDays: number;
  /** Most meetings of this kind on one day (in `zone`). Unset: no such limit. */
  perDay?: number;
  /** When set, the free session offers a few random times a day inside the team's windows. */
  curated?: Curated;
};

export const DEFAULT_RULES: Rules = {
  zone: 'America/Toronto',
  days: [1, 2, 3, 4, 5],
  open: 9 * 60,
  close: 17 * 60,
  durationMin: 60,
  stepMin: 60,
  bufferMin: 15,
  noticeHours: 24,
  maxDays: 21,
};

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function int(v: string | undefined, fallback: number, min: number, max: number): number {
  if (v === undefined || v.trim() === '') return fallback;
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}

/** «09:00» → 540, or null. */
export function parseClock(s: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h <= 24 && min < 60 && h * 60 + min <= 1440 ? h * 60 + min : null;
}

/** 17–20 Dey 1405 (lib/mourning.ts) are closed for every kind of session, whatever else is set. */
function withMourning(dates: string[]): string[] {
  return [...new Set([...dates, ...MOURNING_DAYS])].sort();
}

/** Rules from env, each invalid value falling back to its default (never a crash at request time). */
export function readRules(env: Env = process.env): Rules {
  const r: Rules = { ...DEFAULT_RULES };
  const zone = env.BOOKING_TZ?.trim();
  if (zone) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: zone });
      r.zone = zone;
    } catch {
      /* keep default */
    }
  }
  const days = env.BOOKING_DAYS?.split(',').map((d) => DAY_KEYS.indexOf(d.trim().toLowerCase().slice(0, 3))).filter((d) => d >= 0);
  if (days && days.length) r.days = [...new Set(days)].sort();
  const hours = env.BOOKING_HOURS?.split('-');
  if (hours?.length === 2) {
    const open = parseClock(hours[0]);
    const close = parseClock(hours[1]);
    if (open !== null && close !== null && close > open) {
      r.open = open;
      r.close = close;
    }
  }
  r.durationMin = int(env.BOOKING_SLOT_MIN, r.durationMin, 15, 240);
  // Slots must not overlap (security review L4): each start holds its own lock, so overlapping
  // ranges could both be booked. A step shorter than the meeting falls back to the meeting length.
  r.stepMin = int(env.BOOKING_STEP_MIN, r.durationMin, 15, 240);
  if (r.stepMin < r.durationMin) r.stepMin = r.durationMin;
  r.bufferMin = int(env.BOOKING_BUFFER_MIN, r.bufferMin, 0, 120);
  r.noticeHours = int(env.BOOKING_NOTICE_HOURS, r.noticeHours, 0, 24 * 14);
  r.maxDays = int(env.BOOKING_MAX_DAYS, r.maxDays, 1, 90);
  r.closed = withMourning(closedDates(new Date(), env));
  // Curated days (Farjad, 24 Dec 2026): on unless BOOKING_CURATED=0, which brings back BOOKING_HOURS.
  if (env.BOOKING_CURATED !== '0') {
    r.curated = { zone: TEAM_ZONE, windows: TEAM_WINDOWS.map(({ from, to }) => ({ from, to })), seed: env.BOOKING_SLOT_SEED?.trim() || 'visaroads' };
    if (!days?.length) r.days = [0, 1, 2, 3, 4, 5, 6];
    // The team works through Canada's holidays (Farjad, 24 Dec 2026): only BOOKING_HOLIDAYS closes a curated day.
    r.closed = withMourning(extraClosedDates(env));
  }
  return r;
}

/**
 * The idea-assessment session (Farjad, 22 Dec 2026): 30 minutes, every day
 * between 10:00 and 15:00 Toronto, at most two a day. Its hours are its own;
 * holidays, buffer, notice and window follow the shared rules above.
 */
export function ideaRules(env: Env = process.env): Rules {
  return { ...readRules(env), curated: undefined, closed: withMourning(closedDates(new Date(), env)), zone: 'America/Toronto', days: [0, 1, 2, 3, 4, 5, 6], open: 10 * 60, close: 15 * 60, durationMin: 30, stepMin: 30, perDay: 2 };
}

/** Which calendar answers: the real bridge, the in-memory mock, or none (Google's frame). */
export function bookingMode(env: Env = process.env): BookingMode {
  if (env.BOOKING_DISABLED === '1') return 'off';
  // Own booking is part of v2: with the switch off, the API and actions answer 404 too.
  if (!isSiteV2(env)) return 'off';
  const bridge = Boolean(env.BOOKING_CALENDAR_URL && env.BOOKING_CALENDAR_SECRET);
  const prod = env.NODE_ENV === 'production';
  // No signing key → no cancel link → Google's frame instead (checked here so it never fails mid-booking).
  if (!hasSigningKey(env)) return 'off';
  if (bridge && (prod || env.BOOKING_ALLOW_BRIDGE_IN_DEV === '1')) return 'bridge';
  if (!prod) return 'mock';
  return 'off';
}

/** Abuse limits (security review H1). Each counts bookings that reached the database and were not refused. */
export type Limits = {
  /** Bookings one IP (IPv6: one /64) may make in 24 hours. DEFAULT 3. */
  perIpDay: number;
  /** New bookings the whole site takes in 24 hours; past it, the page offers Telegram. DEFAULT 10. */
  dailyCap: number;
  /** Upcoming sessions one email may hold at once. DEFAULT 3. */
  perEmail: number;
};

export function readLimits(env: Env = process.env): Limits {
  return {
    perIpDay: int(env.BOOKING_MAX_PER_IP_DAY, 3, 1, 50),
    dailyCap: int(env.BOOKING_DAILY_CAP, 10, 1, 500),
    perEmail: int(env.BOOKING_MAX_PER_EMAIL, 3, 1, 20),
  };
}

/** Months a booking row is kept after its meeting. DEFAULT 12 (spec 19-1 §11.5). */
export function retentionMonths(env: Env = process.env): number {
  return int(env.BOOKING_RETENTION_MONTHS, 12, 1, 60);
}

/** Version of the consent text the visitor agreed to; bump when the wording changes. */
export const CONSENT_VERSION = 'fa-2026-12-14b';
/** The same for the idea-assessment session's own wording. */
export const IDEA_CONSENT_VERSION = 'fa-idea-2026-12-22';

/**
 * The team members invited to every booked meeting (15 Dec 2026, Farjad):
 * BOOKING_TEAM_GUESTS, comma-separated emails, kept in the environment so
 * personal addresses never sit in this public repository. At most eight.
 */
export function teamGuests(env: Env = process.env): string[] {
  return String(env.BOOKING_TEAM_GUESTS ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter((e) => /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(e))
    .filter((e, i, all) => all.indexOf(e) === i)
    .slice(0, 8);
}
