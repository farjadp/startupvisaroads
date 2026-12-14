// Team-match retention: the 12-month cutoff, the env override, and the rule
// that a consent record goes only when nothing else links to it. In-memory
// store, no database.
import { describe, it, expect } from 'vitest';
import { purgeCutoff, purgeTeamMatches, retentionMonths, type PurgeStore } from '@/lib/team-match/purge';

type Req = { id: string; consentId: string | null; createdAt: Date };

function memoryStore(reqs: Req[], caseStudyConsents: string[], consents: string[], clientRefs: Record<string, string> = {}) {
  const state = { reqs: [...reqs], consents: new Set(consents), order: [] as string[] };
  // By default each consent belongs to the request that first names it.
  const ref = (c: string) => clientRefs[c] ?? `team-match:${reqs.find((r) => r.consentId === c)?.id}`;
  const linked = (c: string) => state.reqs.some((r) => r.consentId === c) || caseStudyConsents.includes(c);
  const store: PurgeStore = {
    expired: async (before) => state.reqs.filter((r) => r.createdAt < before).map(({ id, consentId }) => ({ id, consentId })),
    deleteRequests: async (ids) => {
      state.order.push('requests');
      const n = state.reqs.length;
      state.reqs = state.reqs.filter((r) => !ids.includes(r.id));
      return n - state.reqs.length;
    },
    orphanConsents: async (ids, requestIds) => ids.filter((c) => state.consents.has(c) && !linked(c) && requestIds.map((r) => `team-match:${r}`).includes(ref(c))),
    deleteConsents: async (ids) => {
      state.order.push('consents');
      // ON DELETE RESTRICT: a record a request still points at cannot go.
      if (ids.some((c) => state.reqs.some((r) => r.consentId === c))) throw new Error('restrict');
      return ids.filter((c) => !linked(c) && state.consents.delete(c)).length;
    },
  };
  return { store, state };
}

const NOW = new Date('2026-12-14T12:00:00Z');

describe('team-match retention', () => {
  it('defaults to 12 months and accepts a sane override', () => {
    expect(retentionMonths({})).toBe(12);
    expect(retentionMonths({ TEAM_MATCH_RETENTION_MONTHS: '6' })).toBe(6);
    expect(retentionMonths({ TEAM_MATCH_RETENTION_MONTHS: '0' })).toBe(12);
    expect(retentionMonths({ TEAM_MATCH_RETENTION_MONTHS: 'abc' })).toBe(12);
    expect(retentionMonths({ TEAM_MATCH_RETENTION_MONTHS: '61' })).toBe(12);
  });

  it('cuts off exactly 12 months back', () => {
    expect(purgeCutoff(NOW, 12).toISOString()).toBe('2025-12-14T12:00:00.000Z');
  });

  it('deletes only requests older than the cutoff, with their unlinked consent', async () => {
    const { store, state } = memoryStore(
      [
        { id: 'old', consentId: 'c-old', createdAt: new Date('2025-12-01T00:00:00Z') },
        { id: 'new', consentId: 'c-new', createdAt: new Date('2026-01-01T00:00:00Z') },
      ],
      [],
      ['c-old', 'c-new'],
    );
    const res = await purgeTeamMatches({ store, now: () => NOW, months: 12 });
    expect(res).toEqual({ deleted: 1, consentsDeleted: 1, consentsKept: 0 });
    expect(state.reqs.map((r) => r.id)).toEqual(['new']);
    expect([...state.consents]).toEqual(['c-new']);
  });

  it('keeps a consent record a case study or a newer request still uses', async () => {
    const { store, state } = memoryStore(
      [
        { id: 'a', consentId: 'shared', createdAt: new Date('2025-01-01T00:00:00Z') },
        { id: 'b', consentId: 'shared', createdAt: new Date('2026-06-01T00:00:00Z') },
        { id: 'c', consentId: 'case', createdAt: new Date('2025-01-01T00:00:00Z') },
        { id: 'd', consentId: null, createdAt: new Date('2025-01-01T00:00:00Z') },
      ],
      ['case'],
      ['shared', 'case'],
    );
    const res = await purgeTeamMatches({ store, now: () => NOW, months: 12 });
    expect(res).toEqual({ deleted: 3, consentsDeleted: 0, consentsKept: 2 });
    expect(state.reqs.map((r) => r.id)).toEqual(['b']);
    expect([...state.consents].sort()).toEqual(['case', 'shared']);
  });

  it('deletes the requests before their consent records', async () => {
    const { store, state } = memoryStore([{ id: 'old', consentId: 'c', createdAt: new Date('2025-01-01T00:00:00Z') }], [], ['c']);
    await purgeTeamMatches({ store, now: () => NOW, months: 12 });
    expect(state.order).toEqual(['requests', 'consents']);
  });

  it('never deletes a consent record that is not this request\'s own team-match record', async () => {
    const { store, state } = memoryStore([{ id: 'old', consentId: 'c', createdAt: new Date('2025-01-01T00:00:00Z') }], [], ['c'], { c: 'client-42' });
    const res = await purgeTeamMatches({ store, now: () => NOW, months: 12 });
    expect(res).toEqual({ deleted: 1, consentsDeleted: 0, consentsKept: 1 });
    expect(state.consents.has('c')).toBe(true);
  });

  it('does nothing when nothing has expired', async () => {
    const { store } = memoryStore([{ id: 'x', consentId: 'c', createdAt: new Date('2026-12-01T00:00:00Z') }], [], ['c']);
    expect(await purgeTeamMatches({ store, now: () => NOW, months: 12 })).toEqual({ deleted: 0, consentsDeleted: 0, consentsKept: 0 });
  });
});
