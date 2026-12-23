// ============================================================================
// GET /api/booking/slots
// The bookable slots for our own calendar (spec 19-1 §11.4.1), as UTC
// instants; the browser groups and labels them in the visitor's zone. One
// query parameter, ?kind=idea (the idea-assessment session): the window and hours are the server's rules, never the
// client's. 404 when own booking is off; 503 when the calendar cannot be
// read (the page then falls back to Google's frame and Telegram).
// ============================================================================
import { NextResponse, type NextRequest } from 'next/server';
import { rateLimit } from '@/lib/rateLimit';
import { availableSlots, isClosedToday } from '@/lib/booking/service';
import { clientIp, liveDeps } from '@/lib/booking/server';
import { errorCode } from '@/lib/booking/calendar';
import { bookingKind } from '@/lib/booking/schema';
import { workingWindows } from '@/lib/booking/slots';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const deps = liveDeps(bookingKind(req.nextUrl.searchParams.get('kind')));
  if (!deps) return NextResponse.json({ error: 'off' }, { status: 404 });
  if (!rateLimit(`booking-slots:${clientIp(req.headers)}`, 60, 10 * 60_000).ok) {
    return NextResponse.json({ error: 'rate' }, { status: 429 });
  }
  try {
    if (await isClosedToday(deps)) {
      return NextResponse.json({ slots: [], closed: true }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const slots = await availableSlots(deps);
    return NextResponse.json(
      { slots, open: workingWindows(deps.rules, (deps.now ?? (() => new Date()))()), durationMin: deps.rules.durationMin, zone: deps.rules.zone },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    console.error('[booking] slots failed:', errorCode(e));
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}
