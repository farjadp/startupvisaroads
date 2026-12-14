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
// description with the reference and the manage link, and one guest — the
// visitor's email with a display name cut to the first and last word of a
// validated name (lib/booking/schema.ts isPersonName / calendarName). The
// intake answers, the note, phone, WhatsApp and Telegram never leave our
// database.
// ============================================================================
import type { Interval } from './slots';
import type { BookingMode, Env } from './config';

export type CreateInput = {
  start: Date;
  end: Date;
  title: string;
  description: string;
  guestEmail: string;
  guestName: string;
  /** Same value on a retry: the bridge returns the event it already made. */
  requestId: string;
};

export type CreateResult = { status: 'created'; eventId: string } | { status: 'taken' } | { status: 'failed'; error: string };
export type CancelResult = 'cancelled' | 'gone' | 'failed';

export interface CalendarAdapter {
  readonly kind: 'bridge' | 'mock';
  freeBusy(from: Date, to: Date): Promise<Interval[]>;
  createEvent(input: CreateInput): Promise<CreateResult>;
  cancelEvent(eventId: string): Promise<CancelResult>;
}

export class BridgeError extends Error {}

// ─── bridge ────────────────────────────────────────────────────────────────

export function bridgeAdapter(url: string, secret: string, fetchImpl: typeof fetch = fetch): CalendarAdapter {
  async function call<T>(action: string, payload: Record<string, unknown>, timeoutMs = 20_000): Promise<T> {
    // Apps Script answers a POST with a 302 to googleusercontent.com; fetch follows it.
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ secret, action, ...payload }),
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store',
    });
    if (!res.ok) throw new BridgeError(`HTTP ${res.status}`);
    const data = (await res.json()) as { ok?: boolean; error?: string } & T;
    if (!data.ok) throw new BridgeError(data.error ?? 'refused');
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
        const data = await call<{ status: 'created' | 'exists' | 'taken'; eventId?: string }>('create', {
          start: input.start.toISOString(),
          end: input.end.toISOString(),
          title: input.title,
          description: input.description,
          email: input.guestEmail,
          name: input.guestName,
          requestId: input.requestId,
        });
        if (data.status === 'taken') return { status: 'taken' };
        if ((data.status === 'created' || data.status === 'exists') && data.eventId) return { status: 'created', eventId: data.eventId };
        return { status: 'failed', error: 'unexpected answer' };
      } catch (e) {
        return { status: 'failed', error: e instanceof Error ? e.message : String(e) };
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

export type MockCalendar = CalendarAdapter & {
  readonly events: Map<string, CreateInput & { id: string; cancelled: boolean }>;
  /** Extra busy times (tests: "someone else booked this in Google meanwhile"). */
  busy: Interval[];
  /** Make the next call fail (tests: bridge down). */
  failNext: 'freebusy' | 'create' | 'cancel' | null;
};

export function mockAdapter(seedBusy: Interval[] = []): MockCalendar {
  const events = new Map<string, CreateInput & { id: string; cancelled: boolean }>();
  let n = 0;
  const live = () => [...events.values()].filter((e) => !e.cancelled).map((e) => ({ start: e.start.getTime(), end: e.end.getTime() }));
  const self: MockCalendar = {
    kind: 'mock',
    events,
    busy: [...seedBusy],
    failNext: null,
    async freeBusy(from, to) {
      if (self.failNext === 'freebusy') {
        self.failNext = null;
        throw new BridgeError('mock: free/busy down');
      }
      return [...self.busy, ...live()].filter((b) => b.end > from.getTime() && b.start < to.getTime());
    },
    async createEvent(input) {
      if (self.failNext === 'create') {
        self.failNext = null;
        return { status: 'failed', error: 'mock: create down' };
      }
      const existing = [...events.values()].find((e) => e.requestId === input.requestId && !e.cancelled);
      if (existing) return { status: 'created', eventId: existing.id };
      const span = { start: input.start.getTime(), end: input.end.getTime() };
      if ([...self.busy, ...live()].some((b) => b.start < span.end && span.start < b.end)) return { status: 'taken' };
      const id = `mock${++n}`;
      events.set(id, { ...input, id, cancelled: false });
      return { status: 'created', eventId: id };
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
