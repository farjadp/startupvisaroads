// ============================================================================
// components/silk-road/ink-remap.ts
// The English v2 pages that keep a live interactive block (the Express Entry
// diagnostic, the PNP status board, net-worth gate, comparison table and the
// PNP assessment) draw that block unchanged — same component, same logic,
// same words — and restyle it in Silk from the outside: these classes, set on
// a wrapper, resolve the ink-on-paper palette (Tailwind keys ink / paper /
// acid, and the literal #1a1a1a / #F2F0E9 / #CCFF00) to Silk tokens, and the
// serif / mono faces to the Silk text face. Class strings are written out
// whole so Tailwind generates them (same pattern as guide/remap.ts). Persian
// pages and v2-off pages never see these classes.
// ============================================================================

/** Visible keyboard focus inside a remapped block (the v1 controls set none). */
const FOCUS = [
  '[&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-sr-mulberry',
  '[&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-sr-mulberry',
  '[&_input:focus-visible]:outline [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-sr-mulberry',
  '[&_select:focus-visible]:outline [&_select:focus-visible]:outline-2 [&_select:focus-visible]:outline-offset-2 [&_select:focus-visible]:outline-sr-mulberry',
  '[&_summary:focus-visible]:outline [&_summary:focus-visible]:outline-2 [&_summary:focus-visible]:outline-offset-2 [&_summary:focus-visible]:outline-sr-mulberry',
  // Choice chips whose radio is visually hidden (sr-only, 1px): ring the label.
  '[&_label:has(input.sr-only:focus-visible)]:outline [&_label:has(input.sr-only:focus-visible)]:outline-2 [&_label:has(input.sr-only:focus-visible)]:outline-offset-2 [&_label:has(input.sr-only:focus-visible)]:outline-sr-mulberry',
].join(' ');

const FACES = '[&_.font-serif]:font-sr [&_.font-serif]:font-black [&_.font-mono]:font-sr [&_.font-sans]:font-sr';

/** Tailwind theme keys ink / paper / acid (components/express-entry). */
export const SR_INK_TOKEN_REMAP = [
  // text
  String.raw`[&_.text-ink]:text-sr-mulberry`,
  String.raw`[&_.text-ink\/70]:text-sr-mulberry-ink`,
  String.raw`[&_.text-ink\/60]:text-sr-ink-muted`,
  String.raw`[&_.text-ink\/50]:text-sr-ink-muted`,
  String.raw`[&_.text-ink\/40]:text-sr-ink-muted`,
  String.raw`[&_.text-ink\/30]:text-sr-control-edge`,
  String.raw`[&_.text-ink\/20]:text-sr-control-edge`,
  String.raw`[&_.text-paper]:text-white`,
  String.raw`[&_.text-paper\/80]:text-white/80`,
  String.raw`[&_.text-acid]:text-sr-saffron`,
  // backgrounds
  String.raw`[&_.bg-ink]:bg-sr-mulberry-deep`,
  String.raw`[&_.bg-ink\/90]:bg-sr-mulberry`,
  String.raw`[&_.bg-ink\/20]:bg-sr-sheet-3`,
  String.raw`[&_.bg-ink\/10]:bg-sr-blush`,
  String.raw`[&_.bg-ink\/5]:bg-sr-blush-tint`,
  String.raw`[&_.bg-paper]:bg-white`,
  String.raw`[&_.bg-acid]:bg-sr-saffron`,
  String.raw`[&_.bg-acid\/30]:bg-sr-saffron/25`,
  String.raw`[&_.bg-acid\/20]:bg-sr-saffron/25`,
  String.raw`[&_.bg-acid\/10]:bg-sr-saffron/10`,
  String.raw`[&_.bg-acid\/5]:bg-sr-saffron/10`,
  // borders
  String.raw`[&_.border-ink]:border-sr-mulberry`,
  String.raw`[&_.border-ink\/50]:border-sr-control-edge`,
  String.raw`[&_.border-ink\/40]:border-sr-control-edge`,
  String.raw`[&_.border-ink\/20]:border-sr-line-light`,
  String.raw`[&_.border-ink\/15]:border-sr-line-light`,
  String.raw`[&_.border-ink\/10]:border-sr-line-light`,
  String.raw`[&_.border-ink\/5]:border-sr-line-light`,
  String.raw`[&_.border-acid]:border-sr-saffron`,
  String.raw`[&_.border-acid\/30]:border-sr-saffron/40`,
  // hover states
  String.raw`[&_.hover\:text-ink:hover]:text-sr-mulberry`,
  String.raw`[&_.hover\:bg-ink:hover]:bg-sr-mulberry-deep`,
  String.raw`[&_.hover\:bg-ink\/90:hover]:bg-sr-mulberry`,
  String.raw`[&_.hover\:border-ink:hover]:border-sr-mulberry`,
  String.raw`[&_.hover\:border-ink\/50:hover]:border-sr-control-edge`,
  String.raw`[&_.hover\:border-ink\/40:hover]:border-sr-control-edge`,
  // the score gauge's SVG presentation attributes (CSS wins over them)
  `[&_[stroke='#CCFF00']]:stroke-sr-saffron [&_[stroke='#1a1a1a']]:stroke-sr-mulberry [&_[fill='#1a1a1a']]:fill-sr-mulberry`,
  FACES,
  FOCUS,
].join(' ');

/** Literal hex palette (components/pnp/*, components/PNPMasterAssessment). */
export const SR_INK_HEX_REMAP = [
  // text
  String.raw`[&_.text-\[\#1a1a1a\]]:text-sr-mulberry`,
  String.raw`[&_.text-\[\#1a1a1a\]\/70]:text-sr-mulberry-ink`,
  String.raw`[&_.text-\[\#1a1a1a\]\/65]:text-sr-ink-muted`,
  // ink-muted on a saffron/16 row (NetWorthGate's met streams) is 4.46:1; AA needs 4.5.
  String.raw`[&_.bg-\[\#CCFF00\]\/40_.text-\[\#1a1a1a\]\/65]:text-sr-mulberry-ink`,
  String.raw`[&_.text-\[\#1a1a1a\]\/60]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/55]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/50]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/40]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/20]:text-sr-control-edge`,
  String.raw`[&_.text-\[\#F2F0E9\]]:text-white`,
  String.raw`[&_.text-\[\#F2F0E9\]\/70]:text-white/80`,
  String.raw`[&_.text-\[\#F2F0E9\]\/60]:text-white/80`,
  String.raw`[&_.text-\[\#CCFF00\]]:text-sr-saffron`,
  // backgrounds
  String.raw`[&_.bg-\[\#1a1a1a\]]:bg-sr-mulberry-deep`,
  String.raw`[&_.bg-\[\#1a1a1a\]\/40]:bg-sr-control-edge`,
  String.raw`[&_.bg-\[\#1a1a1a\]\/15]:bg-sr-sheet-3`,
  String.raw`[&_.bg-\[\#1a1a1a\]\/10]:bg-sr-blush`,
  String.raw`[&_.bg-\[\#F2F0E9\]]:bg-sr-blush`,
  String.raw`[&_.bg-\[\#F9F9F9\]]:bg-sr-blush-tint`,
  String.raw`[&_.bg-\[\#CCFF00\]]:bg-sr-saffron`,
  String.raw`[&_.bg-\[\#CCFF00\]\/40]:bg-sr-saffron/[0.16]`,
  // borders, decorations, accents
  String.raw`[&_.border-\[\#1a1a1a\]]:border-sr-mulberry`,
  String.raw`[&_.border-\[\#1a1a1a\]\/20]:border-sr-line-light`,
  String.raw`[&_.border-\[\#1a1a1a\]\/15]:border-sr-line-light`,
  String.raw`[&_.border-\[\#1a1a1a\]\/10]:border-sr-line-light`,
  String.raw`[&_.border-\[\#CCFF00\]]:border-sr-saffron`,
  String.raw`[&_.border-\[\#F2F0E9\]]:border-white`,
  String.raw`[&_.decoration-\[\#1a1a1a\]]:decoration-sr-mulberry`,
  String.raw`[&_.decoration-\[\#1a1a1a\]\/30]:decoration-sr-saffron`,
  String.raw`[&_.accent-\[\#1a1a1a\]]:accent-sr-mulberry`,
  String.raw`[&_.accent-\[\#CCFF00\]]:accent-sr-saffron`,
  FACES,
  FOCUS,
].join(' ');
