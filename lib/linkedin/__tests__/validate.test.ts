import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import path from 'path';
import { shapeIssues, postIssues, figures, unsourcedFigures } from '../validate';

const fx = (n: string) => readFileSync(path.join(__dirname, 'fixtures', n), 'utf8');
const SAMPLES = ['express-entry', 'ircc-hack', 'fc-1446'];

describe('the three samples Farjad approved on 9 Dec 2026', () => {
  for (const s of SAMPLES) {
    it(`${s} passes every rule against its own source`, () => {
      expect(postIssues(fx(`post-${s}.txt`), fx(`source-${s}.txt`))).toEqual([]);
    });
  }
  it('a sample checked against the wrong source is caught', () => {
    expect(unsourcedFigures(fx('post-express-entry.txt'), fx('source-ircc-hack.txt')).length).toBeGreaterThan(0);
  });
});

describe('shapeIssues', () => {
  const good = fx('post-ircc-hack.txt');
  it('flags a hook that would be cut by "see more"', () => {
    const long = 'A'.repeat(150) + '\n' + good.split('\n').slice(1).join('\n');
    expect(shapeIssues(long).join()).toMatch(/Hook is 150/);
  });
  it('flags length outside 1,200–1,800', () => {
    expect(shapeIssues('Short?\n\n#A #B #C').join()).toMatch(/Too short/);
    expect(shapeIssues(good.replace('Be wary of:', 'Be wary of:\n' + 'x '.repeat(300))).join()).toMatch(/Too long/);
  });
  it('wants exactly one question', () => {
    expect(shapeIssues(good.replace('Have you received', 'Why? Have you received')).join()).toMatch(/exactly one question.*found 2/);
  });
  it('wants exactly three hashtags alone on the last line', () => {
    expect(shapeIssues(good.replace('#CyberSecurity', '')).join()).toMatch(/3 hashtags/);
    expect(shapeIssues(good.replace('#CyberSecurity', '#CyberSecurity #Visa')).join()).toMatch(/3 hashtags/);
  });
  it('refuses a link in the body', () => {
    expect(shapeIssues(good.replace('Be wary of:', 'Read more at visaroads.com\nBe wary of:')).join()).toMatch(/link in the body/);
  });
  it('refuses Persian script', () => {
    expect(shapeIssues(good.replace('Be wary of:', 'مهاجرت\nBe wary of:')).join()).toMatch(/English only/);
  });
  it('allows "never guarantee" but not a promise', () => {
    expect(shapeIssues(good.replace('Be wary of:', 'More points never guarantee an invitation.\nBe wary of:'))).toEqual([]);
    expect(shapeIssues(good.replace('Be wary of:', 'Approval guaranteed with us.\nBe wary of:')).join()).toMatch(/No guarantees/);
  });
  it('refuses "immigration consulting"', () => {
    expect(shapeIssues(good.replace('Be wary of:', 'Our immigration consulting team can help.\nBe wary of:')).join()).toMatch(/immigration consulting/);
  });
});

describe('figures', () => {
  it('normalises thousands separators and keeps decimals and codes', () => {
    expect(figures('About 18,000 people, 1.5 times, NOC 21232, in 2026. #Tag2026')).toEqual(['18000', '1.5', '21232', '2026']);
  });
  it('an invented figure is reported', () => {
    expect(unsourcedFigures('Cut-off fell to 480.', 'The last cut-off was 519.')).toEqual(['480']);
  });
});

describe('short lines', () => {
  it('flags a paragraph that runs past 220 characters', () => {
    const good = readFileSync(path.join(__dirname, 'fixtures', 'post-ircc-hack.txt'), 'utf8');
    expect(shapeIssues(good.replace('Be wary of:', 'Be wary of: ' + 'word '.repeat(50)))).toContain('1 line(s) longer than 220 characters; break them up.');
  });
});
