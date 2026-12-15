// ============================================================================
// components/silk-road/ltr-leading.ts
// English line spacing for the website v2 templates. The Silk Road blocks were
// tuned for Persian: 1.8–2.0 leaves room for Arabic-script ascenders, dots and
// diacritics. Latin text at that spacing reads loose (design QA, 15 Dec 2026),
// so the English home and guide map those values down on their own root.
// Persian pages never get these classes. Class strings are written out whole
// so Tailwind generates them (same pattern as guide/remap.ts).
// ============================================================================
export const SR_LTR_LEADING = [
  String.raw`[&_.leading-\[1\.8\]]:leading-[1.6]`,
  String.raw`[&_.leading-\[1\.85\]]:leading-[1.6]`,
  String.raw`[&_.leading-\[1\.9\]]:leading-[1.6]`,
  String.raw`[&_.leading-\[1\.95\]]:leading-[1.65]`,
  String.raw`[&_.leading-\[2\]]:leading-[1.65]`,
  // 14px on a 28px line (2.0): the home's channel cards.
  String.raw`[&_.text-sm.leading-7]:leading-[1.6]`,
].join(' ');

/** srBodyClass (lib/silk-road/fonts.ts) with the English line spacing. */
export const srBodyClassLtr = 'text-[15px] leading-[1.6]';
