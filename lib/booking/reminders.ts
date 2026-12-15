// ============================================================================
// lib/booking/reminders.ts
// Server only. The two Telegram reminders for a guest who linked their chat:
// 24 hours and 1 hour before the start, each sent once. Run every 10 minutes
// by GET /api/cron/booking-reminders.
//
//  - Due: CONFIRMED, chat linked, starting within 24 h, reminder unsent.
//    Within the last hour only the 1-hour reminder goes; the 24-hour one is
//    marked done with it, so it never arrives after.
//  - Once: each reminder is claimed in the database before it is sent (a
//    conditional update, so two overlapping runs cannot both send). A send
//    that fails for a passing reason (network, 429, 5xx) gives the claim
//    back for the next run; a final one (bot blocked, chat gone) keeps it.
//  - Cancelled bookings are never due (status is checked in the query).
// ============================================================================
import type { Env } from './config';
import { errorCode } from './calendar';
import type { BookingStore, ReminderKind } from './store';
import { guestReminderText, type TelegramSend } from './telegram';

export type ReminderDeps = {
  store: Pick<BookingStore, 'dueReminders' | 'claimReminder' | 'releaseReminder'>;
  send: TelegramSend;
  env: Env;
  siteUrl: string;
  now?: () => Date;
};

const HOUR = 3_600_000;

export async function sendDueReminders(deps: ReminderDeps): Promise<{ sent24: number; sent1: number; failed: number }> {
  const now = (deps.now ?? (() => new Date()))();
  const out = { sent24: 0, sent1: 0, failed: 0 };
  for (const b of await deps.store.dueReminders(now)) {
    if (!b.telegramChatId) continue;
    const until = b.startsAt.getTime() - now.getTime();
    let kind: ReminderKind;
    if (until <= HOUR) {
      if (b.reminder1SentAt) continue;
      kind = '1h';
    } else {
      if (b.reminder24SentAt) continue;
      kind = '24h';
    }
    if (!(await deps.store.claimReminder(b.id, kind, now))) continue;
    if (kind === '1h') await deps.store.claimReminder(b.id, '24h', now);

    let r: Awaited<ReturnType<TelegramSend>>;
    try {
      r = await deps.send(b.telegramChatId, guestReminderText(b, kind, deps.siteUrl, deps.env));
    } catch (e) {
      r = { ok: false, retry: true, code: errorCode(e) };
    }
    if (r.ok) {
      if (kind === '24h') out.sent24++;
      else out.sent1++;
      continue;
    }
    out.failed++;
    console.error(`[booking] ${kind} reminder failed:`, r.code);
    if (r.retry) await deps.store.releaseReminder(b.id, kind);
  }
  return out;
}
