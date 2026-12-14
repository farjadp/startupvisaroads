// ============================================================================
// components/app-page/silk-remap.ts
// /fa/app in the website v2 shell (spec 05 §3.3, variant C): shell and
// palette only. AppShowcase was drawn in ink / paper / acid with literal
// hex classes; under variant="silk" every one of them is mapped to its Silk
// Road token from the wrapper (descendant selectors, so the markup and the
// v2-off page are untouched). Ink greys at ≤65% map to sr-ink-muted and
// faint parchment text is raised to 75–80% so small text stays AA on navy.
// Generated from the class list of AppShowcase.tsx and Phone.tsx; class
// strings are written out whole so Tailwind generates them.
// ============================================================================
export const APP_SILK_REMAP = [
  String.raw`[&_.bg-\[\#1a1a1a\]]:bg-sr-mulberry-deep`,
  String.raw`[&_.bg-\[\#1a1a1a\]\/25]:bg-sr-mulberry-deep/25`,
  String.raw`[&_.bg-\[\#1a1a1a\]\/40]:bg-sr-mulberry-deep/40`,
  String.raw`[&_.bg-\[\#CCFF00\]]:bg-sr-saffron`,
  String.raw`[&_.bg-\[\#CCFF00\]\/10]:bg-sr-saffron/10`,
  String.raw`[&_.bg-\[\#E9E6DC\]\/60]:bg-sr-blush-tint/60`,
  String.raw`[&_.bg-\[\#F2F0E9\]]:bg-sr-blush`,
  String.raw`[&_.bg-\[\#F2F0E9\]\/10]:bg-sr-parchment/10`,
  String.raw`[&_.bg-\[\#F2F0E9\]\/15]:bg-sr-parchment/15`,
  String.raw`[&_.bg-\[\#F2F0E9\]\/25]:bg-sr-parchment/25`,
  String.raw`[&_.bg-\[\#F2F0E9\]\/80]:bg-sr-parchment/80`,
  String.raw`[&_.border-\[\#1a1a1a\]]:border-sr-mulberry`,
  String.raw`[&_.border-\[\#1a1a1a\]\/10]:border-sr-mulberry/10`,
  String.raw`[&_.border-\[\#1a1a1a\]\/15]:border-sr-mulberry/15`,
  String.raw`[&_.border-\[\#1a1a1a\]\/20]:border-sr-mulberry/20`,
  String.raw`[&_.border-\[\#CCFF00\]]:border-sr-saffron`,
  String.raw`[&_.border-\[\#CCFF00\]\/30]:border-sr-saffron/30`,
  String.raw`[&_.border-\[\#CCFF00\]\/40]:border-sr-saffron/40`,
  String.raw`[&_.border-\[\#F2F0E9\]\/10]:border-sr-parchment/10`,
  String.raw`[&_.border-\[\#F2F0E9\]\/15]:border-sr-parchment/15`,
  String.raw`[&_.border-\[\#F2F0E9\]\/25]:border-sr-parchment/25`,
  String.raw`[&_.border-\[\#F2F0E9\]\/40]:border-sr-parchment/40`,
  String.raw`[&_.border-\[\#F2F0E9\]\/60]:border-sr-parchment/60`,
  String.raw`[&_.border-\[\#F2F0E9\]\/70]:border-sr-parchment/70`,
  String.raw`[&_.decoration-\[\#1a1a1a\]\/30]:decoration-sr-mulberry/30`,
  String.raw`[&_.ring-\[\#1a1a1a\]]:ring-sr-mulberry`,
  String.raw`[&_.text-\[\#1a1a1a\]]:text-sr-mulberry`,
  String.raw`[&_.text-\[\#1a1a1a\]\/30]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/40]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/45]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/55]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/60]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/65]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/70]:text-sr-mulberry/90`,
  String.raw`[&_.text-\[\#1a1a1a\]\/75]:text-sr-mulberry/90`,
  String.raw`[&_.text-\[\#CCFF00\]]:text-sr-saffron`,
  String.raw`[&_.text-\[\#F2F0E9\]]:text-sr-parchment`,
  String.raw`[&_.text-\[\#F2F0E9\]\/45]:text-sr-parchment/75`,
  String.raw`[&_.text-\[\#F2F0E9\]\/50]:text-sr-parchment/75`,
  String.raw`[&_.text-\[\#F2F0E9\]\/55]:text-sr-parchment/75`,
  String.raw`[&_.text-\[\#F2F0E9\]\/60]:text-sr-parchment/80`,
  String.raw`[&_.text-\[\#F2F0E9\]\/65]:text-sr-parchment/80`,
  String.raw`[&_.text-\[\#F2F0E9\]\/70]:text-sr-parchment/80`,
  String.raw`[&_.via-\[\#F2F0E9\]\/10]:via-sr-parchment/10`,
  String.raw`[&_.group:hover_.group-hover\:text-\[\#1a1a1a\]]:text-sr-mulberry`,
  String.raw`[&_.hover\:bg-\[\#1a1a1a\]\/50:hover]:bg-sr-mulberry-deep/50`,
  String.raw`[&_.hover\:bg-\[\#CCFF00\]:hover]:bg-sr-saffron`,
  String.raw`[&_.hover\:decoration-\[\#1a1a1a\]:hover]:decoration-sr-mulberry`,
  String.raw`[&_[stroke="#CCFF00"]]:stroke-sr-saffron`,
  '[--sr-tilt-glow:theme(colors.sr.saffron)]',
  // Design QA 14 Dec 2026, v2 only: inactive story steps stay readable (AA), and the
  // hero's 6px screen dots get a 44px hit area (padding + content-box clip keeps the dot).
  String.raw`[&_[data-sr-step=off]]:lg:opacity-80`,
  String.raw`[&_[data-sr-dots]]:gap-0`,
  String.raw`[&_[data-sr-dot]]:box-content`,
  String.raw`[&_[data-sr-dot]]:bg-clip-content`,
  String.raw`[&_[data-sr-dot]]:p-[19px]`,
  // Design QA 14 Dec 2026: Phone.tsx's faint lines on the saffron cards (opacity
  // 70/75: 3.47 and 3.83:1) are raised to 90 % (mulberry on saffron 5.07:1).
  String.raw`[&_.bg-\[\#CCFF00\]_.opacity-70]:opacity-90`,
  String.raw`[&_.bg-\[\#CCFF00\]_.opacity-75]:opacity-90`,
  // With no scripting (or under reduced motion) motion's server render leaves
  // its entrances at their inline initial state (opacity 0, offset); inside
  // the v2 page, show their final state, as the shell's sr-reveal rule does.
  String.raw`[@media(scripting:none)]:[&_[style*=opacity]]:!opacity-100`,
  String.raw`[@media(scripting:none)]:[&_[style*=transform]]:!transform-none`,
  String.raw`motion-reduce:[&_[style*=opacity]]:!opacity-100`,
].join(' ');
