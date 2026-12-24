import { describe, expect, it } from 'vitest';
import { applyProfile, cleanProfile, type ProfileRow } from '../team-profiles';
import { TEAM_MEMBERS } from '@/content/team';
import { toAttendee, whoAttends } from '../booking/attendance';

const empty: Omit<ProfileRow, 'memberId'> = { name: null, nameFa: null, role: null, roleFa: null, linkedin: null, meetingKind: null, meetingZone: null, meetingFrom: null, meetingTo: null };
const farjad = TEAM_MEMBERS.find((m) => m.id === 'farjad')!;
const hadi = TEAM_MEMBERS.find((m) => m.id === 'hadi')!;

describe('team profiles from admin', () => {
  it('keeps file values for empty fields and overrides set ones', () => {
    const m = applyProfile(farjad, { memberId: 'farjad', ...empty, roleFa: 'منتور', linkedin: 'https://www.linkedin.com/in/x/' });
    expect(m.nameFa).toBe(farjad.nameFa);
    expect(m.roleFa).toBe('منتور');
    expect(m.linkedin).toBe('https://www.linkedin.com/in/x/');
    expect(m.meeting).toEqual(farjad.meeting);
  });

  it('attendance: none hides, maybe lists, sure sets hours', () => {
    expect(applyProfile(farjad, { memberId: 'farjad', ...empty, meetingKind: 'none' }).meeting).toBeUndefined();
    expect(applyProfile(farjad, { memberId: 'farjad', ...empty, meetingKind: 'maybe' }).meeting).toEqual({ kind: 'maybe' });
    const sure = applyProfile(hadi, { memberId: 'hadi', ...empty, meetingKind: 'sure', meetingZone: 'Asia/Tehran', meetingFrom: 9, meetingTo: 18 });
    expect(sure.meeting).toEqual({ kind: 'sure', zone: 'Asia/Tehran', from: 9, to: 18 });
    // 10:00 Tehran = 06:30 UTC: Hadi is now sure.
    expect(whoAttends(Date.parse('2027-01-12T06:30:00Z'), [toAttendee(sure)], []).sure.map((x) => x.id)).toEqual(['hadi']);
  });

  it('rejects a link that is not a LinkedIn profile', () => {
    expect(cleanProfile({ linkedin: 'https://evil.example/in/x' }).ok).toBe(false);
    expect(cleanProfile({ linkedin: 'javascript:alert(1)' }).ok).toBe(false);
    expect(cleanProfile({ linkedin: 'https://www.linkedin.com/in/farjad/' }).ok).toBe(true);
  });

  it('sure needs a real zone and two different hours', () => {
    expect(cleanProfile({ meetingKind: 'sure', meetingZone: 'Mars/Base', meetingFrom: 9, meetingTo: 17 }).ok).toBe(false);
    expect(cleanProfile({ meetingKind: 'sure', meetingZone: 'Europe/Helsinki', meetingFrom: 9, meetingTo: 9 }).ok).toBe(false);
    expect(cleanProfile({ meetingKind: 'sure', meetingZone: 'Europe/Helsinki', meetingFrom: 25, meetingTo: 9 }).ok).toBe(false);
    const ok = cleanProfile({ meetingKind: 'sure', meetingZone: 'Europe/Helsinki', meetingFrom: '20', meetingTo: '2' });
    expect(ok.ok && ok.value.meetingFrom === 20 && ok.value.meetingTo === 2).toBe(true);
  });

  it('drops hours when attendance is not sure, and unknown kinds', () => {
    const c = cleanProfile({ meetingKind: 'maybe', meetingZone: 'Europe/Helsinki', meetingFrom: 9, meetingTo: 17 });
    expect(c.ok && c.value.meetingZone === null && c.value.meetingFrom === null).toBe(true);
    const d = cleanProfile({ meetingKind: 'boss' });
    expect(d.ok && d.value.meetingKind === null).toBe(true);
  });
});
