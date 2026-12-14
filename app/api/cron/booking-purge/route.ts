// ============================================================================
// GET /api/cron/booking-purge
// Daily (hourly is fine) maintenance of own booking:
//  1. reconcile: PENDING rows whose calendar answer was lost are looked up
//     in Google by requestId — found → CONFIRMED, none → FAILED (slot free);
//  2. delete rows whose purgeAfter has passed (spec 19-1 §11.4: kept
//     BOOKING_RETENTION_MONTHS after the meeting, default 12; the consent
//     text promises it), and FAILED / PENDING rows older than a day that
//     never became a meeting (a row still awaiting a lost answer is kept).
// Auth as the other cron routes: Bearer CRON_SECRET or an admin session.
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { authorisedCron } from '@/lib/cron-auth';
import prisma from '@/lib/prisma';
import { maintenanceDeps } from '@/lib/booking/server';
import { reconcilePending, TIMEOUT_MARK } from '@/lib/booking/service';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 86_400_000);
  try {
    const deps = maintenanceDeps();
    const reconciled = deps ? await reconcilePending(deps) : null;
    const expired = await prisma.booking.deleteMany({ where: { purgeAfter: { lt: now } } });
    const abandoned = await prisma.booking.deleteMany({
      where: { createdAt: { lt: dayAgo }, OR: [{ status: 'FAILED' }, { status: 'PENDING', OR: [{ error: null }, { error: { not: TIMEOUT_MARK } }] }] },
    });
    return NextResponse.json({ ok: true, reconciled, expired: expired.count, abandoned: abandoned.count });
  } catch (e) {
    console.error('[booking] maintenance failed:', e instanceof Error ? e.name : 'error');
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
