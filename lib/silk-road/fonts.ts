// ============================================================================
// lib/silk-road/fonts.ts
// The two faces of the website v2 (C04 Silk Road) shell, as the Stitch home
// frame's code loads them (design/silk-road/stitch/home/code.html):
//   · Vazirmatn 100–900 — all text and headings (font-sr)
//   · Fraunces 600/800 — the wordmark, the large numerals, the + mark (font-sr-num)
//
// Vazirmatn for v2 is not a next/font instance: it is a copy of the Google
// Fonts subsets in public/fonts/silk-road (versioned names, served immutable
// by next.config.ts headers()), declared in app/globals.css
// (SrVazirmatn, font-display: optional, behind size-matched local fallbacks)
// and preloaded by preloadSrFonts() from the v2 layout only. next/font cannot
// preload for v2 alone: its preloads follow the module graph, and the layout
// imports this module whether or not v2 is on, so the switch-off <head> would
// change. A path we own can be preloaded at render time instead.
// Fraunces keeps `preload: false` for the same reason.
// ============================================================================
import { preload } from 'react-dom';
import { Fraunces } from 'next/font/google';

export const srNum = Fraunces({
  subsets: ['latin'],
  weight: ['600', '800'],
  display: 'swap',
  preload: false,
  variable: '--font-sr-num',
});

/** The v2 Vazirmatn files (app/globals.css, SrVazirmatn). */
export const SR_TEXT_FONT_FILES = [
  '/fonts/silk-road/vazirmatn-arabic.v1.woff2',
  '/fonts/silk-road/vazirmatn-latin.v1.woff2',
] as const;

/**
 * Preload the v2 Vazirmatn files. Call it from the v2 branch of a server
 * layout only: React hoists the links into <head>. With font-display:
 * optional, a preloaded font that is there at first render is used; one that
 * is not leaves the page in its local fallback, without a swap.
 */
export function preloadSrFonts(): void {
  for (const href of SR_TEXT_FONT_FILES) {
    preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
}

/** Classes for the v2 shell wrapper: the numeral variable and the body face. */
export const srShellFontClass = `${srNum.variable} font-sr`;

/**
 * The Stitch body size (15px / 1.85). Set by each v2 template (the home, the
 * header, the band, the footer), not by the wrapper, so inner pages that v2
 * has not redesigned yet keep their own sizes.
 */
export const srBodyClass = 'text-[15px] leading-[1.85]';

/**
 * Cyrillic faces for ru (app/silk-road-cyrillic.css): Manrope for the body,
 * Playfair Display for Cyrillic in the numeral stack. Only the regular and
 * semibold body weights are preloaded; the rest load on use.
 */
export const SR_CYRILLIC_FONT_FILES = [
  '/fonts/silk-road/manrope-cyrillic-400.v1.woff2',
  '/fonts/silk-road/manrope-cyrillic-600.v1.woff2',
  '/fonts/silk-road/manrope-latin-400.v1.woff2',
] as const;

/** The Cyrillic stylesheet (public/), linked from the ru branch of the public layout only. */
export const SR_CYRILLIC_CSS = '/fonts/silk-road/cyrillic.v1.css';

/** Preload the Cyrillic faces. Call it from the ru branch of a v2 layout only. */
export function preloadSrCyrillicFonts(): void {
  for (const href of SR_CYRILLIC_FONT_FILES) {
    preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
}
