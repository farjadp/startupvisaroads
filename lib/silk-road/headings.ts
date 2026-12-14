// lib/silk-road/headings.ts — keeps heading order unbroken (no h2 → h4 jump).

/**
 * A FAQ question's level: h4 only when its group has its own h3 heading;
 * a group with no heading sits straight under the section h2, so h3.
 */
export function faqQuestionLevel(groupHasHeading: boolean, preferred: 'h3' | 'h4'): 'h3' | 'h4' {
  return preferred === 'h4' && !groupHasHeading ? 'h3' : preferred;
}
