// ============================================================================
// lib/not-found/closest.ts
// The 404 departures board's "did you mean" row: the known page whose path is
// closest to the one the reader asked for. A typo (/europe/finlnd), a missing
// parent (/finland) or a stray trailing slash or case still finds its page;
// a path that is nothing like any page finds none, so the board never guesses
// wildly. Pure and synchronous: the client board calls it on the pathname.
// ============================================================================
import { FA_PATHS, FA_PAIRED } from '@/lib/fa/paths';

/** Lower-case, no locale prefix, no query, hash or trailing slash. */
export function normalisePath(path: string): string {
  let p = path.split(/[?#]/)[0].toLowerCase();
  try {
    p = decodeURIComponent(p);
  } catch {
    // keep the raw path
  }
  p = p.replace(/^\/(fa|en)(?=\/|$)/, '').replace(/\/+$/, '');
  return p;
}

/** Levenshtein distance, two rows. */
export function distance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

const last = (p: string) => p.slice(p.lastIndexOf('/') + 1);

/**
 * The closest candidate, or null. Candidates are locale-less paths ('/pnp/bc').
 * A whole-path match within ~30% of its length wins; otherwise a last-segment
 * match (the reader dropped or changed the parent) within ~25%.
 */
export function closestPath(requested: string, candidates: readonly string[]): string | null {
  const want = normalisePath(requested);
  if (!want) return null;
  const pool = candidates.filter((c) => c !== '');

  let best: string | null = null;
  let bestScore = Infinity;
  for (const c of pool) {
    const d = distance(want, c);
    if (d <= Math.max(1, Math.floor(c.length * 0.3)) && d < bestScore) {
      best = c;
      bestScore = d;
    }
  }
  if (best !== null) return best;

  const tail = last(want);
  if (tail.length < 4) return null;
  for (const c of pool) {
    const ct = last(c);
    const d = distance(tail, ct);
    if (d <= Math.floor(ct.length * 0.25) && d < bestScore) {
      best = c;
      bestScore = d;
    }
  }
  return best;
}

/** Persian pages a guess may point to. */
export const FA_CANDIDATES: readonly string[] = FA_PATHS;

/** English pages a guess may point to: every English twin of a Persian page, plus the English-only hubs. */
export const EN_CANDIDATES: readonly string[] = Array.from(
  new Set<string>([
    ...Object.values(FA_PAIRED).filter((p): p is string => typeof p === 'string' && p !== ''),
    '/destinations',
    '/which-path',
    '/book-meeting',
    '/blog',
    '/pricing',
    '/about',
    '/contact',
    '/faq',
    '/team',
    '/mentorship',
    '/services',
    '/tools',
    '/resources',
    '/case-studies',
    '/partners',
  ]),
);
