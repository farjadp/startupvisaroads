// ============================================================================
// GET /api/cron/booking-purge
// Daily (hourly is fine) maintenance of own booking:
//  1. reconcile: PENDING rows whose calendar answer was lost are looked up
//     in Google by requestId — found → CONFIRMED, none → FAILED (slot free);
//  2. delete rows whose purgeAfter has passed, with their Google event
//     (Code.gs purge, no emails; kept
//     BOOKING_RETENTION_MONTHS after the meeting, default 12; the consent
//     text promises it), and FAILED / PENDING rows older than a day that
//     never became a meeting (a row still awaiting a lost answer is kept).
// Auth as the other cron routes: Bearer CRON_SECRET or an admin session.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { withCronAlert } from '@/lib/cron-guard';
import { authorisedCron } from '@/lib/cron-auth';
import prisma from '@/lib/prisma';
import { maintenanceDeps } from '@/lib/booking/server';
import { errorCode } from '@/lib/booking/calendar';
import { purgeExpired, reconcilePending, TIMEOUT_MARK } from '@/lib/booking/service';
import { prismaStore } from '@/lib/booking/store';

export const dynamic = 'force-dynamic';

export const GET = withCronAlert('booking-purge', async (req: NextRequest) => {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 86_400_000);
  try {
    const deps = maintenanceDeps();
    const reconciled = deps ? await reconcilePending(deps) : null;
    // Each expired row's Google event goes first; a row whose event could not be deleted waits for the next run.
    const expired = await purgeExpired({ store: deps?.store ?? prismaStore(prisma), calendar: deps?.calendar ?? null });
    const abandoned = await prisma.booking.deleteMany({
      where: { createdAt: { lt: dayAgo }, OR: [{ status: 'FAILED' }, { status: 'PENDING', OR: [{ error: null }, { error: { not: TIMEOUT_MARK } }] }] },
    });
    return NextResponse.json({ ok: true, reconciled, expired, abandoned: abandoned.count });
  } catch (e) {
    console.error('[booking] maintenance failed:', errorCode(e));
    return NextResponse.json({ ok: false }, { status: 500 });
  }
});
