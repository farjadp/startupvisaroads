import { describe, expect, it } from 'vitest';
import { hourIn, insideHours, toAttendee, whoAttends } from '../attendance';
import { TEAM_MEMBERS } from '@/content/team';

const crew = TEAM_MEMBERS.map(toAttendee);
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe('who attends a booking slot', () => {
  it('reads the hour on the zone wall clock', () => {
    expect(hourIn(Date.parse('2027-01-12T15:30:00Z'), 'America/Toronto')).toBe(10.5);
  });

  it('handles hours that wrap past midnight', () => {
    expect(insideHours(23, 20, 2)).toBe(true);
    expect(insideHours(1, 20, 2)).toBe(true);
    expect(insideHours(3, 20, 2)).toBe(false);
  });

  it('2 a.m. Toronto (10:30 Tehran): Mohsen sure, Farjad absent', () => {
    const { sure } = whoAttends(Date.parse('2027-01-12T07:00:00Z'), crew, []);
    expect(ids(sure)).toEqual(['mohsen']);
  });

  it('a Toronto afternoon that is still evening in Finland: both sure', () => {
    const { sure } = whoAttends(Date.parse('2027-01-12T15:00:00Z'), crew, []);
    expect(ids(sure)).toEqual(['farjad', 'mohsen']);
  });

  it('lists only mentors marked maybe; never Iman or Raham', () => {
    const { maybe } = whoAttends(Date.parse('2027-01-12T15:00:00Z'), crew, []);
    expect(ids(maybe)).toEqual(['meysam', 'hamid', 'mohammadali', 'hadi']);
  });
});
