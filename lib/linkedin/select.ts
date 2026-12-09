// ============================================================================
// lib/linkedin/select.ts
// Which page gets the next LinkedIn post.
//
// Not every article: three or four a week, drawn from four kinds — news
// explained, court case studies, policy explainers and route guides — with a
// lean towards Canada, which is most of the page's audience. Pure scoring
// here; loading lives in queue.ts.
// ============================================================================

export type SourceKind = 'news' | 'case-study' | 'explainer' | 'guide' | 'other';

export type Candidate = {
  sourceType: 'article' | 'case-study';
  sourceId: string;
  title: string;
  url: string;
  publishedAt: Date;
};

/** Older than this, a page is not "this week's" post any more. */
export const MAX_AGE_DAYS = 21;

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

const BASE: Record<SourceKind, number> = { news: 3, 'case-study': 3, explainer: 3, guide: 2, other: 0 };

/**
 * Higher is better; ≤ 0 means "don't post this".
 * `bookedKinds` are the kinds already queued for the week the slot falls in,
 * so a week reads as a mix, not three explainers.
 */
export function score(c: Candidate, now: Date, bookedKinds: SourceKind[] = []): number {
  const kind = classify(c);
  const ageDays = (now.getTime() - c.publishedAt.getTime()) / 86_400_000;
  if (ageDays > MAX_AGE_DAYS || ageDays < 0 || BASE[kind] === 0) return 0;
  let s = BASE[kind];
  // News goes stale fastest; everything else ages slowly.
  s -= ageDays * (kind === 'news' ? 0.25 : 0.1);
  if (CANADA.test(c.title)) s += 1;
  if (bookedKinds.includes(kind)) s -= 1.5;
  // One case study a week at most: they are long reads and the page is not a law report.
  if (kind === 'case-study' && bookedKinds.includes('case-study')) s -= 10;
  return s;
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
