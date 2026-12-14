// ============================================================================
// lib/booking/server.ts
// Server only. Wires the booking service to the real things: the mode from
// env (bridge / mock / off), Prisma, the live notifier and SITE_URL. Route
// handlers and server actions call this; tests build their own Deps.
// ============================================================================
import prisma from '@/lib/prisma';
import { SITE_URL } from '@/lib/seo';
import { adapterFor } from './calendar';
import { bookingMode, readRules, type Env } from './config';
import { liveNotifier } from './notify';
import type { Deps } from './service';
import { prismaStore } from './store';

/** The live dependencies, or null when own booking is off (the page shows Google's frame). */
export function liveDeps(env: Env = process.env): Deps | null {
  const mode = bookingMode(env);
  const calendar = adapterFor(mode, env);
  if (!calendar) return null;
  return {
    calendar,
    store: prismaStore(prisma),
    rules: readRules(env),
    siteUrl: SITE_URL,
    // The mock never tells Telegram or sends email: dev and tests stay silent.
    notify: mode === 'bridge' ? liveNotifier : undefined,
    env,
  };
}

/** The client IP from the proxy header (Cloud Run puts the client first). */
export function clientIp(h: Headers): string {
  return (h.get('x-forwarded-for') ?? h.get('x-real-ip') ?? 'unknown').split(',')[0].trim() || 'unknown';
}
