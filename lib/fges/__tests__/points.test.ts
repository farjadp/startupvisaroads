import { describe, expect, it } from 'vitest';
import { EMPTY, MAX_TOTAL, SECTION_MAX, SECTIONS, hints, score, type Answers } from '@/lib/fges/points';
import { FUNDS, COMMUNITIES, fundsFor } from '@/lib/fges/funds';

const BEST: Answers = {
  area: 'urban', clb: 'clb8', degree: 'doctorate', recent: true, stem: true, business: true,
  experience: 'over2', owner: true, plan: true, invest: 'i4', extra: 'e4', jobs: 'j3',
};
const FLOOR: Answers = {
  ...EMPTY, area: 'urban', clb: 'clb5', degree: 'bachelor', experience: 'm6', plan: true, invest: 'i1', extra: 'e0', jobs: 'j0',
};

describe('FGES points grid (alberta.ca Table 3, checked 2026-12-02)', () => {
  it('section maxima add up to the 200 Alberta publishes', () => {
    expect(SECTIONS.reduce((n, s) => n + SECTION_MAX[s], 0)).toBe(200);
    expect(MAX_TOTAL).toBe(200);
    expect(SECTION_MAX).toEqual({ language: 30, education: 35, experience: 35, plan: 40, invest: 25, extra: 20, jobs: 15 });
  });

  it('the best possible file reaches exactly 200, in either area', () => {
    expect(score(BEST).total).toBe(200);
    expect(score({ ...BEST, area: 'regional' }).total).toBe(200);
  });

  it('a file on every minimum scores 65', () => {
    expect(score(FLOOR).total).toBe(65);
  });

  it('nothing answered is zero, not a hidden minimum', () => {
    expect(score(EMPTY).total).toBe(0);
    expect(score(EMPTY).answered).toBe(0);
  });

  it.each([['clb5', 10], ['clb6', 15], ['clb7', 20], ['clb8', 30], ['below', 0]] as const)('language %s = %i', (clb, pts) => {
    expect(score({ ...EMPTY, clb }).sections.language).toBe(pts);
  });

  it.each([['m6', 5], ['under1', 10], ['y1to2', 15], ['over2', 20], ['less', 0]] as const)('experience %s = %i', (experience, pts) => {
    expect(score({ ...EMPTY, experience }).sections.experience).toBe(pts);
  });

  it('education extras need a degree to attach to', () => {
    expect(score({ ...EMPTY, recent: true, stem: true, business: true }).sections.education).toBe(0);
    expect(score({ ...EMPTY, degree: 'master', recent: true, stem: true }).sections.education).toBe(25);
  });

  it('owner points need experience to attach to', () => {
    expect(score({ ...EMPTY, owner: true }).sections.experience).toBe(0);
    expect(score({ ...EMPTY, owner: true, experience: 'less' }).sections.experience).toBe(0);
  });

  it('separates points from facts and points from promises', () => {
    const s = score(BEST);
    expect(s.promised).toBe(25 + 20 + 15);
    expect(score(FLOOR).promised).toBe(5);
  });

  it('hints add up: applying one raises the total by exactly its gain', () => {
    for (const h of hints(FLOOR)) {
      expect(score({ ...FLOOR, ...h.patch }).total - score(FLOOR).total).toBe(h.gain);
    }
    expect(hints(BEST)).toEqual([]);
  });

  it('hints never ask for a different degree date or field: those are facts', () => {
    expect(hints(FLOOR).map((h) => h.section)).not.toContain('education');
  });

  it('hints mark investment and hiring as promises', () => {
    const byId = Object.fromEntries(hints(FLOOR).map((h) => [h.section, h.promise]));
    expect(byId).toEqual({ language: false, experience: false, invest: true, extra: true, jobs: true });
  });
});

describe('settlement funds (alberta.ca, six months)', () => {
  it('has seven family sizes by five community sizes', () => {
    expect(FUNDS).toHaveLength(7);
    expect(COMMUNITIES).toHaveLength(5);
    FUNDS.forEach((r) => expect(r).toHaveLength(5));
  });
  it('matches the published corners', () => {
    expect(fundsFor(1, 0)).toBe(8922);
    expect(fundsFor(1, 4)).toBe(12960);
    expect(fundsFor(4, 3)).toBe(24084);
    expect(fundsFor(7, 0)).toBe(23611);
    expect(fundsFor(7, 4)).toBe(34299);
  });
  it('rises with every extra family member', () => {
    for (let c = 0; c < 5; c++) for (let f = 2; f <= 7; f++) expect(fundsFor(f, c)).toBeGreaterThan(fundsFor(f - 1, c));
  });
});
