// ============================================================================
// lib/linkedin/schedule.ts
// When the page posts. Since 9 Dec 2026 Farjad wants three a day, every day:
// 08:30, 12:30 and 17:30 Toronto by default. Both lists are settings
// (LINKEDIN_POST_DAYS, LINKEDIN_POST_TIME = "08:30, 12:30, 17:30").
// Pure; the queue asks it for the next free slot.
// ============================================================================
export const TZ = 'America/Toronto';
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export type DayName = (typeof DAY_NAMES)[number];

export type SlotTime = { hour: number; minute: number };
export type Cadence = { days: DayName[]; times: SlotTime[] };
export const DEFAULT_CADENCE: Cadence = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  times: [
    { hour: 8, minute: 30 },
    { hour: 12, minute: 30 },
    { hour: 17, minute: 30 },
  ],
};
/** Two posts closer than this are never scheduled or published. */
export const MIN_GAP_MS = 2 * 3_600_000;

const hhmm = (t: SlotTime) => `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;
export const formatTimes = (times: SlotTime[]) => times.map(hhmm).join(', ');

/** "Mon,Tue" + "08:30, 12:30" → a cadence, falling back field by field to the default. */
export function parseCadence(days?: string, time?: string): Cadence {
  const d = (days ?? '')
    .split(/[,\s]+/)
    .map((s) => s.slice(0, 1).toUpperCase() + s.slice(1, 3).toLowerCase())
    .filter((s): s is DayName => (DAY_NAMES as readonly string[]).includes(s));
  const times = (time ?? '')
    .split(/[,\s]+/)
    .map((t) => /^(\d{1,2}):(\d{2})$/.exec(t))
    .filter((m): m is RegExpExecArray => !!m && Number(m[1]) < 24 && Number(m[2]) < 60)
    .map((m) => ({ hour: Number(m[1]), minute: Number(m[2]) }));
  const unique = [...new Map(times.map((t) => [hhmm(t), t])).values()].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
  return {
    days: d.length ? DAY_NAMES.filter((n) => d.includes(n)) : DEFAULT_CADENCE.days,
    times: unique.length ? unique : DEFAULT_CADENCE.times,
  };
}

/** Toronto's wall-clock fields for an instant. */
function torontoParts(at: Date) {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hourCycle: 'h23',
  }).formatToParts(at);
  const get = (t: string) => p.find((x) => x.type === t)!.value;
  return { y: +get('year'), mo: +get('month'), d: +get('day'), h: +get('hour'), mi: +get('minute'), wd: get('weekday') as DayName };
}

/** The instant at which Toronto's clock reads y-mo-d h:mi. Handles EST/EDT. */
export function torontoTime(y: number, mo: number, d: number, h: number, mi: number): Date {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  // Toronto is UTC-5 or UTC-4; correct the guess by the offset seen there.
  let t = guess + 5 * 3_600_000;
  for (let i = 0; i < 2; i++) {
    const p = torontoParts(new Date(t));
    const seen = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi);
    t += guess - seen;
  }
  return new Date(t);
}

/** Calendar day in Toronto, as YYYY-MM-DD. */
export function torontoDay(at: Date): string {
  const p = torontoParts(at);
  return `${p.y}-${String(p.mo).padStart(2, '0')}-${String(p.d).padStart(2, '0')}`;
}

/** The next `count` posting slots strictly after `after`. */
export function upcomingSlots(after: Date, cadence: Cadence, count: number): Date[] {
  const out: Date[] = [];
  const start = torontoParts(after);
  for (let i = 0; out.length < count && i < 60; i++) {
    const noonUtc = Date.UTC(start.y, start.mo - 1, start.d + i, 12);
    const p = torontoParts(new Date(noonUtc));
    if (!cadence.days.includes(p.wd)) continue;
    for (const t of cadence.times) {
      const slot = torontoTime(p.y, p.mo, p.d, t.hour, t.minute);
      if (slot.getTime() > after.getTime() && out.length < count) out.push(slot);
    }
  }
  return out;
}

/** The first slot after `after` with no post booked within MIN_GAP_MS of it. */
export function nextFreeSlot(after: Date, cadence: Cadence, booked: Date[]): Date | null {
  return (
    upcomingSlots(after, cadence, 90).find((s) => booked.every((b) => Math.abs(b.getTime() - s.getTime()) >= MIN_GAP_MS)) ?? null
  );
}

/** Monday 00:00 Toronto of the week containing `at`, as a day key range start. */
export function torontoWeekKey(at: Date): string {
  const p = torontoParts(at);
  const idx = DAY_NAMES.indexOf(p.wd);
  const back = (idx + 6) % 7; // days since Monday
  const monday = new Date(Date.UTC(p.y, p.mo - 1, p.d - back, 12));
  return monday.toISOString().slice(0, 10);
}
