// ============================================================================
// lib/booking/store.ts
// Server only. Where bookings live: Prisma in the app, an in-memory twin in
// tests. The unique slotLock column is the database's own guard against two
// live bookings for one start (it holds across Cloud Run instances); the
// service frees it when a booking fails or is cancelled.
// ============================================================================
import type { PrismaClient } from '@prisma/client';
// Note: a Prisma NOT / not on a nullable column also drops NULL rows (SQL three-valued logic), so «not marked» is written as error null OR not the mark.

/** Error mark of a row whose calendar answer was lost (lib/booking/service.ts). Here to avoid an import cycle. */
export const TIMEOUT_MARK = 'calendar-timeout';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'FAILED';

export type BookingRow = {
  id: string;
  ref: string;
  meetingType: string;
  startsAt: Date;
  endsAt: Date;
  inviteeTz: string;
  status: BookingStatus;
  slotLock: string | null;
  idempotencyKey: string;
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  telegram: string | null;
  route: string;
  stage: string;
  horizon: string;
  note: string | null;
  googleEventId: string | null;
  consentVersion: string;
  consentAt: Date;
  ipHash: string | null;
  error: string | null;
  cancelledAt: Date | null;
  purgeAfter: Date;
  createdAt: Date;
};

export type NewBooking = Omit<BookingRow, 'id' | 'status' | 'googleEventId' | 'error' | 'cancelledAt' | 'createdAt'>;

export class SlotTakenError extends Error {}
export class DuplicateRefError extends Error {}

export interface BookingStore {
  byIdempotencyKey(key: string): Promise<BookingRow | null>;
  byId(id: string): Promise<BookingRow | null>;
  /** Live bookings (CONFIRMED, or PENDING newer than `pendingSince`) that overlap a span. */
  liveOverlapping(start: Date, end: Date, pendingSince: Date): Promise<BookingRow[]>;
  /** Live bookings inside a window: busy times for the slot list. */
  liveBetween(from: Date, to: Date, pendingSince: Date): Promise<{ startsAt: Date; endsAt: Date }[]>;
  /** Throws SlotTakenError when slotLock is already held, DuplicateRefError on a ref collision. */
  createPending(b: NewBooking): Promise<BookingRow>;
  update(id: string, patch: Partial<Pick<BookingRow, 'status' | 'slotLock' | 'googleEventId' | 'error' | 'cancelledAt'>>): Promise<BookingRow>;
  /** Upcoming live bookings (CONFIRMED, or PENDING newer than `pendingSince`) for one email, oldest first. */
  liveForEmail(email: string, now: Date, pendingSince: Date): Promise<BookingRow[]>;
  /** Bookings (PENDING, CONFIRMED or CANCELLED) created at or after `since`, optionally from one hashed IP. */
  countSince(since: Date, ipHash?: string): Promise<number>;
  /** Rows whose retention ended (purgeAfter before `now`), oldest first, at most 200. */
  expired(now: Date): Promise<BookingRow[]>;
  deleteIds(ids: string[]): Promise<number>;
  /** PENDING rows created before `before`: the reconciler's work list. */
  pendingBefore(before: Date): Promise<BookingRow[]>;
  /** Free slot locks held by PENDING rows older than `before` (a crashed request); rows awaiting a lost calendar answer are left to the reconciler. */
  releaseStale(before: Date): Promise<number>;
}

// ─── Prisma ────────────────────────────────────────────────────────────────

type UniqueError = { code?: string; meta?: { target?: unknown } };

export function prismaStore(prisma: PrismaClient): BookingStore {
  // A PENDING row counts while fresh, or while it awaits a lost calendar answer (the event may exist).
  const live = (pendingSince: Date) => ({
    OR: [{ status: 'CONFIRMED' }, { status: 'PENDING', createdAt: { gte: pendingSince } }, { status: 'PENDING', error: TIMEOUT_MARK }],
  });
  return {
    byIdempotencyKey: async (key) => (await prisma.booking.findUnique({ where: { idempotencyKey: key } })) as BookingRow | null,
    byId: async (id) => (await prisma.booking.findUnique({ where: { id } })) as BookingRow | null,
    liveOverlapping: async (start, end, pendingSince) =>
      (await prisma.booking.findMany({ where: { AND: [live(pendingSince), { startsAt: { lt: end } }, { endsAt: { gt: start } }] } })) as BookingRow[],
    liveBetween: (from, to, pendingSince) =>
      prisma.booking.findMany({
        where: { AND: [live(pendingSince), { startsAt: { lt: to } }, { endsAt: { gt: from } }] },
        select: { startsAt: true, endsAt: true },
      }),
    async createPending(b) {
      try {
        return (await prisma.booking.create({ data: { ...b, status: 'PENDING' } })) as BookingRow;
      } catch (e) {
        const err = e as UniqueError;
        if (err?.code === 'P2002') {
          const target = JSON.stringify(err.meta?.target ?? '');
          if (target.includes('slotLock')) throw new SlotTakenError('slot taken');
          if (target.includes('ref')) throw new DuplicateRefError('ref collision');
        }
        throw e;
      }
    },
    liveForEmail: async (email, now, pendingSince) =>
      (await prisma.booking.findMany({
        where: { AND: [live(pendingSince), { email: email.trim().toLowerCase() }, { startsAt: { gt: now } }] },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      })) as BookingRow[],
    countSince: (since, ipHash) =>
      prisma.booking.count({ where: { createdAt: { gte: since }, status: { in: ['PENDING', 'CONFIRMED', 'CANCELLED'] }, ...(ipHash ? { ipHash } : {}) } }),
    update: async (id, patch) => (await prisma.booking.update({ where: { id }, data: patch })) as BookingRow,
    expired: async (now) => (await prisma.booking.findMany({ where: { purgeAfter: { lt: now } }, orderBy: { purgeAfter: 'asc' }, take: 200 })) as BookingRow[],
    deleteIds: async (ids) => (ids.length ? (await prisma.booking.deleteMany({ where: { id: { in: ids } } })).count : 0),
    pendingBefore: async (before) => (await prisma.booking.findMany({ where: { status: 'PENDING', createdAt: { lt: before } }, take: 100 })) as BookingRow[],
    releaseStale: async (before) =>
      (await prisma.booking.updateMany({ where: { status: 'PENDING', createdAt: { lt: before }, OR: [{ error: null }, { error: { not: TIMEOUT_MARK } }] }, data: { status: 'FAILED', slotLock: null, error: 'stale pending' } })).count,
  };
}

// ─── memory (tests) ────────────────────────────────────────────────────────

export function memoryStore(): BookingStore & { rows: Map<string, BookingRow> } {
  const rows = new Map<string, BookingRow>();
  let n = 0;
  const isLive = (r: BookingRow, since: Date) => r.status === 'CONFIRMED' || (r.status === 'PENDING' && (r.createdAt >= since || r.error === TIMEOUT_MARK));
  return {
    rows,
    byIdempotencyKey: async (key) => [...rows.values()].find((r) => r.idempotencyKey === key) ?? null,
    byId: async (id) => rows.get(id) ?? null,
    liveOverlapping: async (start, end, since) => [...rows.values()].filter((r) => isLive(r, since) && r.startsAt < end && r.endsAt > start),
    liveBetween: async (from, to, since) => [...rows.values()].filter((r) => isLive(r, since) && r.startsAt < to && r.endsAt > from),
    async createPending(b) {
      const all = [...rows.values()];
      if (b.slotLock && all.some((r) => r.slotLock === b.slotLock)) throw new SlotTakenError('slot taken');
      if (all.some((r) => r.ref === b.ref)) throw new DuplicateRefError('ref collision');
      if (all.some((r) => r.idempotencyKey === b.idempotencyKey)) throw new Error('idempotency key reused');
      const row: BookingRow = { ...b, id: `bk${String(++n).padStart(8, '0')}`, status: 'PENDING', googleEventId: null, error: null, cancelledAt: null, createdAt: new Date() };
      rows.set(row.id, row);
      return row;
    },
    liveForEmail: async (email, now, since) =>
      [...rows.values()]
        .filter((r) => isLive(r, since) && r.email === email.trim().toLowerCase() && r.startsAt > now)
        .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id)),
    countSince: async (since, ipHash) =>
      [...rows.values()].filter((r) => r.createdAt >= since && r.status !== 'FAILED' && (!ipHash || r.ipHash === ipHash)).length,
    async update(id, patch) {
      const row = rows.get(id);
      if (!row) throw new Error('no row');
      Object.assign(row, patch);
      return row;
    },
    expired: async (now) => [...rows.values()].filter((r) => r.purgeAfter < now),
    async deleteIds(ids) {
      let c = 0;
      for (const id of ids) if (rows.delete(id)) c++;
      return c;
    },
    pendingBefore: async (before) => [...rows.values()].filter((r) => r.status === 'PENDING' && r.createdAt < before),
    async releaseStale(before) {
      let c = 0;
      for (const r of rows.values()) {
        if (r.status === 'PENDING' && r.createdAt < before && r.error !== TIMEOUT_MARK) {
          Object.assign(r, { status: 'FAILED', slotLock: null, error: 'stale pending' });
          c++;
        }
      }
      return c;
    },
  };
}
