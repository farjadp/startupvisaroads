import { describe, expect, it } from 'vitest';
import { checkCodeFile, checkJson, checkSlot, lockedTokens, renderSlot, slotNodesOf } from '@/lib/i18n/translate/factlock';

const SRC = `import Link from 'next/link';
export default function A({ v2 }: { v2?: boolean }) {
  const fee = v2 ? 'Fee: EUR 423 (2026)' : 'none';
  return (
    <section className="mx-auto max-w-3xl">
      <h1 title="Spain startup visa">Spain startup visa</h1>
      <p>IRCC asks for CAD 21,200 for 12 months.</p>
      <Link href="/europe/spain">Read the Spain guide</Link>
      <span>VisaRoads</span>
      {fee}
    </section>
  );
}
`;

const GOOD = SRC
  .replace("'Fee: EUR 423 (2026)'", "'Сбор: EUR 423 (2026)'")
  .replace('title="Spain startup visa">Spain startup visa', 'title="Стартап-виза Испании">Стартап-виза Испании')
  .replace('IRCC asks for CAD 21,200 for 12 months.', 'IRCC требует CAD 21 200 на 12 месяцев.')
  .replace('Read the Spain guide', 'Читать путеводитель по Испании');

describe('checkCodeFile', () => {
  it('passes a translation that changes only prose and keeps every fact', () => {
    const r = checkCodeFile(SRC, GOOD, 'a.tsx', ['VisaRoads']);
    expect(r.problems).toEqual([]);
    expect(r.changed).toBe(5);
  });

  it('fails when a number changes', () => {
    const r = checkCodeFile(SRC, GOOD.replace('CAD 21 200', 'CAD 21 500'), 'a.tsx');
    expect(r.ok).toBe(false);
    expect(r.problems.map((p) => p.message).join()).toMatch(/numbers lost: 200.*numbers added: 500|numbers added/);
  });

  it('fails when an acronym or currency code is dropped', () => {
    const r = checkCodeFile(SRC, GOOD.replace('IRCC требует CAD', 'Ведомство требует канадских долларов'), 'a.tsx');
    expect(r.problems.map((p) => p.message)).toEqual(expect.arrayContaining(['locked term missing: IRCC', 'locked term missing: CAD']));
  });

  it('fails when a className, href or import changes', () => {
    expect(checkCodeFile(SRC, GOOD.replace('max-w-3xl', 'max-w-4xl'), 'a.tsx').ok).toBe(false);
    expect(checkCodeFile(SRC, GOOD.replace('/europe/spain', '/ru/europe/spain'), 'a.tsx').ok).toBe(false);
    expect(checkCodeFile(SRC, GOOD.replace("'next/link'", "'next/router'"), 'a.tsx').ok).toBe(false);
  });

  it('fails when code around the text changes', () => {
    const r = checkCodeFile(SRC, GOOD.replace('{fee}', '{fee ?? null}'), 'a.tsx');
    expect(r.ok).toBe(false);
    expect(r.problems[0].message).toMatch(/code changed/);
  });

  it('fails when changed text is still English', () => {
    const r = checkCodeFile(SRC, GOOD.replace('Читать путеводитель по Испании', 'Read our Spain guide'), 'a.tsx');
    expect(r.problems.map((p) => p.message)).toContain('changed text is not in the target script');
  });
});

describe('checkJson', () => {
  const src = { nav: { home: 'Home', pricing: { label: 'Pricing', href: '/pricing' } }, note: 'Sessions are in English via Google Meet.' };
  it('passes values translated in place', () => {
    const r = checkJson(src, { nav: { home: 'Главная', pricing: { label: 'Цены', href: '/pricing' } }, note: 'Консультации проходят на английском в Google Meet.' }, ['Google Meet']);
    expect(r.problems).toEqual([]);
  });
  it('fails on a changed href, a new key or a lost locked term', () => {
    expect(checkJson(src, { nav: { home: 'Главная', pricing: { label: 'Цены', href: '/ru/pricing' } }, note: 'Консультации проходят на английском в Google Meet.' }).ok).toBe(false);
    expect(checkJson(src, { nav: { home: 'Главная', pricing: { label: 'Цены', href: '/pricing', x: 'y' } }, note: 'x' } as never).ok).toBe(false);
    expect(checkJson(src, { nav: { home: 'Главная', pricing: { label: 'Цены', href: '/pricing' } }, note: 'Консультации проходят на английском по видео.' }, ['Google Meet']).ok).toBe(false);
  });
});

describe('lockedTokens', () => {
  it('finds acronyms, codes, URLs and listed terms', () => {
    expect(lockedTokens('Apply to USCIS for EB-1A or O-1A; see https://uscis.gov/x. VisaRoads', ['VisaRoads']).sort()).toEqual(
      ['EB-1A', 'O-1A', 'USCIS', 'VisaRoads', 'https://uscis.gov/x'].sort(),
    );
  });
});

describe('slot write-back (agent translations, no API)', () => {
  it('finds the same text slots in order, with positions, and writes them back by code only', () => {
    const nodes = slotNodesOf(SRC, 'a.tsx');
    const texts = nodes.map((n) => n.text);
    expect(texts).toContain('Read the Spain guide');
    expect(texts).toContain('Fee: EUR 423 (2026)');
    const tr = new Map<string, string>([
      ['Fee: EUR 423 (2026)', 'Сбор: EUR 423 (2026)'],
      ['Spain startup visa', 'Стартап-виза Испании'],
      ['IRCC asks for CAD 21,200 for 12 months.', 'IRCC требует CAD 21 200 на 12 месяцев.'],
      ['Read the Spain guide', 'Читать путеводитель по Испании'],
    ]);
    let out = SRC;
    for (const n of [...nodes].sort((a, b) => b.start - a.start)) {
      const t = tr.get(n.text);
      if (t) out = out.slice(0, n.start) + renderSlot(n, t, SRC) + out.slice(n.end);
    }
    expect(out).toBe(GOOD);
    expect(checkCodeFile(SRC, out, 'a.tsx').ok).toBe(true);
  });

  it('escapes quotes and keeps JSX whitespace; refuses braces in JSX text', () => {
    const src = `const a = 'it is';\nconst b = <p>\n  Hello\n</p>;\n`;
    const [lit, jsx] = slotNodesOf(src, 'b.tsx');
    expect(renderSlot(lit, "l'été", src)).toBe("'l\\'été'");
    expect(renderSlot(jsx, 'Привет', src)).toBe('\n  Привет\n');
    expect(() => renderSlot(jsx, 'a {b}', src)).toThrow();
  });

  it('accepts a listed equivalent for a locked term, and nothing else', () => {
    expect(checkSlot('Apply to IRCC', 'Подайте в IRCC', 's')).toEqual([]);
    expect(checkSlot('Start-up Visa', 'Стартап-виза', 's', ['Start-up Visa'], undefined, { 'Start-up Visa': ['Стартап-виза'] })).toEqual([]);
    expect(checkSlot('Start-up Visa', 'Виза', 's', ['Start-up Visa'], undefined, { 'Start-up Visa': ['Стартап-виза'] }).map((p) => p.message)).toEqual([
      'locked term missing: Start-up Visa',
    ]);
    expect(checkSlot('CAD 200,000', 'CAD 300 000', 's').some((p) => p.message.startsWith('numbers'))).toBe(true);
  });
});
