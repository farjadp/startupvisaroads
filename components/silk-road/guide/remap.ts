// ============================================================================
// components/silk-road/guide/remap.ts
// The live guide blocks (calculators, captions, tables) were drawn for the
// ink-on-paper site and lighten their secondary text with ink opacity. On the
// Silk mist and blush grounds those greys fall under AA, so every v2 guide
// article maps them to the Silk muted ink (5.2:1 or better). Class strings are
// written out whole so Tailwind generates them. v2-off pages never see this.
// ============================================================================
export const SR_GREY_REMAP = [
  String.raw`[&_.text-\[\#1a1a1a\]\/40]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/45]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/50]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/55]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/60]:text-sr-ink-muted`,
  String.raw`[&_.text-\[\#1a1a1a\]\/65]:text-sr-ink-muted`,
].join(' ');
