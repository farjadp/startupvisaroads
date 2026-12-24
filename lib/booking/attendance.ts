// ============================================================================
// lib/booking/attendance.ts
// «Who attends» for a booking slot: the team members sure to be in a session
// at that instant (inside their own hours, on their own wall clock) and those
// who may join. Pure: the data is content/team.ts `meeting`, the clock is Intl.
// ============================================================================
import type { TeamMember } from '@/content/team';

/** What the booking page needs of a person; plain data, so it crosses to the client. */
export type Attendee = Pick<TeamMember, 'id' | 'name' | 'nameFa' | 'role' | 'roleFa' | 'photo' | 'linkedin' | 'meeting'>;

export const toAttendee = ({ id, name, nameFa, role, roleFa, photo, linkedin, meeting }: TeamMember): Attendee => ({
  id, name, nameFa, role, roleFa, photo, linkedin, meeting,
});

/** Hour on a zone's wall clock, with minutes as a fraction (14:30 → 14.5). */
export function hourIn(t: number, zone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return (n('hour') % 24) + n('minute') / 60;
}

/** Inside [from, to) on the wall clock; to < from wraps past midnight. */
export function insideHours(h: number, from: number, to: number): boolean {
  return from <= to ? h >= from && h < to : h >= from || h < to;
}

export function whoAttends(t: number, crew: Attendee[]): { sure: Attendee[]; maybe: Attendee[] } {
  const sure: Attendee[] = [];
  const maybe: Attendee[] = [];
  for (const m of crew) {
    if (!m.meeting) continue;
    if (m.meeting.kind === 'maybe') maybe.push(m);
    else if (insideHours(hourIn(t, m.meeting.zone), m.meeting.from, m.meeting.to)) sure.push(m);
  }
  return { sure, maybe };
}
