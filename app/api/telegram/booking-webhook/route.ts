// ============================================================================
// POST /api/telegram/booking-webhook
// Telegram's webhook for our bot (TELEGRAM_BOT_TOKEN): links a guest's chat
// to their booking on «/start <token>» and replies in Persian
// (lib/booking/telegram-webhook.ts). Set with setWebhook and a
// secret_token; every request must carry it in
// X-Telegram-Bot-Api-Secret-Token (= TELEGRAM_WEBHOOK_SECRET). Without the
// env var the route answers 404. Commands: docs/engineering/booking-calendar.md.
//
// Answers 200 once an update is handled (or deliberately ignored), so
// Telegram does not re-send it; 500 only when the database failed, so it
// does.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { errorCode } from '@/lib/booking/calendar';
import { prismaStore } from '@/lib/booking/store';
import { guestSender } from '@/lib/booking/telegram';
import { handleTelegramUpdate, webhookAuthorised } from '@/lib/booking/telegram-webhook';

export const dynamic = 'force-dynamic';

const MAX_BODY = 64 * 1024;

export async function POST(req: NextRequest) {
  if (!process.env.TELEGRAM_WEBHOOK_SECRET) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!webhookAuthorised(req.headers.get('x-telegram-bot-api-secret-token'))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let update: unknown;
  try {
    const text = await req.text();
    if (text.length > MAX_BODY) return NextResponse.json({ ok: true });
    update = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: true }); // not an update: nothing to re-send
  }

  try {
    const outcome = await handleTelegramUpdate(update, {
      store: prismaStore(prisma),
      send: guestSender(),
      env: process.env,
      siteUrl: SITE_URL,
    });
    return NextResponse.json({ ok: true, outcome });
  } catch (e) {
    console.error('[booking] telegram webhook failed:', errorCode(e));
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
