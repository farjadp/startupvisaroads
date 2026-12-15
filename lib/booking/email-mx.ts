// ============================================================================
// lib/booking/email-mx.ts
// Server only. Does this email's domain receive mail? Asks DNS for MX records
// (and, as RFC 5321 allows, an A/AAAA record when there is no MX). A domain
// that answers «no such domain» or has no mail host is refused; a slow or
// failing DNS lets the booking through (we never block a real person on a
// resolver outage). Results are cached for an hour per domain.
// ============================================================================
import { promises as dns } from 'dns';
import { emailDomain } from './email-check';

const cache = new Map<string, { ok: boolean; at: number }>();
const TTL = 3_600_000;

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), ms))]);
}

const NO_DOMAIN = new Set(['ENOTFOUND', 'ENODATA', 'NXDOMAIN', 'ENONAME']);

export async function domainReceivesMail(email: string, resolver: Pick<typeof dns, 'resolveMx' | 'resolve4' | 'resolve6'> = dns): Promise<boolean> {
  const domain = emailDomain(email);
  if (!domain) return false;
  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < TTL) return hit.ok;
  let ok: boolean;
  try {
    const mx = await withTimeout(resolver.resolveMx(domain), 3000);
    // A «null MX» (RFC 7505: one record, exchange ".") says the domain takes no mail.
    ok = mx.some((r) => r.exchange && r.exchange !== '.');
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    if (!NO_DOMAIN.has(code)) return true; // resolver trouble: do not block, do not cache
    try {
      const a = await withTimeout(resolver.resolve4(domain).catch(() => resolver.resolve6(domain)), 3000);
      ok = a.length > 0;
    } catch (e2) {
      const c2 = (e2 as { code?: string }).code ?? '';
      if (!NO_DOMAIN.has(c2)) return true;
      ok = false;
    }
  }
  cache.set(domain, { ok, at: Date.now() });
  return ok;
}
