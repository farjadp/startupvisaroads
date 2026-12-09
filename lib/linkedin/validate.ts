// ============================================================================
// lib/linkedin/validate.ts
// The rules a VisaRoads page post must meet before anyone is asked to approve it.
//
// Format, from the samples Farjad approved on 9 Dec 2026:
//   - a hook that fits before "see more" (first line ≤ 140 characters);
//   - 1,200–1,800 characters, short lines;
//   - exactly one question, to invite comments;
//   - exactly three hashtags, on the last line;
//   - no link in the body: the article and booking links are added when
//     posting (queue.ts postText), never written by the model.
// Copy rules, which are the brand's and not LinkedIn's:
//   - every figure must appear in the source page;
//   - no guarantees; no "immigration consulting"; English only.
//
// Pure. The model is asked to follow these and usually does; this is what
// catches the day it doesn't. Spelled-out numbers ("three years") cannot be
// checked against the source here, which is one reason a human approves.
// ============================================================================

export const LIMITS = { hook: 140, min: 1200, max: 1800, hashtags: 3, line: 220 } as const;

/** Rules that need only the post. The admin editor runs these as Farjad types. */
export function shapeIssues(body: string): string[] {
  const issues: string[] = [];
  const text = body.trim();
  const len = text.length;
  if (len < LIMITS.min) issues.push(`Too short: ${len} characters (aim for ${LIMITS.min}–${LIMITS.max}).`);
  if (len > LIMITS.max) issues.push(`Too long: ${len} characters (aim for ${LIMITS.min}–${LIMITS.max}).`);

  const hook = text.split('\n')[0].trim();
  if (hook.length > LIMITS.hook) issues.push(`Hook is ${hook.length} characters; it must fit in ${LIMITS.hook} to show before "see more".`);

  // Short lines are the format: a wall of text loses the reader on a phone.
  const longLines = text.split('\n').filter((l) => l.trim().length > LIMITS.line).length;
  if (longLines) issues.push(`${longLines} line(s) longer than ${LIMITS.line} characters; break them up.`);

  const questions = (text.replace(/#\w+/g, '').match(/\?/g) ?? []).length;
  if (questions !== 1) issues.push(`Needs exactly one question to invite comments; found ${questions}.`);

  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
  const last = lines[lines.length - 1] ?? '';
  const tags = text.match(/(^|\s)#[A-Za-z][A-Za-z0-9]*/g) ?? [];
  const lastTags = last.split(/\s+/).filter((w) => /^#[A-Za-z][A-Za-z0-9]*$/.test(w));
  if (tags.length !== LIMITS.hashtags || lastTags.length !== LIMITS.hashtags || lastTags.length !== last.split(/\s+/).length) {
    issues.push(`Needs exactly ${LIMITS.hashtags} hashtags, alone on the last line; found ${tags.length}.`);
  }

  if (/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|ca|org|gov|net|io)\b/i.test(text)) {
    issues.push('Has a link in the body. The link goes in the first comment.');
  }
  if (/[؀-ۿ]/.test(text)) issues.push('Has Persian/Arabic script. The VisaRoads page is English only.');

  // "never guarantee" and "not a guarantee" are honest; "guaranteed approval" is not.
  for (const m of text.matchAll(/\bguarantee[sd]?\b/gi)) {
    const before = text.slice(Math.max(0, m.index! - 30), m.index!).toLowerCase();
    if (!/\b(never|not|no|nor|cannot|can't|won't|doesn't|don't|isn't|without)\b[^.!?\n]*$/.test(before)) {
      issues.push(`Uses "${m[0]}" as a promise. No guarantees.`);
      break;
    }
  }
  if (/immigration consult(ing|ancy)/i.test(text)) issues.push('Says "immigration consulting". VisaRoads does not offer it.');
  if (/\b(dm us|book (a|your) (call|consultation)|contact us|link in bio)\b/i.test(text)) {
    issues.push('Has a sales call to action. The post must stand on its own.');
  }
  return issues;
}

/**
 * Numbers as written in prose: 18,000 · 1.5 · 2026 · 21232 · 9.5%.
 * Commas are thousands separators, so they are removed before comparing.
 */
export function figures(text: string): string[] {
  const cleaned = text.replace(/#\w+/g, ' ');
  const out = new Set<string>();
  for (const m of cleaned.matchAll(/\d[\d,]*(?:\.\d+)?/g)) {
    const n = m[0].replace(/,(?=\d{3}\b)/g, '').replace(/[.,]+$/, '');
    if (n) out.add(n);
  }
  return [...out];
}

/** Every figure in the post that the source does not contain. */
export function unsourcedFigures(body: string, source: string): string[] {
  const have = new Set(figures(source));
  return figures(body).filter((n) => !have.has(n));
}

export function postIssues(body: string, source: string): string[] {
  const issues = shapeIssues(body);
  const missing = unsourcedFigures(body, source);
  if (missing.length) issues.push(`Figures not found in the source page: ${missing.join(', ')}.`);
  return issues;
}
