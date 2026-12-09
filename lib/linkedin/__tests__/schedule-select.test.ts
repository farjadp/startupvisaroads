import { describe, it, expect } from 'vitest';
import { parseCadence, upcomingSlots, nextFreeSlot, torontoTime, torontoDay, DEFAULT_CADENCE } from '../schedule';
import { classify, score, pickBest, type Candidate } from '../select';

describe('schedule', () => {
  it('converts Toronto wall time across EST and EDT', () => {
    expect(torontoTime(2026, 12, 9, 8, 30).toISOString()).toBe('2026-12-09T13:30:00.000Z'); // EST, UTC-5
    expect(torontoTime(2027, 7, 6, 8, 30).toISOString()).toBe('2027-07-06T12:30:00.000Z'); // EDT, UTC-4
  });
  it('gives Tue/Wed/Thu 08:30 Toronto slots by default', () => {
    // Wednesday 9 Dec 2026, 14:00 UTC = 09:00 Toronto: today's slot has passed.
    const slots = upcomingSlots(new Date('2026-12-09T14:00:00Z'), DEFAULT_CADENCE, 3).map((d) => d.toISOString());
    expect(slots).toEqual(['2026-12-10T13:30:00.000Z', '2026-12-15T13:30:00.000Z', '2026-12-16T13:30:00.000Z']);
  });
  it('keeps every slot between 08:00 and 10:00 Toronto', () => {
    for (const s of upcomingSlots(new Date('2026-12-01T00:00:00Z'), DEFAULT_CADENCE, 30)) {
      const h = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Toronto', hour: '2-digit', hourCycle: 'h23' }).format(s));
      expect(h >= 8 && h < 10).toBe(true);
    }
  });
  it('books at most one post a day', () => {
    const after = new Date('2026-12-09T14:00:00Z');
    const booked = [new Date('2026-12-10T13:30:00Z')];
    expect(nextFreeSlot(after, DEFAULT_CADENCE, booked)!.toISOString()).toBe('2026-12-15T13:30:00.000Z');
    expect(torontoDay(new Date('2026-12-10T04:00:00Z'))).toBe('2026-12-09'); // 23:00 Toronto the day before
  });
  it('parses the settings and falls back safely', () => {
    expect(parseCadence('mon, tue,Wed,thu', '09:15')).toEqual({ days: ['Mon', 'Tue', 'Wed', 'Thu'], hour: 9, minute: 15 });
    expect(parseCadence('', 'nonsense')).toEqual(DEFAULT_CADENCE);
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
  it('skips "other" pages and anything older than three weeks', () => {
    expect(score(c('How the Finland Startup Permit Shapes Helsinki’s Startup Ecosystem', 1), NOW)).toBe(0);
    expect(score(c('IRCC Access-Card System Hacked', 30), NOW)).toBe(0);
  });
  it('leans towards Canada and fresh news', () => {
    const best = pickBest([c('Study in Italy: requirements for students', 1), c('IRCC Access-Card System Hacked', 3)], NOW);
    expect(best!.title).toBe('IRCC Access-Card System Hacked');
  });
  it('mixes the week: one case study at most', () => {
    const cs = c('Unreasonable Delay in Study Permit Processing', 2, 'case-study');
    expect(score(cs, NOW, ['case-study'])).toBeLessThanOrEqual(0);
    expect(pickBest([cs, c('Manitoba December 2026 PNP Draw', 4)], NOW, ['case-study'])!.sourceType).toBe('article');
  });
});
