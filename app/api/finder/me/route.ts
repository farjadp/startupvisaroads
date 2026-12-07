// GET /api/finder/me — the signed-in visitor's profile, steps and quota.
// PATCH /api/finder/me {marketingOptIn} — updates the verified user's email preference.
// DELETE /api/finder/me — deletes the account, its steps and reveals.
import type { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { getMe } from '@/lib/rcip-finder/service';
import { sessionCookie, sessionUserId } from '@/lib/rcip-finder/session';
import { json, readJson } from '@/lib/rcip-finder/http';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const userId = await sessionUserId(req);
  if (!userId) return json({ me: null });
  const me = await getMe(userId).catch(() => null);
  if (me) await prisma.finderUser.update({ where: { id: userId }, data: { lastSeenAt: new Date() } }).catch(() => null);
  return json({ me });
}

export async function PATCH(req: NextRequest) {
  const userId = await sessionUserId(req);
  if (!userId) return json({ error: 'signed_out' }, 401);
  const body = await readJson(req, 500);
  const marketingOptIn = body?.marketingOptIn;
  if (typeof marketingOptIn !== 'boolean') return json({ error: 'marketing_opt_in' }, 400);

  try {
    const result = await prisma.finderUser.updateMany({
      where: { id: userId, verifiedAt: { not: null } },
      data: { marketingOptIn, marketingConsentAt: marketingOptIn ? new Date() : null },
    });
    if (!result.count) return json({ error: 'signed_out' }, 401);
    return json({ marketingOptIn });
  } catch (e) {
    console.error('[finder] update email preference', e);
    return json({ error: 'unavailable' }, 503);
  }
}

export async function DELETE(req: NextRequest) {
  const userId = await sessionUserId(req);
  if (!userId) return json({ error: 'signed_out' }, 401);
  try {
    await prisma.finderUser.deleteMany({ where: { id: userId } });
  } catch (e) {
    console.error('[finder] delete account', e);
    return json({ error: 'unavailable' }, 503);
  }
  const res = json({ ok: true });
  res.cookies.set(sessionCookie('', 0));
  return res;
}
