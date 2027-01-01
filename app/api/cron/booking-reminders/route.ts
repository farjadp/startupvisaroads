// ============================================================================
// GET /api/cron/booking-reminders
// Every 10 minutes (Cloud Scheduler): the 24-hour and 1-hour Telegram
// reminders for guests who linked their chat (lib/booking/reminders.ts).
// Each is sent once; cancelled bookings are skipped. Outside production the
// sender is a silent stand-in: nothing reaches Telegram.
// Auth as the other cron routes: Bearer CRON_SECRET or an admin session.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { withCronAlert } from '@/lib/cron-guard';
import { authorisedCron } from '@/lib/cron-auth';
import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { errorCode } from '@/lib/booking/calendar';
import { prismaStore } from '@/lib/booking/store';
import { guestSender } from '@/lib/booking/telegram';
import { sendDueReminders } from '@/lib/booking/reminders';

export const dynamic = 'force-dynamic';

export const GET = withCronAlert('booking-reminders', async (req: NextRequest) => {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const result = await sendDueReminders({ store: prismaStore(prisma), send: guestSender(), env: process.env, siteUrl: SITE_URL });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error('[booking] reminders failed:', errorCode(e));
    return NextResponse.json({ ok: false }, { status: 500 });
  }
});
