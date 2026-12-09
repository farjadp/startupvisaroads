// ============================================================================
// lib/linkedin/select.ts
// Which page gets the next LinkedIn post.
//
// Three a day since 9 Dec 2026, so older pages come back too: news only while
// it is fresh (three weeks), everything else up to two years old, ageing
// slowly. The week is kept a mix — each kind already booked that week costs a
// little — with a lean towards Canada, most of the page's audience, and at
// most three court case studies a week. Pure scoring here; loading lives in
// queue.ts.
// ============================================================================

export type SourceKind = 'news' | 'case-study' | 'explainer' | 'guide' | 'other';

export type Candidate = {
  sourceType: 'article' | 'case-study';
  sourceId: string;
  title: string;
  url: string;
  publishedAt: Date;
};

/** News older than this is not news. */
export const NEWS_MAX_AGE_DAYS = 21;
/** Anything older than this is not reposted. */
export const MAX_AGE_DAYS = 730;
/** Case studies are long reads; the page is not a law report. */
export const CASE_STUDIES_PER_WEEK = 3;

const NEWS = /\b(draws?|hack(ed)?|breach|announce[sd]?|raises?|cuts?|paused?|pauses|quota|targets|allocations|levels plan|new(?! (brunswick|zealand|york|jersey|south wales))|ends?|closes?|opens?)\b/i;
const EXPLAINER = /\b(rules?|points|requirements|criteria|what (it|this) means|explained|vs\.?|versus|changes?|matters|eligib\w*)\b/i;
const GUIDE = /\b(guide|how to|steps|checklist|what to do|preparing|prepare)\b/i;
const CANADA = /\b(canada|canadian|ircc|express entry|pnp|alberta|ontario|manitoba|nova scotia|new brunswick|prince edward|pei|british columbia|saskatchewan|yukon|quebec|federal court|start-?up visa|rcip)\b/i;

export function classify(c: Pick<Candidate, 'sourceType' | 'title'>): SourceKind {
  if (c.sourceType === 'case-study') return 'case-study';
  if (NEWS.test(c.title)) return 'news';
  if (EXPLAINER.test(c.title)) return 'explainer';
  if (GUIDE.test(c.title)) return 'guide';
  return 'other';
}

const BASE: Record<SourceKind, number> = { news: 4, 'case-study': 3, explainer: 3, guide: 3, other: 2.5 };

/**
 * Higher is better; 0 means "don't post this".
 * `bookedKinds` are the kinds already queued for the week the slot falls in,
 * so a week reads as a mix, not three explainers.
 */
export function score(c: Candidate, now: Date, bookedKinds: SourceKind[] = []): number {
  const kind = classify(c);
  const ageDays = (now.getTime() - c.publishedAt.getTime()) / 86_400_000;
  if (ageDays < 0 || ageDays > MAX_AGE_DAYS) return 0;
  if (kind === 'news' && ageDays > NEWS_MAX_AGE_DAYS) return 0;
  let s = BASE[kind];
  // News goes stale fast; everything else loses at most one point over two years.
  s -= kind === 'news' ? ageDays * 0.15 : (ageDays / MAX_AGE_DAYS) * 1;
  if (CANADA.test(c.title)) s += 1;
  // A week reads as a mix: each post of the same kind already booked costs a little.
  const same = bookedKinds.filter((k) => k === kind).length;
  s -= same * 0.25;
  if (kind === 'case-study' && same >= CASE_STUDIES_PER_WEEK) return 0;
  // Eligible pages always score above zero, so a busy week never runs dry.
  return Math.max(0.01, s);
}

export function pickBest(cands: Candidate[], now: Date, bookedKinds: SourceKind[] = []): Candidate | null {
  let best: Candidate | null = null;
  let bestScore = 0;
  for (const c of cands) {
    const s = score(c, now, bookedKinds);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best;
}
