import { describe, it, expect } from 'vitest';
import { FA_PATHS, isFaListed } from '@/lib/fa/paths';
import { NAV } from '@/lib/nav';
import { buildGuideIndex, searchGuides, GUIDE_HITS_MAX } from '@/lib/silk-road/guide-index';

describe('guide index (spec 16 §5d)', () => {
  const index = buildGuideIndex();

  it('links only to listed Persian pages', () => {
    for (const e of index) {
      expect(FA_PATHS as readonly string[]).toContain(e.href);
      expect(isFaListed(e.href, true)).toBe(true);
    }
  });

  it('keeps existing wording: atlas link text or the nav label, never a new title', () => {
    const navLabels = NAV.fa.regions.flatMap((r) => r.links).map((l) => l.label);
    const pnp = index.find((e) => e.href === '/pnp');
    expect(pnp?.title).toBe('راهنمای کارآفرینی استانی کانادا');
    const bc = index.find((e) => e.href === '/pnp/bc');
    expect(navLabels).toContain(bc?.title);
    expect(index.find((e) => e.href === '/usa/assessment')?.title).toBe('ارزیابی آمادگی آمریکا');
    expect(index.filter((e) => e.kind === 'tool').map((e) => e.href)).toEqual(['/which-path', '/usa/assessment']);
  });

  it('«کانادا»: the provinces guide first, the paused Start-up Visa last and stamped, at most six', () => {
    const { hits, total } = searchGuides('کانادا', index);
    expect(hits[0].href).toBe('/pnp');
    expect(hits).toHaveLength(GUIDE_HITS_MAX);
    expect(total).toBeGreaterThan(GUIDE_HITS_MAX);
    const all = searchGuides('کانادا', index.slice()).hits;
    expect(all[all.length - 1].href).toBe('/canada-startup-visa'); // kept, stamped, last (gate 16)
    const suv = searchGuides('استارتاپ ویزا کانادا', index).hits;
    const paused = suv.find((h) => h.href === '/canada-startup-visa');
    expect(paused?.status).toBe('متوقف');
    expect(suv[suv.length - 1].href).toBe('/canada-startup-visa');
  });

  it('every word must match; a typo or nothing finds nothing', () => {
    expect(searchGuides('فنلاند', index).hits.map((h) => h.href)).toEqual(['/europe/finland']);
    expect(searchGuides('فنلاد', index).total).toBe(0);
    expect(searchGuides('  ', index).total).toBe(0);
    expect(searchGuides('ENISA', index).total).toBe(0);
  });
  it('«کانادا» keeps the pilot and the paused Start-up Visa among the six (gate 16)', () => {
    const { hits } = searchGuides('کانادا');
    const hrefs = hits.map((h) => h.href);
    expect(hits.length).toBeLessThanOrEqual(GUIDE_HITS_MAX);
    expect(hrefs).toContain('/high-impact-startup-pilot');
    expect(hrefs).toContain('/canada-startup-visa');
    // paused stays last
    expect(hrefs[hrefs.length - 1]).toBe('/canada-startup-visa');
  });
});
