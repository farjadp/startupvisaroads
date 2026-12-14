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

/** The visitor's rate-limit key: the rightmost untrusted X-Forwarded-For hop (lib/client-ip.ts), never the client's own first value. */
export function clientIp(h: Headers): string {
  return clientIpBucket(h);
}
