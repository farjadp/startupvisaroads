// ============================================================================
// lib/autopilot/repeats.ts
// Catch a repeat at the PLAN, before a whole article is paid for.
//
// WHY THIS EXISTS
// From 8 to 15 Dec 2026 the Persian lane published nothing. The repeat check
// (sameSubject in text.ts) was right every time; the trouble was where it ran.
// It only ever looked at the FINISHED title, after a draft, an expansion and a
// humanising pass had been bought. Meanwhile the planner was proposing the
// same handful of subjects every morning — spouse work rights in Finland or
// Denmark, family life in Tallinn — because nothing told it they had been
// refused the day before, or that it had already drafted them:
//
//   · published titles were in its prompt, but drafts were not, so a subject
//     held as a DRAFT (no official citation) came straight back next day;
//   · a brief refused as a repeat left no trace, so it was planned again;
//   · its own working title was never run through the check, so a brief the
//     gate was certain to refuse went all the way to the writer.
//
// This module is the same check, run earlier and against a longer memory.
// The threshold is sameSubject's own and is not changed here.
// ============================================================================
import { sameSubject } from './text';

/** How far back a refused-as-repeat title is remembered. */
export const REFUSED_MEMORY_DAYS = 14;

/** A run's `skipped` JSON → the titles it refused because they repeated something. */
export function refusedAsRepeat(skippedJson: string | null | undefined): string[] {
  if (!skippedJson) return [];
  let rows: unknown;
  try {
    rows = JSON.parse(skippedJson);
  } catch {
    return [];
  }
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((r): r is { title: string; reason: string } => !!r && typeof r.title === 'string' && typeof r.reason === 'string')
    // The two repeat refusals in writer.ts: the title check and the body check.
    .filter((r) => /^already published as|^repeats /.test(r.reason))
    .map((r) => r.title.trim())
    .filter(Boolean);
}

/** The title in `avoid` this one repeats, if any. */
export function repeatOf(title: string, avoid: readonly string[]): string | undefined {
  const t = title.trim();
  if (!t) return undefined;
  return avoid.find((a) => a.trim() === t || sameSubject(a, t));
}

/** Split planned briefs into the ones worth writing and the ones the repeat check would refuse anyway. */
export function dropRepeats<T extends { workingTitle: string }>(
  briefs: T[],
  avoid: readonly string[],
): { kept: T[]; dropped: { brief: T; of: string }[] } {
  const kept: T[] = [];
  const dropped: { brief: T; of: string }[] = [];
  for (const b of briefs) {
    // Earlier briefs in the same plan count too: two briefs on one subject is
    // one article and one refusal.
    const of = repeatOf(b.workingTitle, [...avoid, ...kept.map((k) => k.workingTitle)]);
    if (of) dropped.push({ brief: b, of });
    else kept.push(b);
  }
  return { kept, dropped };
}
