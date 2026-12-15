// The evidence pool for Persian briefs, 8–15 Dec 2026: every one drew from
// the fifteen pinned sources alone (291 passages), because the pinned ones
// counted toward "enough matched, do not widen".
import { describe, it, expect } from 'vitest';
import { onPreferredHost, poolFor, selectPassages } from '../retrieve';

const doc = (id: string, o: { pinned?: boolean; topics?: string[]; trust?: string; url?: string } = {}) => ({
  id,
  url: o.url ?? `https://example.com/${id}`,
  matchedTopics: '[]',
  source: { url: o.url ?? null, trust: o.trust ?? 'press', pinned: !!o.pinned, topics: JSON.stringify(o.topics ?? []) },
});

const pinned = Array.from({ length: 15 }, (_, i) => doc(`pin${i}`, { pinned: true, topics: ['start-up visa paused'], trust: 'official', url: 'https://www.canada.ca/start-visa' }));
const feed = Array.from({ length: 40 }, (_, i) => doc(`news${i}`, { topics: ['express entry', 'work permit'] }));
const studyFunds = doc('ircc-funds', { trust: 'official', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html', topics: ['study permit', 'proof of funds'] });
const all = [...pinned, ...feed, studyFunds];

describe('poolFor', () => {
  it('widens to the whole corpus when only pinned sources match a Persian brief', () => {
    const pool = poolFor(all, ['پذیرش تحصیلی کانادا', 'مجوز تحصیل']);
    expect(pool).toHaveLength(all.length);
  });

  it('still narrows when three or more unpinned documents match, keeping pinned ones', () => {
    const pool = poolFor(all, ['express entry draw']);
    expect(pool.filter((d) => d.id.startsWith('news'))).toHaveLength(40);
    expect(pool.filter((d) => d.source.pinned)).toHaveLength(15);
    expect(pool).not.toContain(studyFunds);
  });

  it('keeps the brief’s own authority in a narrowed pool', () => {
    const pool = poolFor(all, ['express entry draw'], ['canada.ca']);
    expect(pool).toContain(studyFunds);
  });

  it('returns everything when the brief has no topics', () => {
    expect(poolFor(all, [])).toBe(all);
  });
});

describe('onPreferredHost', () => {
  it('matches the host and its subdomains, official pages only', () => {
    expect(onPreferredHost(studyFunds, ['canada.ca'])).toBe(true);
    expect(onPreferredHost(doc('x', { trust: 'official', url: 'https://ircc.canada.ca/fees' }), ['canada.ca'])).toBe(true);
    expect(onPreferredHost(doc('x', { trust: 'press', url: 'https://www.canada.ca/x' }), ['canada.ca'])).toBe(false);
    expect(onPreferredHost(doc('x', { trust: 'official', url: 'https://notcanada.ca/x' }), ['canada.ca'])).toBe(false);
    expect(onPreferredHost(studyFunds, [])).toBe(false);
  });
});

describe('selectPassages', () => {
  const p = (docId: string, score: number, preferred = false) => ({ docId, score, preferred, text: `${docId}-${score}` });

  it('guarantees the official slots even when press passages score higher, then fills by score', () => {
    const sorted = [p('a', 0.9), p('b', 0.89), p('c', 0.88), p('d', 0.87), p('gov', 0.4, true), p('gov', 0.39, true)];
    const out = selectPassages(sorted, { k: 4, perDocument: 4, officialSlots: 2 });
    expect(out.map((x) => x.docId)).toEqual(['a', 'b', 'gov', 'gov']);
  });

  it('is the plain top-k when there are no official slots', () => {
    const sorted = [p('a', 0.9), p('b', 0.8), p('gov', 0.4, true)];
    expect(selectPassages(sorted, { k: 2, perDocument: 4, officialSlots: 0 }).map((x) => x.docId)).toEqual(['a', 'b']);
  });

  it('applies the per-document cap and minScore', () => {
    const sorted = [p('a', 0.9), p('a', 0.85), p('a', 0.8), p('b', 0.1)];
    expect(selectPassages(sorted, { k: 5, perDocument: 2, officialSlots: 0, minScore: 0.5 }).map((x) => x.score)).toEqual([0.9, 0.85]);
  });
});
