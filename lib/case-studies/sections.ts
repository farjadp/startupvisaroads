// ============================================================================
// lib/case-studies/sections.ts
// How a case's claims become the numbered sections of its page. Shared by the
// live CaseView and the v2 SrCaseView (spec 14 §4), so both views group the
// same claims the same way. Pure.
// ============================================================================
import type { PublicCase, PublicClaim } from './public';
import { COPY, type Lang } from '@/components/case-studies/copy';

export type CaseSection = { key: string; title: string; claims: PublicClaim[] };

export function sectionsFor(c: Pick<PublicCase, 'type' | 'claims'>, lang: Lang): CaseSection[] {
  const s = COPY[lang].sections;
  const of = (...kinds: string[]) => c.claims.filter((x) => kinds.includes(x.kind));
  if (c.type === 'CLIENT_CASE') {
    return [
      { key: 'facts', title: s.facts, claims: of('fact') },
      { key: 'problem', title: s.problem, claims: of('problem') },
      { key: 'action', title: s.action, claims: of('action') },
      { key: 'result', title: s.result, claims: of('outcome') },
    ];
  }
  const erred = of('error_found');
  return [
    { key: 'facts', title: s.facts, claims: of('fact') },
    { key: 'issue', title: s.issue, claims: of('issue', 'standard') },
    { key: 'held', title: s.held, claims: of('holding') },
    erred.length
      ? { key: 'erred', title: s.erred, claims: [...erred, ...of('no_error')] }
      : { key: 'erred', title: s.noError, claims: of('no_error') },
  ];
}

/** Up to three claims per paragraph (live rule). */
export function claimChunks<T>(claims: T[], size = 3): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < claims.length; i += size) out.push(claims.slice(i, i + size));
  return out;
}
