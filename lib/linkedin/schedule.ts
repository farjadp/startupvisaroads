// ============================================================================
// lib/linkedin/schedule.ts
// When the page posts: Tuesday to Thursday, 08:00–10:00 Toronto time, at most
// one a day. Pure; the queue asks it for the next free slot.
//
// Three days with one post a day is three a week. A fourth needs a fourth
// day: add Mon or Fri to the LINKEDIN_POST_DAYS setting.
// ============================================================================

export const TZ = 'America/Toronto';
export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
export type DayName = (typeof DAY_NAMES)[number];

export type Cadence = { days: DayName[]; hour: number; minute: number };
export const DEFAULT_CADENCE: Cadence = { days: ['Tue', 'Wed', 'Thu'], hour: 8, minute: 30 };

/** "Tue,Wed,Thu" + "08:30" → a cadence, falling back field by field to the default. */
export function parseCadence(days?: string, time?: string): Cadence {
  const d = (days ?? '')
    .split(/[,\s]+/)
    .map((s) => s.slice(0, 1).toUpperCase() + s.slice(1, 3).toLowerCase())
    .filter((s): s is DayName => (DAY_NAMES as readonly string[]).includes(s));
  const m = /^(\d{1,2}):(\d{2})$/.exec(time?.trim() ?? '');
  const hour = m ? Number(m[1]) : DEFAULT_CADENCE.hour;
  const minute = m ? Number(m[2]) : DEFAULT_CADENCE.minute;
  const valid = m && hour >= 0 && hour < 24 && minute < 60;
  return {
    days: d.length ? [...new Set(d)] : DEFAULT_CADENCE.days,
    hour: valid ? hour : DEFAULT_CADENCE.hour,
    minute: valid ? minute : DEFAULT_CADENCE.minute,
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

/** Calendar day in Toronto, as YYYY-MM-DD — the "one a day" key. */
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
    const slot = torontoTime(p.y, p.mo, p.d, cadence.hour, cadence.minute);
    if (slot.getTime() > after.getTime()) out.push(slot);
  }
  return out;
}

/** The first slot after `after` whose Toronto day has nothing booked yet. */
export function nextFreeSlot(after: Date, cadence: Cadence, booked: Date[]): Date | null {
  const taken = new Set(booked.map(torontoDay));
  return upcomingSlots(after, cadence, 30).find((s) => !taken.has(torontoDay(s))) ?? null;
}

/** Monday 00:00 Toronto of the week containing `at`, as a day key range start. */
export function torontoWeekKey(at: Date): string {
  const p = torontoParts(at);
  const idx = DAY_NAMES.indexOf(p.wd);
  const back = (idx + 6) % 7; // days since Monday
  const monday = new Date(Date.UTC(p.y, p.mo - 1, p.d - back, 12));
  return monday.toISOString().slice(0, 10);
}
