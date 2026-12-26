// ============================================================================
// lib/booking/service.ts
// Server only. The booking rules in one place (spec 19-1 §11.4):
//
//  slots   working hours − Google free/busy − our live bookings, cached ≤ 60s.
//  create  honeypot → rate limit → zod → the start must be one we offer *now*
//          (fresh free/busy, never the client's word) → idempotency → a
//          PENDING row holding the unique slot lock → the calendar creates
//          the event (its own lock re-checks free/busy) → CONFIRMED.
//          Only a CONFIRMED booking returns a confirmation; anything else is
//          'taken' or 'failed', never something that looks like success.
//  cancel  signed token → the booking → cancel the Google event → CANCELLED,
//          and the slot is free again.
//
// Dependencies are passed in (calendar, store, clock, notifier), so tests
// run the whole flow against the mock calendar and an in-memory store.
// ============================================================================
import { createHash } from 'crypto';
import type { Env, Rules } from './config';
import { CONSENT_VERSION, IDEA_CONSENT_VERSION, readLimits, retentionMonths, teamGuests } from './config';
import { domainReceivesMail } from './email-mx';
import { errorCode, type CalendarAdapter } from './calendar';
import { generateSlots, isOffered, offerableSlots, slotWindow, type Interval, type Slot } from './slots';
import { bookingLocale, guestLang, calendarName, fieldErrors, ideaRequestSchema, requestSchema, type BookingKind, type ErrorCode } from './schema';
import { dateKeyIn } from './time';
import { eventEn } from '@/content/en/booking-bot';
import { ideaBooking } from '@/content/fa/idea-booking';
import { DuplicateRefError, SlotTakenError, TIMEOUT_MARK, type BookingRow, type BookingStore } from './store';
export { TIMEOUT_MARK };
import { bookingPath, manageToken, manageUrl, newReference, telegramStartUrl, verifyManageToken } from './token';
import { checkCode, type CodeRow } from '@/lib/idea/codes';
import { rateLimit } from '@/lib/rateLimit';

/** A PENDING row older than this has lost its request; its lock no longer counts. */
export const PENDING_TTL_MS = 3 * 60_000;
const CACHE_MS = 60_000;

export type Notifier = {
  booked(b: BookingRow, link: string): Promise<void>;
  cancelled(b: BookingRow): Promise<void>;
};

export type Deps = {
  calendar: CalendarAdapter;
  store: BookingStore;
  rules: Rules;
  /** Discount codes of the idea session. Unset: every code is refused. */
  codes?: { find(code: string): Promise<CodeRow | null> };
  /** Which kind of meeting this page books; `rules` are that kind's. DEFAULT 'consult'. */
  kind?: BookingKind;
  siteUrl: string;
  now?: () => Date;
  notify?: Notifier;
  env?: Env;
  /** Does this email's domain take mail? Default: a DNS check in production, always yes elsewhere (no network in dev and tests). */
  mailCheck?: (email: string) => Promise<boolean>;
};

export type Confirmation = {
  ref: string;
  start: string;
  end: string;
  tz: string;
  durationMin: number;
  manageUrl: string;
  /** «یادآوری در تلگرام»: t.me/<bot>?start=<token>, or null when TELEGRAM_BOT_USERNAME is unset. */
  telegramUrl: string | null;
};

export type CreateResult =
  | { ok: true; booking: Confirmation }
  | { ok: false; code: 'invalid'; fields: Partial<Record<string, ErrorCode>> }
  | { ok: false; code: 'rate' | 'taken' | 'failed' | 'off' | 'exists' | 'closed' | 'pending' };

// ─── slots ─────────────────────────────────────────────────────────────────

type CacheEntry = { at: number; busy: Interval[] };
const busyCache = new Map<string, CacheEntry>();

/** Test hook. */
export function clearSlotCache(): void {
  busyCache.clear();
}

/** Busy spans, and the days (in the rules' zone) that already hold `perDay` meetings of this kind. */
async function busyTimes(deps: Deps, fresh: boolean): Promise<{ busy: Interval[]; full: Set<string> }> {
  const now = (deps.now ?? (() => new Date()))();
  const { from, to } = slotWindow(deps.rules, now);
  const cacheKey = deps.calendar.kind;
  const hit = busyCache.get(cacheKey);
  let google: Interval[];
  if (!fresh && hit && now.getTime() - hit.at < CACHE_MS) {
    google = hit.busy;
  } else {
    google = await deps.calendar.freeBusy(from, to);
    busyCache.set(cacheKey, { at: now.getTime(), busy: google });
  }
  const ours = await deps.store.liveBetween(from, to, new Date(now.getTime() - PENDING_TTL_MS));
  const perDay = new Map<string, number>();
  for (const b of ours) {
    if (b.meetingType !== (deps.kind ?? 'consult')) continue;
    const day = dateKeyIn(b.startsAt, deps.rules.zone);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  const max = deps.rules.perDay ?? Infinity;
  return {
    busy: [...google, ...ours.map((b) => ({ start: b.startsAt.getTime(), end: b.endsAt.getTime() }))],
    full: new Set([...perDay].filter(([, n]) => n >= max).map(([day]) => day)),
  };
}

/** True when the site has taken its daily cap of new bookings (rolling 24 hours). */
export async function isClosedToday(deps: Deps): Promise<boolean> {
  const now = (deps.now ?? (() => new Date()))();
  const cap = readLimits(deps.env ?? process.env).dailyCap;
  return (await deps.store.countSince(new Date(now.getTime() - 86_400_000))) >= cap;
}

/** Bookable slots now. Throws when the calendar cannot be read (the caller shows the fallback). */
export async function availableSlots(deps: Deps, opts: { fresh?: boolean } = {}): Promise<Slot[]> {
  const now = (deps.now ?? (() => new Date()))();
  const { busy, full } = await busyTimes(deps, Boolean(opts.fresh));
  return generateSlots(deps.rules, now, busy).filter((s) => !full.has(dateKeyIn(Date.parse(s.start), deps.rules.zone)));
}

// ─── create ────────────────────────────────────────────────────────────────

export function hashIp(ip: string, env: Env = process.env): string {
  const salt = env.BOOKING_TOKEN_SECRET || 'visaroads-booking';
  return createHash('sha256').update(`booking-ip:${salt}:${ip}`).digest('hex').slice(0, 32);
}

const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

function confirmation(b: BookingRow, deps: Deps): Confirmation {
  return {
    ref: b.ref,
    start: b.startsAt.toISOString(),
    end: b.endsAt.toISOString(),
    tz: b.inviteeTz,
    durationMin: Math.round((b.endsAt.getTime() - b.startsAt.getTime()) / 60_000),
    manageUrl: manageUrl(deps.siteUrl, manageToken(b.id, deps.env), bookingLocale(b.locale), bookingPath(b.meetingType)),
    telegramUrl: telegramStartUrl(b.id, deps.env ?? process.env),
  };
}

export async function createBooking(raw: unknown, ctx: { ip: string }, deps: Deps): Promise<CreateResult> {
  const env = deps.env ?? process.env;
  const now = (deps.now ?? (() => new Date()))();

  // Honeypot: bots fill the hidden field. Do nothing, show nothing that looks booked.
  if (raw && typeof raw === 'object' && typeof (raw as { website?: unknown }).website === 'string' && (raw as { website: string }).website.trim()) {
    return { ok: false, code: 'failed' };
  }

  const ipHash = hashIp(ctx.ip, env);
  if (!rateLimit(`booking:${ipHash}`, 5, 10 * 60_000).ok) return { ok: false, code: 'rate' };

  const kind = deps.kind ?? 'consult';
  const parsed = (kind === 'idea' ? ideaRequestSchema : requestSchema).safeParse(raw);
  if (!parsed.success) return { ok: false, code: 'invalid', fields: fieldErrors(parsed.error) };
  const req = parsed.data;

  // A retried click: hand back what the first one made.
  const prior = await deps.store.byIdempotencyKey(req.idempotencyKey);
  if (prior) {
    if (prior.status === 'CONFIRMED') return { ok: true, booking: confirmation(prior, deps) };
    // A lost calendar answer: ask again with the same requestId (never a second event).
    if (prior.status === 'PENDING' && prior.error === TIMEOUT_MARK) return finishCreate(prior, deps);
    if (prior.status === 'PENDING') return { ok: false, code: 'failed' };
    // FAILED / CANCELLED: the browser makes a new key for a new attempt.
    return { ok: false, code: 'failed' };
  }

  // A domain that receives no mail cannot get Google's invitation: refuse it before anything is stored.
  const mailCheck = deps.mailCheck ?? ((env.NODE_ENV ?? process.env.NODE_ENV) === 'production' ? domainReceivesMail : async () => true);
  const [mainOk, ...guestsOk] = await Promise.all([req.details.email, ...req.details.guests].map((e) => mailCheck(e)));
  if (!mainOk || guestsOk.some((ok) => !ok)) {
    const fields: Partial<Record<string, ErrorCode>> = {};
    if (!mainOk) fields.email = 'emailFake';
    if (guestsOk.some((ok) => !ok)) fields.guests = 'guests';
    return { ok: false, code: 'invalid', fields };
  }

  // Per-IP daily limit in the database: holds across Cloud Run instances (the in-memory limit above does not).
  const dayAgo = new Date(now.getTime() - 86_400_000);
  const limits = readLimits(env);
  if ((await deps.store.countSince(dayAgo, ipHash)) >= limits.perIpDay) return { ok: false, code: 'rate' };
  // Site-wide daily cap: a flood of invitations stops here, and the visitor is sent to Telegram.
  if ((await deps.store.countSince(dayAgo)) >= limits.dailyCap) return { ok: false, code: 'closed' };

  // The slot must be one we offer at this moment, against fresh free/busy.
  let slot: Slot | null;
  try {
    slot = isOffered(await availableSlots(deps, { fresh: true }), req.start);
  } catch (e) {
    console.error('[booking] free/busy failed at confirm:', errorCode(e));
    return { ok: false, code: 'failed' };
  }
  if (!slot) {
    // A real slot that is busy now → taken; a past, off-hours or out-of-window time was never ours to offer.
    const inHours = isOffered(offerableSlots(deps.rules, now), req.start);
    return inHours ? { ok: false, code: 'taken' } : { ok: false, code: 'invalid', fields: { start: 'start' } };
  }
  const start = new Date(slot.start);
  const end = new Date(slot.end);

  const pendingSince = new Date(now.getTime() - PENDING_TTL_MS);
  if ((await deps.store.liveOverlapping(start, end, pendingSince)).length) return { ok: false, code: 'taken' };
  // At most limits.perEmail upcoming meetings per email (normalised to lower case by the schema).
  // The idea session is one per email: a second one would take another team's place.
  const perEmail = kind === 'idea' ? 1 : limits.perEmail;
  const upcoming = async (email: string) => (await deps.store.liveForEmail(email, now, pendingSince)).filter((r) => kind !== 'idea' || r.meetingType === 'idea');
  if ((await upcoming(req.details.email)).length >= perEmail) return { ok: false, code: 'exists' };
  await deps.store.releaseStale(new Date(now.getTime() - PENDING_TTL_MS));

  // The discount code is judged on the server, whatever the browser showed.
  const used = 'code' in req && req.code ? { code: req.code, row: (await deps.codes?.find(req.code)) ?? null, plan: req.plan } : null;
  let priceAfter: number | null = null;
  if (used) {
    const verdict = checkCode(used.row, { plan: used.plan, email: req.details.email, now, uses: (await deps.store.usesOf(used.code, pendingSince)).length });
    if (!verdict.ok) return { ok: false, code: 'invalid', fields: verdict.error === 'codeEmail' ? { email: 'codeEmail' } : { code: verdict.error } };
    priceAfter = verdict.priceAfter;
  }

  const purgeAfter = new Date(end);
  purgeAfter.setUTCMonth(purgeAfter.getUTCMonth() + retentionMonths(env));

  let row: BookingRow | null = null;
  for (let attempt = 0; attempt < 4 && !row; attempt++) {
    try {
      row = await deps.store.createPending({
        ref: newReference(),
        meetingType: kind,
        startsAt: start,
        endsAt: end,
        inviteeTz: req.tz,
        slotLock: start.toISOString(),
        idempotencyKey: req.idempotencyKey,
        name: req.details.name,
        email: req.details.email,
        phone: req.details.phone,
        whatsapp: req.details.whatsapp,
        telegram: req.details.telegram || null,
        guests: req.details.guests.length ? req.details.guests.join(',') : null,
        route: req.intake.route,
        stage: req.intake.stage,
        horizon: req.intake.horizon,
        note: req.intake.note || null,
        locale: req.locale,
        consentVersion: kind === 'idea' ? IDEA_CONSENT_VERSION : CONSENT_VERSION,
        consentAt: now,
        ipHash,
        purgeAfter,
        discountCode: used?.code ?? null,
        priceAfter,
      });
    } catch (e) {
      if (e instanceof SlotTakenError) return { ok: false, code: 'taken' };
      if (e instanceof DuplicateRefError) continue;
      // Two clicks racing with one key: the other one owns it.
      const other = await deps.store.byIdempotencyKey(req.idempotencyKey);
      if (other?.status === 'CONFIRMED') return { ok: true, booking: confirmation(other, deps) };
      console.error('[booking] could not store:', errorCode(e));
      return { ok: false, code: 'failed' };
    }
  }
  if (!row) return { ok: false, code: 'failed' };

  // Requests for one email racing past the check above: the oldest perEmail rows keep their bookings.
  const sameEmail = await upcoming(row.email);
  if (!sameEmail.slice(0, perEmail).some((r) => r.id === row.id)) {
    await deps.store.update(row.id, { status: 'FAILED', slotLock: null, error: 'email-exists' });
    return { ok: false, code: 'exists' };
  }

  // The same race for the code's own limit: only its oldest `maxUses` bookings stay.
  if (used?.row?.maxUses) {
    const { id } = row;
    if (!(await deps.store.usesOf(used.code, pendingSince)).slice(0, used.row.maxUses - used.row.usedBefore).some((r) => r.id === id)) {
      await deps.store.update(id, { status: 'FAILED', slotLock: null, error: 'code-used' });
      return { ok: false, code: 'invalid', fields: { code: 'codeUsed' } };
    }
  }

  // The same race for the day's limit: only the oldest `perDay` rows of that day stay.
  if (deps.rules.perDay) {
    const { id } = row;
    const day = dateKeyIn(start, deps.rules.zone);
    const sameDay = (await deps.store.liveBetween(new Date(start.getTime() - 86_400_000), new Date(end.getTime() + 86_400_000), pendingSince))
      .filter((r) => r.meetingType === kind && dateKeyIn(r.startsAt, deps.rules.zone) === day)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id));
    if (!sameDay.slice(0, deps.rules.perDay).some((r) => r.id === id)) {
      await deps.store.update(id, { status: 'FAILED', slotLock: null, error: 'day-full' });
      return { ok: false, code: 'taken' };
    }
  }

  return finishCreate(row, deps);
}


/** Adapter error codes are short ascii; anything else is replaced, so no message text reaches a log or the row. */
const safeCode = (s: string) => (/^[a-z0-9-]{1,20}$/.test(s) ? s : 'calendar-failed');

/**
 * Ask the calendar to make the event for a stored PENDING row, and settle
 * the row. A lost answer is asked once more with the same requestId (the
 * script returns the event it already made); still unknown → the row stays
 * PENDING with TIMEOUT_MARK and the visitor is told to watch for the
 * invitation ('pending').
 */
async function finishCreate(row: BookingRow, deps: Deps): Promise<CreateResult> {
  const env = deps.env ?? process.env;
  // The manage link opens the page the guest booked on; the invitation's words follow guestLang.
  const link = manageUrl(deps.siteUrl, manageToken(row.id, env), bookingLocale(row.locale), bookingPath(row.meetingType));
  const en = guestLang(row.inviteeTz) === 'en';
  const idea = row.meetingType === 'idea';
  const input = {
    start: row.startsAt,
    end: row.endsAt,
    title: en ? (idea ? eventEn.ideaTitle(row.ref) : eventEn.title(row.ref)) : idea ? ideaBooking.flow.eventTitle(row.ref) : `جلسه‌ی مشاوره‌ی VisaRoads · ${row.ref}`,
    description: en
      ? eventEn.description(row.ref, link)
      : [`شماره‌ی رزرو: ${row.ref}`, 'لینک Google Meet همین دعوت‌نامه است.', `لغو یا رزرو دوباره: ${link}`].join('\n'),
    guestEmail: row.email,
    // The visitor's own invitees, then the team (BOOKING_TEAM_GUESTS): Google invites them all to the same Meet.
    extraGuests: [...(row.guests ? row.guests.split(',').filter(Boolean) : []), ...teamGuests(env)],
    // Google sees the reference, the manage link, the email and a first + last name: no other visitor text.
    guestName: calendarName(row.name),
    requestId: row.idempotencyKey,
  };
  let made = await deps.calendar.createEvent(input);
  if (made.status === 'unknown') made = await deps.calendar.createEvent(input);

  if (made.status === 'taken') {
    await deps.store.update(row.id, { status: 'FAILED', slotLock: null, error: 'taken' });
    busyCache.clear();
    return { ok: false, code: 'taken' };
  }
  if (made.status === 'failed' && row.error !== TIMEOUT_MARK) {
    const code = safeCode(made.error);
    console.error('[booking] calendar create failed:', code);
    await deps.store.update(row.id, { status: 'FAILED', slotLock: null, error: code });
    return { ok: false, code: 'failed' };
  }
  if (made.status !== 'created') {
    // The event may exist: keep the row and its slot; the reconciler or a retry settles it.
    console.error('[booking] calendar answer lost:', safeCode(made.error));
    await deps.store.update(row.id, { error: TIMEOUT_MARK });
    return { ok: false, code: 'pending' };
  }

  let confirmed: BookingRow;
  try {
    confirmed = await deps.store.update(row.id, { status: 'CONFIRMED', googleEventId: made.eventId, meetUrl: made.meetUrl ?? null, error: null });
  } catch (e) {
    // Google already sent the invitation but we could not record it: cancel the event (Google tells the guest)
    // so the visitor's «not booked» is true, and free the slot if the database answers.
    console.error('[booking] could not confirm row, cancelling the event:', errorCode(e));
    const undone = await deps.calendar.cancelEvent(made.eventId);
    if (undone === 'failed') console.error('[booking] event cancel after store failure failed');
    await deps.store.update(row.id, { status: 'FAILED', slotLock: null, error: 'store-failed' }).catch(() => {});
    busyCache.clear();
    return { ok: false, code: 'failed' };
  }
  busyCache.clear();
  // The booking exists; a notice that fails must not undo it.
  await deps.notify?.booked(confirmed, link).catch((e) => console.error('[booking] notify failed:', errorCode(e)));
  return { ok: true, booking: confirmation(confirmed, deps) };
}

/**
 * End of retention: delete the row AND its Google event (Code.gs purge,
 * no emails). A cancelled booking's event is already gone. When the
 * calendar cannot be reached (or there is none), rows that still have an
 * event are kept for the next run; the others are deleted.
 */
export async function purgeExpired(deps: Pick<Deps, 'store' | 'now'> & { calendar: CalendarAdapter | null }): Promise<{ deleted: number; kept: number }> {
  const now = (deps.now ?? (() => new Date()))();
  const rows = await deps.store.expired(now);
  const ids: string[] = [];
  let kept = 0;
  for (const r of rows) {
    if (!r.googleEventId || r.status === 'CANCELLED' || r.status === 'FAILED') {
      ids.push(r.id);
      continue;
    }
    const res = deps.calendar ? await deps.calendar.purgeEvent(r.googleEventId) : 'failed';
    if (res === 'failed') kept++;
    else ids.push(r.id);
  }
  return { deleted: await deps.store.deleteIds(ids), kept };
}

/**
 * Settle rows whose calendar answer was lost (TIMEOUT_MARK) or whose request
 * died mid-way (PENDING past the TTL): look the event up by requestId —
 * found → CONFIRMED, none → FAILED and the slot is free. A failed lookup
 * leaves the row for the next run. Called by the purge cron.
 */
export async function reconcilePending(deps: Deps): Promise<{ confirmed: number; failed: number; left: number }> {
  const now = (deps.now ?? (() => new Date()))();
  const out = { confirmed: 0, failed: 0, left: 0 };
  for (const row of await deps.store.pendingBefore(new Date(now.getTime() - PENDING_TTL_MS))) {
    const found = await deps.calendar.lookupEvent(row.idempotencyKey);
    if (found.status === 'found') {
      const done = await deps.store.update(row.id, { status: 'CONFIRMED', googleEventId: found.eventId, meetUrl: found.meetUrl ?? null, error: null });
      await deps.notify?.booked(done, manageUrl(deps.siteUrl, manageToken(done.id, deps.env), bookingLocale(done.locale), bookingPath(done.meetingType))).catch((e) => console.error('[booking] notify failed:', errorCode(e)));
      out.confirmed++;
    } else if (found.status === 'none') {
      await deps.store.update(row.id, { status: 'FAILED', slotLock: null, error: 'no-event' });
      out.failed++;
    } else {
      out.left++;
    }
  }
  busyCache.clear();
  return out;
}

// ─── manage ────────────────────────────────────────────────────────────────

export type ManageView =
  | { ok: true; status: 'CONFIRMED' | 'CANCELLED' | 'PAST'; ref: string; start: string; end: string; tz: string; firstName: string }
  | { ok: false; code: 'invalid' };

export async function viewBooking(token: unknown, deps: Deps): Promise<ManageView> {
  const id = verifyManageToken(token, deps.env);
  if (!id) return { ok: false, code: 'invalid' };
  const b = await deps.store.byId(id);
  if (!b || (b.status !== 'CONFIRMED' && b.status !== 'CANCELLED')) return { ok: false, code: 'invalid' };
  const now = (deps.now ?? (() => new Date()))();
  const status = b.status === 'CANCELLED' ? 'CANCELLED' : b.startsAt <= now ? 'PAST' : 'CONFIRMED';
  return { ok: true, status, ref: b.ref, start: b.startsAt.toISOString(), end: b.endsAt.toISOString(), tz: b.inviteeTz, firstName: firstName(b.name) };
}

export type CancelOutcome = 'cancelled' | 'already' | 'past' | 'invalid' | 'failed' | 'rate';

export async function cancelBooking(token: unknown, ctx: { ip: string }, deps: Deps): Promise<CancelOutcome> {
  const env = deps.env ?? process.env;
  if (!rateLimit(`booking-cancel:${hashIp(ctx.ip, env)}`, 10, 10 * 60_000).ok) return 'rate';
  const id = verifyManageToken(token, env);
  if (!id) return 'invalid';
  const b = await deps.store.byId(id);
  if (!b || (b.status !== 'CONFIRMED' && b.status !== 'CANCELLED')) return 'invalid';
  if (b.status === 'CANCELLED') return 'already';
  const now = (deps.now ?? (() => new Date()))();
  if (b.startsAt <= now) return 'past';
  if (b.googleEventId) {
    const r = await deps.calendar.cancelEvent(b.googleEventId);
    if (r === 'failed') return 'failed';
  }
  const done = await deps.store.update(b.id, { status: 'CANCELLED', slotLock: null, cancelledAt: now });
  busyCache.clear();
  await deps.notify?.cancelled(done).catch((e) => console.error('[booking] notify failed:', errorCode(e)));
  return 'cancelled';
}
