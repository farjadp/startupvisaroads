// ============================================================================
// GET /api/cron/booking-purge
// Deletes own-booking rows whose purgeAfter has passed (spec 19-1 §11.4:
// kept BOOKING_RETENTION_MONTHS after the meeting, default 12; the consent
// text promises it). Also deletes PENDING/FAILED rows older than a day —
// they never became a meeting. Auth as the other cron routes: Bearer
// CRON_SECRET or an admin session. Schedule it daily (Cloud Scheduler).
// ============================================================================
import { NextRequest, NextResponse } from 'next/server';
import { authorisedCron } from '@/lib/cron-auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!(await authorisedCron(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const now = new Date();
  const dayAgo = new Date(now.getTime() - 86_400_000);
  try {
    const expired = await prisma.booking.deleteMany({ where: { purgeAfter: { lt: now } } });
    const abandoned = await prisma.booking.deleteMany({ where: { status: { in: ['PENDING', 'FAILED'] }, createdAt: { lt: dayAgo } } });
    return NextResponse.json({ ok: true, expired: expired.count, abandoned: abandoned.count });
  } catch (e) {
    console.error('[booking] purge failed:', e instanceof Error ? e.message : e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
