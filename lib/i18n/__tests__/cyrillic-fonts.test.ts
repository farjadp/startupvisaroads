import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// lib/silk-road/fonts.ts calls next/font, which does not run under vitest: read its list as text.
const fontsTs = fs.readFileSync(path.join(process.cwd(), 'lib/silk-road/fonts.ts'), 'utf8');
const SR_CYRILLIC_FONT_FILES = [...(fontsTs.split('SR_CYRILLIC_FONT_FILES = [')[1] ?? '').split(']')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const css = fs.readFileSync(path.join(process.cwd(), 'public/fonts/silk-road/cyrillic.v1.css'), 'utf8');

describe('ru Cyrillic faces', () => {
  it('every file the stylesheet or the preload names exists', () => {
    const urls = [...css.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
    expect(SR_CYRILLIC_FONT_FILES.length).toBeGreaterThan(0);
    for (const u of new Set([...urls, ...SR_CYRILLIC_FONT_FILES])) {
      expect(fs.existsSync(path.join(process.cwd(), 'public', u)), u).toBe(true);
    }
  });
  it('every rule outside @font-face is scoped to [lang=ru]', () => {
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@font-face\s*{[^}]*}/g, '');
    const selectors = [...rules.matchAll(/([^{}]+){/g)].map((m) => m[1].trim()).filter(Boolean);
    expect(selectors.length).toBeGreaterThan(0);
    for (const s of selectors) for (const part of s.split(',')) expect(part.trim().includes("[lang='ru']"), part).toBe(true);
  });
  it('is not part of the shared stylesheet; only the ru branch of the public layout links it (en and fa unchanged)', () => {
    const globals = fs.readFileSync(path.join(process.cwd(), 'app/globals.css'), 'utf8');
    expect(globals).not.toContain('cyrillic');
    const layout = fs.readFileSync(path.join(process.cwd(), 'app/[locale]/(public)/layout.tsx'), 'utf8');
    expect(layout).toContain("shellLocale === 'ru' && <link rel=\"stylesheet\" href={SR_CYRILLIC_CSS}");
  });
});
