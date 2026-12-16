// ============================================================================
// lib/booking/telegram-webhook.ts
// Server only. What POST /api/telegram/booking-webhook does with one update
// from our bot:
//  - «/start <token>» in a private chat, token signed for a live booking →
//    the chat is linked to the booking (first chat wins; another account
//    gets a polite refusal, never the booking) and the guest gets the
//    confirmation in the booking's language: time in their zone, Meet link, what to prepare,
//    manage link, how to reach us;
//  - anything else in a private chat → a short polite answer;
//  - groups, channels, edits, callbacks → nothing.
// Idempotent: an update_id already handled on this instance is skipped
// (Telegram re-sends after a non-2xx), and linking the same chat twice
// changes nothing. Rate-limited per chat and per instance.
// ============================================================================
import { z } from 'zod';
import { safeCompare } from '@/lib/auth';
import { rateLimit } from '@/lib/rateLimit';
import type { Env } from './config';
import { errorCode } from './calendar';
import type { BookingStore } from './store';
import { guestConfirmationText, guestForeignText, guestInactiveText, guestWelcomeText, type TelegramSend } from './telegram';
import { verifyTelegramStartToken } from './token';

export type TelegramDeps = {
  store: Pick<BookingStore, 'byId' | 'linkTelegram' | 'update'>;
  send: TelegramSend;
  env: Env;
  siteUrl: string;
  now?: () => Date;
};

export type UpdateOutcome = 'linked' | 'foreign' | 'inactive' | 'other' | 'ignored' | 'duplicate' | 'rate';

/** The X-Telegram-Bot-Api-Secret-Token header against TELEGRAM_WEBHOOK_SECRET (constant time). No secret set → nothing is accepted. */
export function webhookAuthorised(header: string | null, env: Env = process.env): boolean {
  const secret = env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  return safeCompare(header, secret);
}

const updateSchema = z.object({
  update_id: z.number().int(),
  message: z
    .object({
      chat: z.object({ id: z.number().int(), type: z.string() }),
      text: z.string().max(4096).optional(),
    })
    .optional(),
});

// update_ids handled on this instance, oldest first; bounded.
const seen = new Set<number>();
const SEEN_MAX = 2000;
function remember(id: number) {
  seen.add(id);
  if (seen.size > SEEN_MAX) seen.delete(seen.values().next().value as number);
}

const START_RE = /^\/start(?:@\w+)?(?:\s+(\S{1,100}))?\s*$/;

export async function handleTelegramUpdate(raw: unknown, deps: TelegramDeps): Promise<UpdateOutcome> {
  const parsed = updateSchema.safeParse(raw);
  if (!parsed.success) return 'ignored';
  const { update_id: updateId, message } = parsed.data;
  if (seen.has(updateId)) return 'duplicate';
  if (!message || message.chat.type !== 'private') {
    remember(updateId);
    return 'ignored';
  }

  const chatId = String(message.chat.id);
  // Per chat: a person tapping Start a few times is fine; a loop is not. Per instance: a flood stops here.
  if (!rateLimit(`tg-booking:${chatId}`, 6, 60_000).ok || !rateLimit('tg-booking:all', 300, 60_000).ok) {
    remember(updateId);
    return 'rate';
  }

  const outcome = await answer(chatId, message.text ?? '', deps);
  // Remembered only once handled: an update that threw (database down) is handled again when Telegram re-sends it.
  remember(updateId);
  return outcome;
}

async function answer(chatId: string, text: string, deps: TelegramDeps): Promise<UpdateOutcome> {
  const now = (deps.now ?? (() => new Date()))();
  const reply = async (body: string) => {
    const r = await deps.send(chatId, body);
    if (!r.ok) console.error('[booking] telegram reply failed:', r.code);
  };

  const id = verifyTelegramStartToken(START_RE.exec(text.trim())?.[1], deps.env);
  if (!id) {
    await reply(guestWelcomeText());
    return 'other';
  }

  const b = await deps.store.byId(id);
  if (!b || b.status !== 'CONFIRMED' || b.startsAt <= now) {
    await reply(guestInactiveText(deps.siteUrl, b ? (b.locale ?? null) : undefined));
    return 'inactive';
  }
  if (!(await deps.store.linkTelegram(b.id, chatId, now))) {
    await reply(guestForeignText(b.locale));
    return 'foreign';
  }

  // Linked inside a reminder's window: this confirmation already says it all.
  const until = b.startsAt.getTime() - now.getTime();
  const patch: { reminder24SentAt?: Date; reminder1SentAt?: Date } = {};
  if (until <= 86_400_000 && !b.reminder24SentAt) patch.reminder24SentAt = now;
  if (until <= 3_600_000 && !b.reminder1SentAt) patch.reminder1SentAt = now;
  const row = Object.keys(patch).length ? await deps.store.update(b.id, patch).catch((e) => (console.error('[booking] reminder mark failed:', errorCode(e)), b)) : b;

  await reply(guestConfirmationText(row, deps.siteUrl, deps.env));
  return 'linked';
}
