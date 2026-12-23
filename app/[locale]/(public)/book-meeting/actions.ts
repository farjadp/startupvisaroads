'use server';
// ============================================================================
// Own booking server actions (spec 19-1 §11.4). Thin: every rule lives in
// lib/booking/service.ts. Each returns plain data the client renders; none
// throws to the browser.
// ============================================================================
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { cancelBooking, createBooking, PENDING_TTL_MS, viewBooking, type CancelOutcome, type CreateResult, type ManageView } from '@/lib/booking/service';
import { clientIp, liveDeps } from '@/lib/booking/server';
import { errorCode } from '@/lib/booking/calendar';
import { checkCode, CODE_RE, normaliseCode, type CodeError, type CodeTerms } from '@/lib/idea/codes';
import { rateLimit } from '@/lib/rateLimit';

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
    const r = await createBooking(payload, { ip: clientIp(await headers()) }, deps);
    // The page shows how many free places are left.
    if (r.ok) revalidatePath('/fa/idea-assessment');
    return r;
  } catch (e) {
    console.error('[booking] idea create crashed:', errorCode(e));
    return { ok: false, code: 'failed' };
  }
}

export type CodeAnswer = { ok: true; terms: CodeTerms; personal: boolean } | { ok: false; error: CodeError | 'codeFailed' };

/** The booking form asks before the last step; createBooking judges the code again. Limited per visitor, so codes cannot be guessed. */
export async function checkIdeaCodeAction(raw: unknown, email?: unknown): Promise<CodeAnswer> {
  const deps = liveDeps('idea');
  const code = typeof raw === 'string' ? normaliseCode(raw.slice(0, 60)) : '';
  if (!deps?.codes) return { ok: false, error: 'codeFailed' };
  if (!CODE_RE.test(code)) return { ok: false, error: 'codeUnknown' };
  try {
    if (!rateLimit(`idea-code:${clientIp(await headers())}`, 15, 10 * 60_000).ok) return { ok: false, error: 'codeRate' };
    const row = await deps.codes.find(code);
    const uses = row ? (await deps.store.usesOf(code, new Date(Date.now() - PENDING_TTL_MS))).length : 0;
    const verdict = checkCode(row, { email: typeof email === 'string' ? email : undefined, now: new Date(), uses });
    if (!verdict.ok || !row) return { ok: false, error: verdict.ok ? 'codeUnknown' : verdict.error };
    return { ok: true, terms: { plan: row.plan, kind: row.kind, value: row.value }, personal: Boolean(row.email) };
  } catch (e) {
    console.error('[booking] code check crashed:', errorCode(e));
    return { ok: false, error: 'codeFailed' };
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
    const r = await cancelBooking(token, { ip: clientIp(await headers()) }, deps);
    // A cancelled idea session frees its place in the offer.
    revalidatePath('/fa/idea-assessment');
    return r;
  } catch (e) {
    console.error('[booking] cancel crashed:', errorCode(e));
    return 'failed';
  }
}
