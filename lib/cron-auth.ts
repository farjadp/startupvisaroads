// ============================================================================
// lib/cron-auth.ts
// One authorisation rule for every cron endpoint: a Cloud Scheduler bearer
// token, or a signed-in admin calling it by hand.
//
// It was copied verbatim into each cron route. Three identical copies of an
// auth check is three places to fix when the rule changes and two places to
// forget, so it lives here now and the routes import it.
// ============================================================================
import type { NextRequest } from 'next/server';
import { getSessionFromRequest, safeCompare } from '@/lib/auth';

/**
 * The header the admin panel adds when it runs a cron by hand. The admin
 * cookie alone is not enough: it is SameSite=Lax, so a plain link from another
 * site, clicked by a signed-in admin, would carry it and start a job
 * (publishing, OpenAI spend, a Telegram post). A link or form cannot add a
 * custom header, and a cross-site fetch that adds one is stopped by CORS.
 */
export const ADMIN_RUN_HEADER = 'x-vr-admin-run';

export async function authorisedCron(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get('authorization') ?? '';
  // safeCompare, not ===, so the comparison does not leak the secret by timing.
  if (secret && header.startsWith('Bearer ') && safeCompare(header.slice(7), secret)) return true;
  if (req.headers.get(ADMIN_RUN_HEADER) !== '1') return false;
  const session = await getSessionFromRequest(req).catch(() => null);
  return !!session?.username;
}
