// ============================================================================
// lib/booking/calendar.ts
// Server only. The calendar behind our own booking, as one small interface
// with two implementations:
//
//  - bridge: the Apps Script web app in scripts/booking-calendar/Code.gs,
//    deployed by Farjad as farjad@visaroads.com (same pattern as
//    lib/meetup-calendar.ts). It answers free/busy, creates the event with a
//    Google Meet link and the visitor as guest (Google sends the invitation
//    email), and cancels it. Its own lock + free/busy re-check is the final
//    guard against two people taking one slot.
//  - mock: an in-memory calendar for dev and tests. It never touches Google
//    and never sends anything.
//
// What reaches Google: a fixed title with the reference, a fixed
// description with the reference and the manage link, the visitor's email
// with a display name cut to the first and last word of a validated name
// (lib/booking/schema.ts isPersonName / calendarName), and as more guests
// the emails the visitor invited and the team's (BOOKING_TEAM_GUESTS). The
// intake answers, the note, phone, WhatsApp and Telegram never leave our
// database.
// ============================================================================
import { randomUUID } from 'crypto';
import type { Interval } from './slots';
import type { BookingMode, Env } from './config';

export type CreateInput = {
  start: Date;
  end: Date;
  title: string;
  description: string;
  guestEmail: string;
  guestName: string;
  /** More guests on the same event: the visitor's invitees and the team (emails only, no names). */
  extraGuests?: string[];
  /** Same value on a retry: the bridge returns the event it already made. */
  requestId: string;
};

/**
 * created / taken / failed are definite. unknown: the request may have
 * reached Google (timeout, network drop, 5xx) — the event may exist. The
 * caller keeps the row PENDING and asks again with the same requestId,
 * which the script answers with the event it already made.
 */
export type CreateResult = { status: 'created'; eventId: string; meetUrl?: string } | { status: 'taken' } | { status: 'failed'; error: string } | { status: 'unknown'; error: string };
export type CancelResult = 'cancelled' | 'gone' | 'failed';
export type LookupResult = { status: 'found'; eventId: string; meetUrl?: string } | { status: 'none' } | { status: 'failed' };

/** A Google Meet link as the bridge returns it (event.hangoutLink), or undefined: nothing else is stored or sent on. */
export function meetLink(v: unknown): string | undefined {
  return typeof v === 'string' && /^https:\/\/meet\.google\.com\/[a-z0-9-]{3,64}$/.test(v) ? v : undefined;
}

export interface CalendarAdapter {
  readonly kind: 'bridge' | 'mock';
  freeBusy(from: Date, to: Date): Promise<Interval[]>;
  createEvent(input: CreateInput): Promise<CreateResult>;
  cancelEvent(eventId: string): Promise<CancelResult>;
  /** Delete a past meeting's event at the end of retention, telling nobody. */
  purgeEvent(eventId: string): Promise<CancelResult>;
  /** The event a create request made, if any (by its requestId). */
  lookupEvent(requestId: string): Promise<LookupResult>;
}

/** The bridge's own answer said no (nothing was done), as opposed to a lost answer. */
export class BridgeError extends Error {
  constructor(
    message: string,
    readonly definite: boolean,
  ) {
    super(message);
  }
}

/**
 * What may be logged or stored about a failure (security review L2): a
 * short code, never a message — a bridge, Prisma or Resend message can
 * carry the guest's email.
 */
export function errorCode(e: unknown): string {
  if (e instanceof BridgeError) return e.message;
  const code = (e as { code?: unknown })?.code;
  if (typeof code === 'string' && /^[A-Z0-9_-]{1,20}$/i.test(code)) return code;
  if (e instanceof Error && /^[A-Za-z]{1,40}$/.test(e.name)) return e.name;
  return 'error';
}

/** Create waits for the script's lock (≤ 8 s) plus the insert: give it 30 s before calling the answer lost. */
const CREATE_TIMEOUT_MS = 30_000;

// ─── bridge ────────────────────────────────────────────────────────────────

export function bridgeAdapter(url: string, secret: string, fetchImpl: typeof fetch = fetch): CalendarAdapter {
  async function call<T>(action: string, payload: Record<string, unknown>, timeoutMs = 20_000): Promise<T> {
    let res: Response;
    try {
      // Apps Script answers a POST with a 302 to googleusercontent.com; fetch follows it.
      res = await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ secret, action, ...payload }),
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
        cache: 'no-store',
      });
    } catch (e) {
      const name = e instanceof Error ? e.name : '';
      throw new BridgeError(name === 'TimeoutError' || name === 'AbortError' ? 'timeout' : 'network', false);
    }
    // 4xx: the request never ran. 5xx: it may have.
    if (!res.ok) throw new BridgeError(`http-${res.status}`, res.status < 500);
    let data: { ok?: boolean; error?: string } & T;
    try {
      data = (await res.json()) as { ok?: boolean; error?: string } & T;
    } catch {
      throw new BridgeError('bad-answer', false);
    }
    if (!data.ok) throw new BridgeError('refused', true);
    return data;
  }

  return {
    kind: 'bridge',
    async freeBusy(from, to) {
      const data = await call<{ busy: { start: string; end: string }[] }>('freebusy', { from: from.toISOString(), to: to.toISOString() }, 12_000);
      return (data.busy ?? [])
        .map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) }))
        .filter((b) => Number.isFinite(b.start) && Number.isFinite(b.end) && b.end > b.start);
    },
    async createEvent(input) {
      try {
        const data = await call<{ status: 'created' | 'exists' | 'taken'; eventId?: string; meetUrl?: string }>('create', {
          start: input.start.toISOString(),
          end: input.end.toISOString(),
          title: input.title,
          description: input.description,
          email: input.guestEmail,
          name: input.guestName,
          guests: input.extraGuests ?? [],
          requestId: input.requestId,
        }, CREATE_TIMEOUT_MS);
        if (data.status === 'taken') return { status: 'taken' };
        if ((data.status === 'created' || data.status === 'exists') && data.eventId) return { status: 'created', eventId: data.eventId, meetUrl: meetLink(data.meetUrl) };
        return { status: 'unknown', error: 'bad-answer' };
      } catch (e) {
        if (e instanceof BridgeError) return e.definite ? { status: 'failed', error: e.message } : { status: 'unknown', error: e.message };
        return { status: 'unknown', error: 'error' };
      }
    },
    async purgeEvent(eventId) {
      try {
        const data = await call<{ status: 'purged' | 'gone' }>('purge', { eventId });
        return data.status === 'gone' ? 'gone' : 'cancelled';
      } catch {
        return 'failed';
      }
    },
    async lookupEvent(requestId) {
      try {
        const data = await call<{ status: 'found' | 'none'; eventId?: string; meetUrl?: string }>('lookup', { requestId });
        if (data.status === 'found' && data.eventId) return { status: 'found', eventId: data.eventId, meetUrl: meetLink(data.meetUrl) };
        return data.status === 'none' ? { status: 'none' } : { status: 'failed' };
      } catch {
        return { status: 'failed' };
      }
    },
    async cancelEvent(eventId) {
      try {
        const data = await call<{ status: 'cancelled' | 'gone' }>('cancel', { eventId });
        return data.status === 'gone' ? 'gone' : 'cancelled';
      } catch {
        return 'failed';
      }
    },
  };
}

// ─── mock ──────────────────────────────────────────────────────────────────

/** A Meet-shaped link for the mock (no real meeting behind it). */
const mockMeet = (id: string) => `https://meet.google.com/mck-${id.slice(-8, -4)}-${id.slice(-4)}`.toLowerCase();

export type MockCalendar = CalendarAdapter & {
  readonly events: Map<string, CreateInput & { id: string; cancelled: boolean }>;
  /** Extra busy times (tests: "someone else booked this in Google meanwhile"). */
  busy: Interval[];
  /** Make the next call fail (tests: bridge down). */
  failNext: 'freebusy' | 'create' | 'cancel' | 'purge' | null;
  /** The next create makes the event but its answer is lost (tests: bridge timeout). */
  loseNextAnswer: boolean;
};

export function mockAdapter(seedBusy: Interval[] = []): MockCalendar {
  const events = new Map<string, CreateInput & { id: string; cancelled: boolean }>();
  const live = () => [...events.values()].filter((e) => !e.cancelled).map((e) => ({ start: e.start.getTime(), end: e.end.getTime() }));
  const self: MockCalendar = {
    kind: 'mock',
    events,
    busy: [...seedBusy],
    failNext: null,
    loseNextAnswer: false,
    async freeBusy(from, to) {
      if (self.failNext === 'freebusy') {
        self.failNext = null;
        throw new BridgeError('mock: free/busy down', true);
      }
      return [...self.busy, ...live()].filter((b) => b.end > from.getTime() && b.start < to.getTime());
    },
    async createEvent(input) {
      if (self.failNext === 'create') {
        self.failNext = null;
        return { status: 'failed', error: 'mock: create down' };
      }
      const existing = [...events.values()].find((e) => e.requestId === input.requestId && !e.cancelled);
      if (existing) return { status: 'created', eventId: existing.id, meetUrl: mockMeet(existing.id) };
      const span = { start: input.start.getTime(), end: input.end.getTime() };
      if ([...self.busy, ...live()].some((b) => b.start < span.end && span.start < b.end)) return { status: 'taken' };
      // Random, so ids never repeat across dev-server restarts (the dev database outlives the in-memory mock).
      const id = `mock${randomUUID().replace(/-/g, '')}`;
      events.set(id, { ...input, id, cancelled: false });
      if (self.loseNextAnswer) {
        self.loseNextAnswer = false;
        return { status: 'unknown', error: 'timeout' };
      }
      return { status: 'created', eventId: id, meetUrl: mockMeet(id) };
    },
    async purgeEvent(eventId) {
      if (self.failNext === 'purge') {
        self.failNext = null;
        return 'failed';
      }
      return events.delete(eventId) ? 'cancelled' : 'gone';
    },
    async lookupEvent(requestId) {
      const e = [...events.values()].find((x) => x.requestId === requestId && !x.cancelled);
      return e ? { status: 'found', eventId: e.id, meetUrl: mockMeet(e.id) } : { status: 'none' };
    },
    async cancelEvent(eventId) {
      if (self.failNext === 'cancel') {
        self.failNext = null;
        return 'failed';
      }
      const e = events.get(eventId);
      if (!e || e.cancelled) return 'gone';
      e.cancelled = true;
      return 'cancelled';
    },
  };
  return self;
}

/**
 * Dev mock: a little realistic busyness so the empty and partial states show
 * (every Wednesday afternoon busy in Toronto, one meeting most mornings).
 */
function devBusy(now: Date): Interval[] {
  const out: Interval[] = [];
  const day = 86_400_000;
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (let i = 0; i < 40; i++) {
    const d = new Date(base + i * day);
    // 15:00 UTC ≈ 10:00 Toronto: a standing morning meeting three days in four.
    if (i % 4 !== 3) out.push({ start: d.getTime() + 15 * 3_600_000, end: d.getTime() + 16 * 3_600_000 });
    if (d.getUTCDay() === 3) out.push({ start: d.getTime() + 17 * 3_600_000, end: d.getTime() + 23 * 3_600_000 });
  }
  return out;
}

declare global {
  var bookingMockCalendar: MockCalendar | undefined;
}

/** The adapter for a mode, or null when own booking is off. Dev keeps one mock across hot reloads. */
export function adapterFor(mode: BookingMode, env: Env = process.env): CalendarAdapter | null {
  if (mode === 'bridge') return bridgeAdapter(env.BOOKING_CALENDAR_URL as string, env.BOOKING_CALENDAR_SECRET as string);
  if (mode === 'mock') {
    if (!globalThis.bookingMockCalendar) globalThis.bookingMockCalendar = mockAdapter(devBusy(new Date()));
    return globalThis.bookingMockCalendar;
  }
  return null;
}
