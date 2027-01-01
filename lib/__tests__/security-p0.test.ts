import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/auth', () => ({
  safeCompare: (a: string, b: string) => a === b,
  getSessionFromRequest: async () => ({ username: 'admin' }),
}));

import { getClientIp, rateLimit } from '@/lib/rateLimit';
import { authorisedCron, ADMIN_RUN_HEADER } from '@/lib/cron-auth';

const req = (headers: Record<string, string>) => new NextRequest('https://visaroads.com/api/x', { headers });

describe('rate-limit key', () => {
  it('ignores a forged first X-Forwarded-For value', () => {
    // Cloudflare edge (trusted) appended last; the visitor's real address sits just left of it.
    const a = getClientIp(req({ 'x-forwarded-for': '1.1.1.1, 203.0.113.7, 162.158.1.1' }));
    const b = getClientIp(req({ 'x-forwarded-for': '9.9.9.9, 203.0.113.7, 162.158.1.1' }));
    expect(a).toBe('203.0.113.7');
    expect(b).toBe(a);
  });
  it('a rotating forged prefix cannot escape the admin login limit', () => {
    let blocked = false;
    for (let i = 0; i < 10; i++) {
      const ip = getClientIp(req({ 'x-forwarded-for': `10.0.0.${i}, 198.51.100.9, 162.158.1.1` }));
      if (!rateLimit(`test-login:${ip}`, 5, 60_000).ok) blocked = true;
    }
    expect(blocked).toBe(true);
  });
});

describe('cron auth', () => {
  it('a signed-in admin cookie alone (a cross-site link) is refused', async () => {
    expect(await authorisedCron(req({}))).toBe(false);
  });
  it('the admin panel, which adds the run header, is allowed', async () => {
    expect(await authorisedCron(req({ [ADMIN_RUN_HEADER]: '1' }))).toBe(true);
  });
  it('Cloud Scheduler with the bearer secret is allowed', async () => {
    process.env.CRON_SECRET = 's3cret-for-test';
    expect(await authorisedCron(req({ authorization: 'Bearer s3cret-for-test' }))).toBe(true);
  });
});
