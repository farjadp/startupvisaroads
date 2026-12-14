// ============================================================================
// lib/silk-road/fonts.ts
// The two faces of the website v2 (C04 Silk Road) shell, as the Stitch home
// frame's code loads them (design/silk-road/stitch/home/code.html):
//   · Vazirmatn 400/500/700/800/900 — all text and headings (font-sr)
//   · Fraunces 600/800 — the wordmark, the large numerals, the + mark (font-sr-num)
// next/font self-hosts both. Their CSS variables are set only on the v2 shell
// wrapper (app/[locale]/(public)/layout.tsx), so the current site's fonts are
// untouched. `preload: false` keeps the switch-off <head> byte-identical: the
// layout imports this module whether or not v2 is on.
// ============================================================================
import { Fraunces, Vazirmatn } from 'next/font/google';

export const srText = Vazirmatn({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '700', '800', '900'],
  display: 'swap',
  preload: false,
  variable: '--font-sr-text',
});

export const srNum = Fraunces({
  subsets: ['latin'],
  weight: ['600', '800'],
  display: 'swap',
  preload: false,
  variable: '--font-sr-num',
});

/** Classes for the v2 shell wrapper: both variables and the body face. */
export const srShellFontClass = `${srText.variable} ${srNum.variable} font-sr`;

/**
 * The Stitch body size (15px / 1.85). Set by each v2 template (the home, the
 * header, the band, the footer), not by the wrapper, so inner pages that v2
 * has not redesigned yet keep their own sizes.
 */
export const srBodyClass = 'text-[15px] leading-[1.85]';
