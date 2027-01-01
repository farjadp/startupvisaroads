// ============================================================================
// lib/cron-guard.ts
// Every cron route is wrapped in withCronAlert, so a failing cron says so.
//
// Cloud Scheduler discards response bodies, and a cron that threw used to
// leave nothing but a log line nobody read: the Persian autopilot produced
// nothing from 8 to 15 Dec 2026 and no one knew. Now a throw, or a 5xx the
// route answers itself, sends one short line to the admin Telegram chat.
//
// The alert carries the cron name, the first line of the error message
// (redacted, trimmed to ~300 chars) and the UTC time. Never a stack, never
// request data. At most one alert per cron per hour, held in memory: a cron
// failing every 15 minutes pages once, not four times an hour. Each Cloud Run
// instance has its own memory, so several instances can each send one.
// ============================================================================
import { NextResponse } from 'next/server';
import { sendAdminTelegram } from '@/lib/agent-reports/telegram';

export const CRON_ALERT_INTERVAL_MS = 60 * 60 * 1000;
const MAX_MESSAGE_CHARS = 300;
const SEND_TIMEOUT_MS = 5_000;

const lastAlertAt = new Map<string, number>();

/** Tests only: forget every throttle window. */
export function resetCronAlertThrottle(): void {
  lastAlertAt.clear();
}

function redact(message: string): string {
  return message
    .replace(/bot\d+:[A-Za-z0-9_-]+/g, 'bot[redacted]')
    .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[email]')
    .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1');
}

/** The alert's text. Exported for tests. */
export function alertText(name: string, message: string, at: Date): string {
  const firstLine = (message.split('\n').find((l) => l.trim()) ?? '').trim();
  let clean = redact(firstLine).replace(/\s+/g, ' ');
  if (clean.length > MAX_MESSAGE_CHARS) clean = `${clean.slice(0, MAX_MESSAGE_CHARS - 1)}…`;
  return [`Cron failed: ${name}`, `Error: ${clean || '(no message)'}`, `Time: ${at.toISOString()}`].join('\n');
}

function messageOf(err: unknown): string {
  if (err instanceof Error) return err.name && err.name !== 'Error' ? `${err.name}: ${err.message}` : err.message;
  return typeof err === 'string' ? err : 'non-Error value thrown';
}

/** Send at most one alert per cron per hour. Never throws. */
async function alert(name: string, message: string): Promise<void> {
  try {
    const now = Date.now();
    const last = lastAlertAt.get(name);
    if (last !== undefined && now - last < CRON_ALERT_INTERVAL_MS) return;
    // Claimed before the send, so two failures at once do not both send.
    lastAlertAt.set(name, now);
    const timeout = new Promise<{ status: 'failed'; error: string }>((resolve) => {
      const t = setTimeout(() => resolve({ status: 'failed', error: 'timeout' }), SEND_TIMEOUT_MS);
      (t as { unref?: () => void }).unref?.();
    });
    const delivery = await Promise.race([sendAdminTelegram(alertText(name, message, new Date(now))), timeout]);
    if (delivery.status !== 'sent') console.error(`[cron] ${name}: alert not delivered (${delivery.status}${delivery.error ? `: ${delivery.error}` : ''})`);
  } catch (e) {
    console.error(`[cron] ${name}: alert send threw`, e instanceof Error ? e.message : String(e));
  }
}

/**
 * Wrap a cron route handler. Auth and behaviour stay inside the handler and
 * are untouched; this only catches a throw (500 JSON + alert) and alerts on a
 * 5xx the handler returned itself (its response is passed through as is).
 */
export function withCronAlert<A extends unknown[]>(
  name: string,
  handler: (...args: A) => Promise<Response>,
): (...args: A) => Promise<Response> {
  return async (...args: A): Promise<Response> => {
    let res: Response;
    try {
      res = await handler(...args);
    } catch (err) {
      console.error(`[cron] ${name} failed:`, err);
      await alert(name, messageOf(err));
      return NextResponse.json({ ok: false, error: 'Cron failed', cron: name }, { status: 500 });
    }
    if (res.status >= 500) await alert(name, `route answered HTTP ${res.status}`);
    return res;
  };
}
