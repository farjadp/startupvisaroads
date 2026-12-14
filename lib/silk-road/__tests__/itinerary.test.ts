import { describe, it, expect } from 'vitest';
import { home } from '@/content/fa/home';
import { page as mentorship } from '@/content/fa/mentorship';
import { servicesStops, mentorshipStops, parseWeek, joinWeek, servicesTicks, cumulative, WEEK_TICKS } from '../itinerary';

const weeks = mentorship.sections[1].bullets ?? [];
const sheet = mentorship.sections[2].bullets ?? [];

describe('services itinerary (spec 05 §5.1)', () => {
  const stops = servicesStops({ roadmap: home.hero.roadmap, method: home.method, ticker: home.ticker });

  it('has three stops built only from live strings', () => {
    expect(stops).toHaveLength(3);
    stops.forEach((s, i) => {
      expect(s.label).toBe(home.hero.roadmap.steps[i].title);
      expect(s.output).toBe(home.hero.roadmap.steps[i].output);
      expect(s.team).toBe(home.method.steps[i].body);
      expect(s.sub).toBe(home.method.steps[i].title);
    });
  });

  it('ticks every ticker word by the stop whose output names it, cumulatively', () => {
    expect(stops[2].ticks).toEqual(home.ticker.map((_, k) => k));
    for (let i = 1; i < 3; i++) for (const k of stops[i - 1].ticks) expect(stops[i].ticks).toContain(k);
    expect(stops[0].ticks.length).toBeGreaterThan(0);
  });

  it('throws when a ticker word is produced by no stop, or the step counts drift', () => {
    expect(() => servicesTicks(['a', 'b'], ['a', 'z'])).toThrow(/z/);
    expect(() => servicesStops({ roadmap: { steps: home.hero.roadmap.steps.slice(0, 2) }, method: home.method, ticker: home.ticker })).toThrow();
  });

  it('cumulative keeps earlier ticks', () => {
    expect(cumulative([[2], [], [0, 1]])).toEqual([[2], [2], [0, 1, 2]]);
  });
});

describe('mentorship itinerary', () => {
  it('parses all eight live week bullets and rebuilds each exactly', () => {
    expect(weeks).toHaveLength(8);
    for (const b of weeks) expect(joinWeek(parseWeek(b))).toBe(b);
  });

  it('maps weeks to every sheet item exactly once and ends with all ticked', () => {
    const stops = mentorshipStops(weeks, sheet.length);
    expect(sheet).toHaveLength(7);
    expect(stops).toHaveLength(8);
    expect(stops[7].ticks).toEqual(sheet.map((_, k) => k));
    expect(new Set(WEEK_TICKS.flat()).size).toBe(sheet.length);
  });

  it('throws on a bullet that no longer parses', () => {
    expect(() => parseWeek('هفته‌ی ۱ بدون ساختار')).toThrow();
    expect(() => mentorshipStops(weeks.slice(0, 7), sheet.length)).toThrow();
  });
});
