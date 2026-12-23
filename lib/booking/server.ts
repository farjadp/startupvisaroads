// ============================================================================
// lib/booking/server.ts
// Server only. Wires the booking service to the real things: the mode from
// env (bridge / mock / off), Prisma, the live notifier and SITE_URL. Route
// handlers and server actions call this; tests build their own Deps.
// ============================================================================
import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { clientIpBucket } from '@/lib/client-ip';
import { adapterFor } from './calendar';
import { bookingMode, ideaRules, readRules, type Env } from './config';
import type { BookingKind } from './schema';
import { liveNotifier } from './notify';
import type { Deps } from './service';
import { findCode } from '@/lib/idea/codes-store';
import { prismaStore } from './store';

/** The live dependencies, or null when own booking is off (the page shows Google's frame). */
export function liveDeps(kind: BookingKind = 'consult', env: Env = process.env): Deps | null {
  const mode = bookingMode(env);
  const calendar = adapterFor(mode, env);
  if (!calendar) return null;
  return {
    calendar,
    store: prismaStore(prisma),
    kind,
    codes: kind === 'idea' ? { find: findCode } : undefined,
    rules: kind === 'idea' ? ideaRules(env) : readRules(env),
    siteUrl: SITE_URL,
    // The mock never tells Telegram or sends email: dev and tests stay silent.
    notify: mode === 'bridge' ? liveNotifier : undefined,
    env,
  };
}

/**
 * Dependencies for the daily maintenance (reconcile lost answers, purge):
 * the real bridge whenever it is configured — even with own booking or v2
 * switched off, rows already made still need settling — the mock outside
 * production, else no calendar (rows that need Google wait).
 */
export function maintenanceDeps(env: Env = process.env): Deps | null {
  const bridge = Boolean(env.BOOKING_CALENDAR_URL && env.BOOKING_CALENDAR_SECRET);
  const prod = env.NODE_ENV === 'production';
  const mode = bridge && (prod || env.BOOKING_ALLOW_BRIDGE_IN_DEV === '1') ? 'bridge' : prod ? 'off' : 'mock';
  const calendar = adapterFor(mode, env);
  if (!calendar) return null;
  return { calendar, store: prismaStore(prisma), rules: readRules(env), siteUrl: SITE_URL, notify: mode === 'bridge' ? liveNotifier : undefined, env };
}

/** The visitor's rate-limit key: the rightmost untrusted X-Forwarded-For hop (lib/client-ip.ts), never the client's own first value. */
export function clientIp(h: Headers): string {
  return clientIpBucket(h);
}
