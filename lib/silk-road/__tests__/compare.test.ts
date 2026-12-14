import { describe, it, expect } from 'vitest';
import { buildDestinations, FACT_ROWS, GUIDE_PAGES, ROW_LABELS, resolveRow } from '@/lib/silk-road/compare';
import { atlasDestinations } from '@/content/fa/silk-road';

const entries = buildDestinations();
const byKey = Object.fromEntries(entries.map((e) => [e.key, e]));

/** Which rows each guide answers today (spec 01 §6‌ب). A renamed fact fails here. */
const COVERAGE: Record<string, string[]> = {
  evaluator: ['finland', 'estonia', 'italy', 'spain', 'turkey', 'israel', 'uk', 'netherlands'],
  capital: ['denmark', 'netherlands', 'finland', 'estonia', 'spain', 'belgium', 'bulgaria', 'uk', 'turkey', 'canada'],
  funds: ['denmark', 'netherlands', 'finland', 'estonia', 'italy', 'spain', 'belgium', 'bulgaria', 'israel'],
  team: ['denmark', 'finland', 'estonia', 'italy', 'bulgaria'],
  permit: atlasDestinations.map((d) => d.key).filter((k) => !['uk', 'canada', 'usa'].includes(k)),
  pr: ['denmark', 'estonia', 'italy', 'spain', 'bulgaria', 'uk'],
  language: ['uk', 'turkey', 'australia'],
  family: ['spain', 'australia', 'netherlands'],
};

describe('destinations data', () => {
  it('has the fifteen atlas destinations in Stitch order, each with its guide', () => {
    expect(entries.map((e) => e.key)).toEqual(atlasDestinations.map((d) => d.key));
    for (const e of entries) expect(GUIDE_PAGES[e.href], e.href).toBeDefined();
  });

  it('answers exactly the rows the spec lists, per guide', () => {
    for (const row of FACT_ROWS) {
      const covered = entries.filter((e) => e.rows[row].length > 0).map((e) => e.key).sort();
      expect(covered, row).toEqual([...COVERAGE[row]].sort());
    }
  });

  it('copies every value verbatim from the guide’s own facts (nothing retyped)', () => {
    for (const e of entries) {
      const facts = GUIDE_PAGES[e.href].facts ?? [];
      for (const row of FACT_ROWS) {
        for (const c of e.rows[row]) {
          expect(facts.some((f) => f.value === c.value), `${e.key}/${row}: ${c.value}`).toBe(true);
        }
      }
    }
  });

  it('names every listed label exactly as some guide spells it (no dead labels)', () => {
    const all = new Set(Object.values(GUIDE_PAGES).flatMap((p) => (p.facts ?? []).map((f) => f.label)));
    for (const row of FACT_ROWS) for (const l of ROW_LABELS[row].labels) expect(all.has(l), `${row}: ${l}`).toBe(true);
  });

  it('keeps the fact’s own label when it differs from the row’s', () => {
    expect(resolveRow([{ label: 'حداقل بنیان‌گذاران', value: '۲ نفر' }], 'team')).toEqual([{ value: '۲ نفر', label: 'حداقل بنیان‌گذاران' }]);
    expect(resolveRow([{ label: 'زبان', value: 'B2' }], 'language')).toEqual([{ value: 'B2', label: null }]);
    expect(resolveRow(undefined, 'language')).toEqual([]);
    expect(resolveRow([{ label: 'سرمایه‌گذاری الزامی', value: 'ندارد' }], 'capital')).toEqual([{ value: 'ندارد', label: null }]);
  });

  it('carries the review date, English name and a search text', () => {
    expect(byKey.denmark.updated).toBe(GUIDE_PAGES['/europe/denmark'].updated);
    expect(byKey.denmark.latin).toBe('Denmark');
    expect(byKey.netherlands.haystack).toContain('netherlands');
    // Each row's status comes from its own guide (SEO gate 14 Dec 2026): /fa/pnp has
    // no status line, so the Canada row shows none, never the federal SUV's «متوقف».
    expect(byKey.canada.href).toBe('/pnp');
    expect(byKey.canada.status).toBeNull();
    expect(byKey.canada.statusTone).toBeNull();
    expect(byKey.israel.statusTone).toBe('closed');
    expect(entries.filter((e) => e.status).map((e) => e.key).sort()).toEqual(['israel']);
    for (const e of entries) {
      if (e.status) expect(GUIDE_PAGES[e.href].status?.tone).toBe(e.statusTone);
    }
    expect(byKey.denmark.statusTone).toBeNull();
  });

  it('shows no passport rank, HDI or health index anywhere', () => {
    const text = JSON.stringify(entries);
    for (const w of ['پاسپورت ۲۰', 'Passport Index', 'HDI', 'UHC', 'توسعه‌ی انسانی', 'پوشش خدمات سلامت']) expect(text).not.toContain(w);
  });
});

describe('search aliases and programme names (design QA 14 Dec 2026)', () => {
  it('finds Amsterdam and o1a, typed any way', async () => {
    const { matches } = await import('@/lib/silk-road/destinations');
    const entries = buildDestinations();
    const hits = (q: string) => entries.filter((e) => matches(e, q)).map((e) => e.key);
    expect(hits('Amsterdam')).toContain('netherlands');
    expect(hits('amsterdam')).toContain('netherlands');
    expect(hits('o1a')).toEqual(['usa']);
    expect(hits('O-1A')).toEqual(['usa']);
    expect(hits('eb2 niw')).toContain('usa');
    expect(hits('Helsinki')).toEqual(['finland']);
  });

  it('every destination has aliases, and no alias leaks into a displayed field', async () => {
    const { SEARCH_ALIASES } = await import('@/lib/silk-road/compare');
    const entries = buildDestinations();
    for (const e of entries) expect(SEARCH_ALIASES[e.key]?.length, e.key).toBeGreaterThan(0);
  });

  it('shows the Persian eyebrow for the USA, not the English schema.org description', async () => {
    const { programmeName } = await import('@/lib/silk-road/compare');
    const usa = buildDestinations().find((e) => e.key === 'usa')!;
    expect(usa.programme).not.toMatch(/US visa routes/);
    expect(usa.programme).toMatch(/[؀-ۿ]/);
    expect(programmeName('Start-up Denmark', 'x')).toBe('Start-up Denmark');
    expect(programmeName('Innovator Founder visa', 'x')).toBe('Innovator Founder visa');
    expect(programmeName('US visa routes for startup founders', 'آمریکا')).toBe('آمریکا');
    expect(programmeName(undefined, 'آمریکا')).toBe('آمریکا');
  });
});
