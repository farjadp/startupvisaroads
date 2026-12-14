import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { srFlagFor } from '@/lib/silk-road/guide';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';

const src = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');

describe('/fa/which-path design QA (14 Dec 2026)', () => {
  it('every result except too-early has a flag in v2, EB-2 NIW included', () => {
    expect(srFlagFor('/usa-eb2-niw')).toBe('us');
    // lib/fa/path-quiz.ts RESULT hrefs (too-early → /mentorship has no flag by design).
    for (const href of ['/europe/finland', '/europe/denmark', '/europe/netherlands', '/europe/estonia', '/europe/italy', '/turkey-tech-visa', '/pnp/new-brunswick', '/usa-eb2-niw']) {
      expect(srFlagFor(href), href).toBeTruthy();
    }
    expect(src('lib/fa/path-quiz.ts')).toContain("eb2niw: { title: 'EB-2 NIW آمریکا', href: '/usa-eb2-niw' }");
  });

  it('the disclaimer renders once on the result view', () => {
    expect(src('components/silk-road/assessment/SrRouteFinder.tsx').match(/ui\.disclaimer/g)).toHaveLength(1);
  });

  it('the Telegram field is not called optional: email or Telegram is required', () => {
    expect(L.leadTelegram).not.toMatch(/اختیاری/);
    expect(L.leadContactHint).toBe(L.errors.contact);
  });
});
