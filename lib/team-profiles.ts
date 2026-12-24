// ============================================================================
// lib/team-profiles.ts
// Team details Farjad edits in admin «همکاران» (model TeamProfile): name,
// role, LinkedIn and booking attendance. A set field overrides content/team.ts;
// an empty one keeps the file's value. Validation lives here so the admin
// action and the tests share it.
// ============================================================================
import type { TeamMember } from '@/content/team';

export type ProfileRow = {
  memberId: string;
  name: string | null;
  nameFa: string | null;
  role: string | null;
  roleFa: string | null;
  linkedin: string | null;
  meetingKind: string | null;
  meetingZone: string | null;
  meetingFrom: number | null;
  meetingTo: number | null;
};

export type ProfileInput = Omit<ProfileRow, 'memberId'>;

const blank = (s: string | null | undefined) => (s ?? '').trim() || null;

/** `content/team.ts` member with the admin profile laid over it. */
export function applyProfile(m: TeamMember, p: ProfileRow | undefined): TeamMember {
  if (!p) return m;
  const out: TeamMember = {
    ...m,
    name: blank(p.name) ?? m.name,
    nameFa: blank(p.nameFa) ?? m.nameFa,
    role: blank(p.role) ?? m.role,
    roleFa: blank(p.roleFa) ?? m.roleFa,
    linkedin: blank(p.linkedin) ?? m.linkedin,
  };
  if (p.meetingKind === 'none') delete out.meeting;
  else if (p.meetingKind === 'maybe') out.meeting = { kind: 'maybe' };
  else if (p.meetingKind === 'sure' && p.meetingZone && p.meetingFrom != null && p.meetingTo != null) {
    out.meeting = { kind: 'sure', zone: p.meetingZone, from: p.meetingFrom, to: p.meetingTo };
  }
  return out;
}

export function validZone(z: string): boolean {
  try {
    new Intl.DateTimeFormat('en-GB', { timeZone: z });
    return z.includes('/');
  } catch {
    return false;
  }
}

/** Checks an admin form; returns the clean input or a Persian error. */
export function cleanProfile(raw: Partial<Record<keyof ProfileInput, unknown>>): { ok: true; value: ProfileInput } | { ok: false; error: string } {
  const str = (v: unknown, max: number) => {
    const s = typeof v === 'string' ? v.trim() : '';
    return s ? s.slice(0, max) : null;
  };
  const linkedin = str(raw.linkedin, 300);
  if (linkedin && !/^https:\/\/([a-z]{2,3}\.)?linkedin\.com\/(in|company)\/[^\s?#]+\/?$/i.test(linkedin)) {
    return { ok: false, error: 'لینک لینکدین باید به شکل https://www.linkedin.com/in/… باشد.' };
  }
  const kindRaw = str(raw.meetingKind, 10);
  const meetingKind = kindRaw === 'sure' || kindRaw === 'maybe' || kindRaw === 'none' ? kindRaw : null;
  let meetingZone: string | null = null;
  let meetingFrom: number | null = null;
  let meetingTo: number | null = null;
  if (meetingKind === 'sure') {
    meetingZone = str(raw.meetingZone, 64);
    const hour = (v: unknown) => {
      const n = typeof v === 'number' ? v : Number(v);
      return Number.isInteger(n) && n >= 0 && n <= 24 ? n : null;
    };
    meetingFrom = hour(raw.meetingFrom);
    meetingTo = hour(raw.meetingTo);
    if (!meetingZone || !validZone(meetingZone)) return { ok: false, error: 'منطقه‌ی زمانی را از فهرست انتخاب کنید.' };
    if (meetingFrom == null || meetingTo == null || meetingFrom === meetingTo) return { ok: false, error: 'ساعت شروع و پایان حضور را درست وارد کنید (۰ تا ۲۴، و متفاوت).' };
  }
  return {
    ok: true,
    value: {
      name: str(raw.name, 80),
      nameFa: str(raw.nameFa, 80),
      role: str(raw.role, 120),
      roleFa: str(raw.roleFa, 120),
      linkedin,
      meetingKind,
      meetingZone,
      meetingFrom,
      meetingTo,
    },
  };
}
