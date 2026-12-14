// ============================================================================
// lib/team-match/purge.ts
// Retention for investor team-match requests: 12 months from the day the
// request was sent (Farjad, 14 Dec 2026; the consent line promises it).
// TEAM_MATCH_RETENTION_MONTHS overrides it (1–60). Run daily by
// GET /api/cron/team-match-purge.
//
// Each expired request is deleted first; then its own ConsentRecord (clientRef
// `team-match:<request id>`) goes too, unless something else still links to
// it (a case study, another request): then the record stays. The relation is
// ON DELETE RESTRICT, so a record still in use cannot go by accident. Own
// booking keeps no ConsentRecord (its consent version and time are columns on
// the Booking row and are purged with it), so both purges leave no consent
// evidence behind for a deleted request. Dependencies are passed in so
// tests never touch a real database.
// ============================================================================

export const DEFAULT_RETENTION_MONTHS = 12;

/** Months a team-match request is kept after it was sent. DEFAULT 12. */
export function retentionMonths(env: Record<string, string | undefined> = process.env): number {
  const v = env.TEAM_MATCH_RETENTION_MONTHS;
  if (v === undefined || v.trim() === '') return DEFAULT_RETENTION_MONTHS;
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 60 ? n : DEFAULT_RETENTION_MONTHS;
}

/** Requests created before this moment are past retention. */
export function purgeCutoff(now: Date, months: number): Date {
  const cut = new Date(now.getTime());
  cut.setUTCMonth(cut.getUTCMonth() - months);
  return cut;
}

export type PurgeStore = {
  /** Expired requests: their id and linked consent record, if any. */
  expired: (before: Date) => Promise<{ id: string; consentId: string | null }[]>;
  /** Deletes these requests; returns how many went. */
  deleteRequests: (ids: string[]) => Promise<number>;
  /** Of these consent records, the team-match ones (clientRef team-match:<one of requestIds>) nothing references any more. */
  orphanConsents: (ids: string[], requestIds: string[]) => Promise<string[]>;
  /** Deletes these consent records; returns how many went. */
  deleteConsents: (ids: string[]) => Promise<number>;
};

export type PurgeResult = { deleted: number; consentsDeleted: number; consentsKept: number };

export async function purgeTeamMatches(deps: { store: PurgeStore; now?: () => Date; months?: number }): Promise<PurgeResult> {
  const now = (deps.now ?? (() => new Date()))();
  const rows = await deps.store.expired(purgeCutoff(now, deps.months ?? retentionMonths()));
  if (rows.length === 0) return { deleted: 0, consentsDeleted: 0, consentsKept: 0 };

  const consentIds = [...new Set(rows.map((r) => r.consentId).filter((c): c is string => !!c))];
  // Requests first: the consent check below then sees only what still links to each record.
  const deleted = await deps.store.deleteRequests(rows.map((r) => r.id));
  const orphans = consentIds.length ? await deps.store.orphanConsents(consentIds, rows.map((r) => r.id)) : [];
  const consentsDeleted = orphans.length ? await deps.store.deleteConsents(orphans) : 0;
  return { deleted, consentsDeleted, consentsKept: consentIds.length - consentsDeleted };
}

type PrismaLike = {
  teamMatchRequest: {
    findMany: (args: { where: { createdAt: { lt: Date } }; select: { id: true; consentId: true } }) => Promise<{ id: string; consentId: string | null }[]>;
    deleteMany: (args: { where: { id: { in: string[] } } }) => Promise<{ count: number }>;
  };
  consentRecord: {
    findMany: (args: {
      where: { id: { in: string[] }; clientRef: { in: string[] }; teamMatches: { none: object }; caseStudies: { none: object } };
      select: { id: true };
    }) => Promise<{ id: string }[]>;
    deleteMany: (args: { where: { id: { in: string[] }; teamMatches: { none: object }; caseStudies: { none: object } } }) => Promise<{ count: number }>;
  };
};

/** The Prisma-backed store. The consent delete re-checks "nothing links to it" in the same query. */
export function prismaPurgeStore(db: PrismaLike): PurgeStore {
  const unlinked = { teamMatches: { none: {} }, caseStudies: { none: {} } };
  return {
    expired: (before) => db.teamMatchRequest.findMany({ where: { createdAt: { lt: before } }, select: { id: true, consentId: true } }),
    deleteRequests: async (ids) => (await db.teamMatchRequest.deleteMany({ where: { id: { in: ids } } })).count,
    orphanConsents: async (ids, requestIds) =>
      (await db.consentRecord.findMany({ where: { id: { in: ids }, clientRef: { in: requestIds.map((r) => `team-match:${r}`) }, ...unlinked }, select: { id: true } })).map((r) => r.id),
    deleteConsents: async (ids) => (await db.consentRecord.deleteMany({ where: { id: { in: ids }, ...unlinked } })).count,
  };
}
