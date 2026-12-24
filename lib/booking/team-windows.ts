// ============================================================================
// lib/booking/team-windows.ts
// The team's three daily windows for the free session (Farjad, 24 Dec 2026),
// written on Iran's clock. They decide both which times the booking page can
// offer and who is sure to be in the meeting, and who may join:
//   10:00–12:00  Hamid is there; Mohsen or Mohammad Ali may join; Farjad is not.
//   12:00–17:00  Mohsen is there; Farjad is not; the others may join.
//   18:00–01:00  Farjad and Mohsen are there; the others may join (the hour
//                after midnight is its own window, 'late', on the next date).
// Pure and client-safe: the booking page reads it to show «چه کسانی در جلسه‌اند».
// ============================================================================

export const TEAM_ZONE = 'Asia/Tehran';

export type TeamWindow = {
  id: 'late' | 'morning' | 'midday' | 'evening';
  /** Minutes after midnight on Iran's clock; a meeting must end by `to`. */
  from: number;
  to: number;
  /** Team member ids (content/team.ts) sure to be in the meeting. */
  sure: string[];
  /** Who may join: a list, or 'rest' = everyone with meeting details, less `sure` and `absent`. */
  maybe: string[] | 'rest';
  /** Never in a meeting in this window, even under 'rest'. */
  absent?: string[];
};

export const TEAM_WINDOWS: TeamWindow[] = [
  { id: 'late', from: 0, to: 60, sure: ['farjad', 'mohsen'], maybe: 'rest' },
  { id: 'morning', from: 10 * 60, to: 12 * 60, sure: ['hamid'], maybe: ['mohsen', 'mohammadali'], absent: ['farjad'] },
  { id: 'midday', from: 12 * 60, to: 17 * 60, sure: ['mohsen'], maybe: 'rest', absent: ['farjad'] },
  { id: 'evening', from: 18 * 60, to: 24 * 60, sure: ['farjad', 'mohsen'], maybe: 'rest' },
];

/** Minutes after midnight on a zone's wall clock. */
function minuteIn(t: number, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return (n('hour') % 24) * 60 + n('minute');
}

/** The window a meeting starting at `t` falls in, or null. */
export function windowAt(t: number, windows: readonly TeamWindow[] = TEAM_WINDOWS, zone = TEAM_ZONE): TeamWindow | null {
  const m = minuteIn(t, zone);
  return windows.find((w) => m >= w.from && m < w.to) ?? null;
}
