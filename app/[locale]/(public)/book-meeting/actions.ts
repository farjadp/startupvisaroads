'use server';
// ============================================================================
// Own booking server actions (spec 19-1 §11.4). Thin: every rule lives in
// lib/booking/service.ts. Each returns plain data the client renders; none
// throws to the browser.
// ============================================================================
import { headers } from 'next/headers';
import { cancelBooking, createBooking, viewBooking, type CancelOutcome, type CreateResult, type ManageView } from '@/lib/booking/service';
import { clientIp, liveDeps } from '@/lib/booking/server';
import { errorCode } from '@/lib/booking/calendar';

export async function createBookingAction(payload: unknown): Promise<CreateResult> {
  const deps = liveDeps();
  if (!deps) return { ok: false, code: 'off' };
  try {
    return await createBooking(payload, { ip: clientIp(await headers()) }, deps);
  } catch (e) {
    console.error('[booking] create crashed:', errorCode(e));
    return { ok: false, code: 'failed' };
  }
}

/** The idea-assessment session (/fa/idea-assessment/book): its own questions, hours and daily limit. */
export async function createIdeaBookingAction(payload: unknown): Promise<CreateResult> {
  const deps = liveDeps('idea');
  if (!deps) return { ok: false, code: 'off' };
  try {
    return await createBooking(payload, { ip: clientIp(await headers()) }, deps);
  } catch (e) {
    console.error('[booking] idea create crashed:', errorCode(e));
    return { ok: false, code: 'failed' };
  }
}

export async function viewBookingAction(token: string): Promise<ManageView> {
  const deps = liveDeps();
  if (!deps) return { ok: false, code: 'invalid' };
  try {
    return await viewBooking(token, deps);
  } catch (e) {
    console.error('[booking] view crashed:', errorCode(e));
    return { ok: false, code: 'invalid' };
  }
}

export async function cancelBookingAction(token: string): Promise<CancelOutcome> {
  const deps = liveDeps();
  if (!deps) return 'failed';
  try {
    return await cancelBooking(token, { ip: clientIp(await headers()) }, deps);
  } catch (e) {
    console.error('[booking] cancel crashed:', errorCode(e));
    return 'failed';
  }
}
