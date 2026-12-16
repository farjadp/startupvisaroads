#!/usr/bin/env node
// ============================================================================
// scripts/sr-bespoke-css.mjs
// Writes app/sr-bespoke.css: the Silk Road (website v2) palette for the
// hand-built English route pages (/en/country/*, /en/startup-visa-canada/*,
// and the Spain, Netherlands, Estonia and Bulgaria guides under /en/europe).
//
// Those pages draw their own country palette with hard-coded Tailwind colour
// classes (bg-[#C8102E], text-[#0a0e1a]/70, from-[#0a0e1a]/95 …). Rewriting
// ~10,000 lines to swap palettes would put their words and outline at risk,
// so v2 keeps every element and recolours it from outside: SrBespokeFrame
// marks the page with data-sr-bespoke, and this file maps each class token
// found in those files to a Silk colour, matched as a whole class token
// ([class~="…"]), so a page outside the frame is never touched.
//
// Mapped: the shared neutrals (paper, the dark bands, the low-contrast ink
// greys) and each page's accent family. Left alone: flag drawings, the amber
// caution notes, the destination index's per-country colours.
//
// Run after changing a colour class in those files:
//   node scripts/sr-bespoke-css.mjs
// A test (lib/silk-road/__tests__/bespoke-en.test.ts) fails when the file is
// out of date.
// ============================================================================
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const ROOTS = ['app/[locale]/(public)/country', 'app/[locale]/(public)/startup-visa-canada', 'app/[locale]/(public)/europe/spain', 'app/[locale]/(public)/europe/netherlands', 'app/[locale]/(public)/europe/estonia', 'app/[locale]/(public)/europe/bulgaria',
  'app/[locale]/(public)/faq', 'app/[locale]/(public)/privacy', 'app/[locale]/(public)/terms', 'app/[locale]/(public)/high-impact-startup-pilot',
  'app/[locale]/(public)/data-reports', 'components/data-reports', 'app/[locale]/(public)/usa/eb1', 'app/[locale]/(public)/usa/eb2-niw', 'app/[locale]/(public)/usa/eb5'];
export const OUT = 'app/sr-bespoke.css';

// Silk tokens (design/silk-road/tokens.json).
const SR = {
  ink: '#1E2433',
  muted: '#5F687A',
  mulberry: '#1B2A44',
  deep: '#111C2F',
  saffron: '#C9A15B',
  saffronSoft: '#DEC088',
  blush: '#EEF2F7',
  blushTint: '#F6F8FB',
  soft: '#F6F0E5', // SR_ROUTE_THEME.soft: saffron 16% on parchment
};

// role → Silk colour, per utility kind.
const ROLE = {
  paper: { any: SR.blush },
  paperTint: { any: SR.blushTint },
  dark: { any: SR.deep },
  navy: { any: SR.mulberry },
  // A strong flag colour: a filled chip or band (white text on it) turns
  // navy; a hairline or underline turns gold; text on paper turns navy.
  accent: { bg: SR.mulberry, text: SR.mulberry, border: SR.saffron, decoration: SR.saffron, ring: SR.saffron, gradient: SR.mulberry },
  // A light flag colour or a "-on-dark" tint: text on the dark bands, or a
  // chip with dark ink on it. Gold either way.
  light: { bg: SR.saffron, text: SR.saffronSoft, border: SR.saffron, decoration: SR.saffron, ring: SR.saffron, gradient: SR.saffron },
  soft: { any: SR.soft },
};

const HEX_ROLE = {
  F2F0E9: 'paper',
  F9F9F9: 'paperTint',
  '0A0E1A': 'dark',
  '0D1017': 'dark',
  '001B3D': 'dark',
  '2A0C0A': 'dark',
  '7F1D16': 'dark',
  '00261F': 'dark',
  '002F6C': 'navy',
  // Europe pages (Spain, Netherlands, Estonia, Bulgaria): their dark bands
  '2B0A0F': 'dark', '0A1726': 'dark', '0B2A21': 'dark', '00140E': 'dark',
  '003A70': 'navy',
  // their flag accents
  A30F1F: 'accent', '005EA8': 'accent', B4400A: 'accent', A51E10: 'accent', '00704F': 'accent',
  AE1C28: 'accent', '0072CE': 'accent', C60B1E: 'accent', '21468B': 'accent', D62612: 'accent',
  // their light accents (dark ink on them) and on-dark tints
  '00966E': 'light', FFC400: 'light', F97316: 'light', '7DB9F0': 'light', '2FC594': 'light', FCA5A5: 'light',
  // their soft tints
  DCF1E9: 'soft', FFF4CC: 'soft', FBEBDD: 'soft', E2EEFA: 'soft', FDEBDC: 'soft', FBE7E9: 'soft',
  // The older English pages framed by SrBespokeLayout (FAQ, privacy, terms,
  // the High Impact pilot, data reports, EB-1, EB-2 NIW, EB-5)
  '0F172A': 'dark', '1E293B': 'dark', '121417': 'dark', '2A2C2F': 'dark',
  FCFBF9: 'paperTint', F3F4F6: 'paperTint',
  // strong accents
  C8102E: 'accent', D80027: 'accent', '0038B8': 'accent', E30A17: 'accent', B5000F: 'accent',
  '00796B': 'accent', '006B31': 'accent', '00843D': 'accent', '00753A': 'accent', '7D6310': 'accent',
  B01C12: 'accent', D52B1E: 'accent', B91C1C: 'accent',
  // light accents and on-dark tints
  '34D17D': 'light', '00BFA5': 'light', D4AF37: 'light', CCFF00: 'light',
  FF7A8C: 'light', FF6B7F: 'light', '4D7FFF': 'light', '5CB87F': 'light', FF5A63: 'light', FF8F85: 'light',
  // soft tints
  FBE9EC: 'soft', E3F2E8: 'soft', FCE6E7: 'soft', FBE7E4: 'soft', E6ECFA: 'soft', DDF3E6: 'soft', F7EFD2: 'soft', DDF4EF: 'soft',
};

const KIND = {
  text: 'text', bg: 'bg', border: 'border', 'border-t': 'border', 'border-b': 'border', 'border-l': 'border', 'border-r': 'border',
  'border-x': 'border', 'border-y': 'border', 'border-s': 'border', 'border-e': 'border',
  decoration: 'decoration', ring: 'ring', from: 'gradient', via: 'gradient', to: 'gradient', fill: 'fill', stroke: 'stroke', outline: 'border',
};

const TOKEN = /(?<![\w-])((?:[a-z0-9-]+:)*)(text|bg|border(?:-[tblrxyse])?|decoration|ring|from|via|to|fill|stroke|outline)-\[#([0-9A-Fa-f]{6})\](?:\/(\d{1,3}|\[[\d.]+\]))?(?![\w\]-])/g;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.tsx?$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}

const rgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16));
function colour(hex, alpha) {
  if (alpha == null) return hex;
  const [r, g, b] = rgb(hex);
  return `rgb(${r} ${g} ${b} / ${+alpha.toFixed(3)})`;
}
const transparent = (hex) => { const [r, g, b] = rgb(hex); return `rgb(${r} ${g} ${b} / 0)`; };

function declarations(util, target, alpha) {
  const c = colour(target, alpha);
  switch (util) {
    case 'text': return `color: ${c};`;
    case 'bg': return `background-color: ${c};`;
    case 'border': case 'outline': return `${util === 'outline' ? 'outline' : 'border'}-color: ${c};`;
    case 'border-t': return `border-top-color: ${c};`;
    case 'border-b': return `border-bottom-color: ${c};`;
    case 'border-l': case 'border-s': return `border-left-color: ${c};`;
    case 'border-r': case 'border-e': return `border-right-color: ${c};`;
    case 'border-x': return `border-left-color: ${c}; border-right-color: ${c};`;
    case 'border-y': return `border-top-color: ${c}; border-bottom-color: ${c};`;
    case 'decoration': return `text-decoration-color: ${c};`;
    case 'ring': return `--tw-ring-color: ${c};`;
    case 'fill': return `fill: ${c};`;
    case 'stroke': return `stroke: ${c};`;
    case 'from': return `--tw-gradient-from: ${c} var(--tw-gradient-from-position); --tw-gradient-to: ${transparent(target)} var(--tw-gradient-to-position); --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to);`;
    case 'via': return `--tw-gradient-to: ${transparent(target)} var(--tw-gradient-to-position); --tw-gradient-stops: var(--tw-gradient-from), ${c} var(--tw-gradient-via-position), var(--tw-gradient-to);`;
    case 'to': return `--tw-gradient-to: ${c} var(--tw-gradient-to-position);`;
    default: return null;
  }
}

const MEDIA = { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' };

/** Selector + optional @media for a token's variant chain, or null if unsupported. */
function selectorFor(variants, token) {
  let pre = '[data-sr-bespoke] ';
  let self = `[class~="${token}"]`;
  let media = null;
  for (const v of variants) {
    if (MEDIA[v]) media = `(min-width: ${MEDIA[v]})`;
    else if (v === 'hover') self += ':hover';
    else if (v === 'focus') self += ':focus';
    else if (v === 'focus-visible') self += ':focus-visible';
    else if (v === 'open') self += '[open]';
    else if (v === 'group-hover') pre += '.group:hover ';
    else if (v === 'group-open') pre += '.group[open] ';
    else if (v === 'group-focus-visible') pre += '.group:focus-visible ';
    else return null;
  }
  return { sel: pre + self, media };
}

export function buildCss(files) {
  const seen = new Map();
  const skipped = new Set();
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(TOKEN)) {
      const [token, chain, util, hexRaw, op] = m;
      const role = HEX_ROLE[hexRaw.toUpperCase()];
      if (!role) continue;
      const kind = KIND[util];
      if (util === 'text' && hexRaw.toUpperCase() === '1A1A1A') continue; // handled below
      const target = ROLE[role][kind] ?? ROLE[role].any ?? ROLE[role].gradient;
      if (!target) continue;
      const alpha = op == null ? null : op.startsWith('[') ? parseFloat(op.slice(1, -1)) : parseInt(op, 10) / 100;
      const variants = chain ? chain.slice(0, -1).split(':') : [];
      const s = selectorFor(variants, token);
      if (!s) { skipped.add(token); continue; }
      const decl = declarations(util, target, alpha);
      if (decl) seen.set(token, { ...s, decl });
    }
    // Ink greys under AA on the Silk grounds → Silk muted ink (as guide/remap.ts).
    for (const m of src.matchAll(/(?<![\w-])((?:[a-z0-9-]+:)*)text-\[#1[aA]1[aA]1[aA]\]\/(\d{2})(?![\w\]-])/g)) {
      const [token, chain, op] = m;
      const n = +op;
      if (n < 40 || n > 65) continue;
      const s = selectorFor(chain ? chain.slice(0, -1).split(':') : [], token);
      if (s) seen.set(token, { ...s, decl: `color: ${SR.muted};` });
    }
    // White text at 40–45% passed on the old near-black bands (#0a0e1a) and
    // falls just under AA on the Silk night navy: lift it to 55%.
    for (const m of src.matchAll(/(?<![\w-])text-white\/(40|45)(?![\w\]-])/g)) {
      seen.set(m[0], { sel: `[data-sr-bespoke] [class~="${m[0]}"]`, media: null, decl: 'color: rgb(255 255 255 / 0.55);' });
    }
  }
  // The lime "+" of the Canada pillar's FAQ sits on white: on gold it would
  // read 1.75:1, so it takes the darker gold (3.4:1, large text).
  if (seen.has('text-[#CCFF00]')) {
    seen.set('text-[#CCFF00] (FAQ +)', { sel: '[data-sr-bespoke] [class~="text-[#CCFF00]"][class~="text-2xl"]', media: null, decl: 'color: #A97D35;' });
  }
  const lines = [...seen.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([, { sel, media, decl }]) => (media ? `@media ${media} { ${sel} { ${decl} } }` : `${sel} { ${decl} }`));
  return {
    css:
      '/* Generated by scripts/sr-bespoke-css.mjs — do not edit by hand. The Silk\n' +
      '   palette for the hand-built English route pages inside SrBespokeFrame. */\n' +
      lines.join('\n') +
      '\n',
    skipped: [...skipped],
  };
}

export function currentCss(root = process.cwd()) {
  const files = ROOTS.flatMap((r) => walk(join(root, r)));
  return buildCss(files);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { css, skipped } = currentCss();
  writeFileSync(OUT, css);
  console.log(`${OUT}: ${css.split('\n').length - 3} rules`);
  if (skipped.length) console.log('skipped (variant not handled):', skipped.join(' '));
}
