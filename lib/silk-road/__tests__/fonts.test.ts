import { describe, expect, it, vi } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SR_TEXT_FONT_FILES } from '../fonts';

vi.mock('next/font/google', () => ({ Fraunces: () => ({ variable: 'font-sr-num-var' }) }));

// The v2 text face (CLS fix, 14 Dec 2026): own Vazirmatn files, preloaded by
// the v2 layout only, font-display: optional, behind size-matched local faces.
const root = join(__dirname, '..', '..', '..');
const css = readFileSync(join(root, 'app', 'globals.css'), 'utf8');
const faces = css.match(/@font-face\s*\{[^}]*\}/g) ?? [];
const facesOf = (family: string) => faces.filter((f) => f.includes(`font-family: '${family}'`));

describe('v2 text font', () => {
  it('preloads files that exist and that SrVazirmatn declares', () => {
    const declared = facesOf('SrVazirmatn').map((f) => f.match(/url\('([^']+)'\)/)?.[1]);
    expect([...declared].sort()).toEqual([...SR_TEXT_FONT_FILES].sort());
    for (const href of SR_TEXT_FONT_FILES) expect(existsSync(join(root, 'public', href))).toBe(true);
  });

  it('never swaps: every SrVazirmatn face is font-display: optional', () => {
    const own = facesOf('SrVazirmatn');
    expect(own).toHaveLength(2);
    for (const f of own) expect(f).toMatch(/font-display:\s*optional/);
  });

  it('stacks SrVazirmatn first, then a size-adjusted local face per platform', () => {
    const stack = css.match(/--font-sr-text:\s*([^;]+);/)?.[1] ?? '';
    const families = stack.split(',').map((s) => s.trim().replace(/'/g, ''));
    expect(families[0]).toBe('SrVazirmatn');
    // The root layout's swap face must not be in the stack: it would swap late.
    expect(families).not.toContain('Vazirmatn');
    const fallbacks = families.filter((f) => f.startsWith('SrFb'));
    expect(fallbacks).toEqual(['SrFbLatinArial', 'SrFbLatinRoboto', 'SrFbTahoma', 'SrFbGeeza', 'SrFbNaskh', 'SrFbNotoSans']);
    for (const fam of fallbacks) {
      const fs = facesOf(fam);
      expect(fs.length).toBeGreaterThanOrEqual(2);
      for (const f of fs) {
        expect(f).toMatch(/src:\s*local\(/);
        expect(f).toMatch(/size-adjust:\s*[\d.]+%/);
        expect(f).toMatch(/ascent-override:\s*[\d.]+%/);
        expect(f).toMatch(/unicode-range:/);
      }
    }
  });
});
