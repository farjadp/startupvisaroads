import { describe, it, expect } from 'vitest';
import { parseCadence, upcomingSlots, nextFreeSlot, torontoTime, torontoDay, DEFAULT_CADENCE, formatTimes } from '../schedule';
import { classify, score, pickBest, type Candidate } from '../select';

describe('schedule', () => {
  it('converts Toronto wall time across EST and EDT', () => {
    expect(torontoTime(2026, 12, 9, 8, 30).toISOString()).toBe('2026-12-09T13:30:00.000Z'); // EST, UTC-5
    expect(torontoTime(2027, 7, 6, 8, 30).toISOString()).toBe('2027-07-06T12:30:00.000Z'); // EDT, UTC-4
  });
  it('gives three Toronto slots a day, every day, by default', () => {
    // Wednesday 9 Dec 2026, 14:00 UTC = 09:00 Toronto: this morning's slot has passed.
    const slots = upcomingSlots(new Date('2026-12-09T14:00:00Z'), DEFAULT_CADENCE, 4).map((d) => d.toISOString());
    expect(slots).toEqual(['2026-12-09T17:30:00.000Z', '2026-12-09T22:30:00.000Z', '2026-12-10T13:30:00.000Z', '2026-12-10T17:30:00.000Z']);
    expect(formatTimes(DEFAULT_CADENCE.times)).toBe('08:30, 12:30, 17:30');
  });
  it('fills 21 slots a week', () => {
    const slots = upcomingSlots(new Date('2026-12-14T05:00:00Z'), DEFAULT_CADENCE, 60).filter((s) => s < new Date('2026-12-21T05:00:00Z'));
    expect(slots).toHaveLength(21);
  });
  it('never books two posts within two hours', () => {
    const after = new Date('2026-12-09T14:00:00Z');
    const booked = [new Date('2026-12-09T17:30:00Z'), new Date('2026-12-09T19:00:00Z')];
    expect(nextFreeSlot(after, DEFAULT_CADENCE, booked)!.toISOString()).toBe('2026-12-09T22:30:00.000Z');
    expect(torontoDay(new Date('2026-12-10T04:00:00Z'))).toBe('2026-12-09'); // 23:00 Toronto the day before
  });
  it('parses the settings and falls back safely', () => {
    expect(parseCadence('mon, tue,Wed,thu', '17:00, 09:15')).toEqual({
      days: ['Mon', 'Tue', 'Wed', 'Thu'],
      times: [
        { hour: 9, minute: 15 },
        { hour: 17, minute: 0 },
      ],
    });
    expect(parseCadence('', 'nonsense')).toEqual(DEFAULT_CADENCE);
    expect(parseCadence('Fri', '25:00').times).toEqual(DEFAULT_CADENCE.times);
  });
});

const NOW = new Date('2026-12-09T14:00:00Z');
const c = (title: string, daysAgo: number, sourceType: Candidate['sourceType'] = 'article'): Candidate => ({
  sourceType,
  sourceId: title,
  title,
  url: 'https://visaroads.com/x',
  publishedAt: new Date(NOW.getTime() - daysAgo * 86_400_000),
});

describe('select', () => {
  it('classifies the four kinds', () => {
    expect(classify(c('IRCC Access-Card System Hacked: What Is Known', 3))).toBe('news');
    expect(classify(c('Express Entry High-Wage Points, One Month In: The Rules, the List and the First Draws', 5))).toBe('news');
    expect(classify(c('E-2 Visa Requirements for Iranian Founders Applying via Türkiye', 2))).toBe('explainer');
    expect(classify(c('Preparing for Canada’s High Impact Start-up Pilot: Four Things', 1))).toBe('guide');
    expect(classify(c('Unreasonable Delay in Study Permit Processing', 10, 'case-study'))).toBe('case-study');
    expect(classify(c('New Brunswick Raises Residency Bar', 1))).toBe('news'); // "Raises", not "New"
    expect(classify(c('How the Finland Startup Permit Shapes Helsinki’s Startup Ecosystem', 1))).toBe('other');
  });
  it('drops stale news but brings back older evergreen pages', () => {
    expect(score(c('IRCC Access-Card System Hacked', 30), NOW)).toBe(0);
    expect(score(c('E-2 Visa Requirements for Iranian Founders', 300), NOW)).toBeGreaterThan(0);
    expect(score(c('How the Finland Startup Permit Shapes Helsinki’s Startup Ecosystem', 100), NOW)).toBeGreaterThan(0);
    expect(score(c('E-2 Visa Requirements for Iranian Founders', 800), NOW)).toBe(0);
  });
  it('leans towards Canada and fresh news', () => {
    const best = pickBest([c('Study in Italy: requirements for students', 1), c('IRCC Access-Card System Hacked', 3)], NOW);
    expect(best!.title).toBe('IRCC Access-Card System Hacked');
  });
  it('mixes the week: at most three case studies, and never runs dry', () => {
    const cs = c('Unreasonable Delay in Study Permit Processing', 2, 'case-study');
    expect(score(cs, NOW, ['case-study', 'case-study'])).toBeGreaterThan(0);
    expect(score(cs, NOW, ['case-study', 'case-study', 'case-study'])).toBe(0);
    const busy = Array(20).fill('explainer');
    expect(score(c('E-2 Visa Requirements for Iranian Founders', 400), NOW, busy)).toBeGreaterThan(0);
    expect(pickBest([cs, c('Manitoba December 2026 PNP Draw', 4)], NOW, ['case-study', 'case-study', 'case-study'])!.sourceType).toBe('article');
  });
});
