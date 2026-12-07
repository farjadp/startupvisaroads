import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  upsert: vi.fn(),
  updateMany: vi.fn(),
  deleteMany: vi.fn(),
  getMarketingSettings: vi.fn(),
  sendEmail: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  default: { finderUser: { upsert: mocks.upsert, updateMany: mocks.updateMany, deleteMany: mocks.deleteMany } },
}));
vi.mock('@/lib/marketing', () => ({
  getMarketingSettings: mocks.getMarketingSettings,
  sendEmail: mocks.sendEmail,
}));
vi.mock('@/lib/rcip-finder/http', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/rcip-finder/http')>(),
  limited: () => null,
}));

import { POST as startSignIn } from '@/app/api/finder/auth/start/route';
import { DELETE, PATCH } from '@/app/api/finder/me/route';
import { SESSION_COOKIE, signSession } from '@/lib/rcip-finder/session';

const email = 'finder@example.test';

function request(method: string, path: string, { body, token }: { body?: unknown; token?: string } = {}) {
  return new NextRequest(`https://visaroads.test${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { cookie: `${SESSION_COOKIE}=${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('JWT_SECRET', 'test-secret-at-least-sixteen-chars');
  vi.stubEnv('RESEND_API_KEY', '');
  vi.stubEnv('FINDER_FROM_EMAIL', '');
  mocks.getMarketingSettings.mockResolvedValue({
    marketing_resend_api_key: 'test-resend-key',
    marketing_sender_email: 'sender@example.test',
  });
  mocks.sendEmail.mockResolvedValue({ data: { id: 'message-1' }, error: null });
  mocks.updateMany.mockResolvedValue({ count: 1 });
});

afterEach(() => vi.unstubAllEnvs());

describe('starting finder sign-in', () => {
  it('reports an email provider rejection as unavailable', async () => {
    mocks.sendEmail.mockResolvedValue({ data: null, error: { message: 'Provider rejected the message' } });
    const res = await startSignIn(request('POST', '/api/finder/auth/start', { body: { email, consent: true } }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'email_unavailable' });
    expect(mocks.sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: email }));
  });

  it('reports success when the provider accepts the link and ignores any old opt-in field', async () => {
    const res = await startSignIn(request('POST', '/api/finder/auth/start', {
      body: { email, consent: true, marketingOptIn: true, locale: 'fa' },
    }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(mocks.upsert).toHaveBeenCalledWith({
      where: { email },
      update: {},
      create: { email, consentAt: expect.any(Date) },
    });
  });
});

describe('updating the finder email preference', () => {
  it('rejects requests without a finder session', async () => {
    const res = await PATCH(request('PATCH', '/api/finder/me', { body: { marketingOptIn: true } }));
    expect(res.status).toBe(401);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('rejects non-boolean preferences without writing', async () => {
    const token = await signSession('finder-user-1');
    const res = await PATCH(request('PATCH', '/api/finder/me', { token, body: { marketingOptIn: 'true' } }));
    expect(res.status).toBe(400);
    expect(mocks.updateMany).not.toHaveBeenCalled();
  });

  it('requires an existing verified account', async () => {
    const token = await signSession('finder-user-1');
    mocks.updateMany.mockResolvedValue({ count: 0 });
    const res = await PATCH(request('PATCH', '/api/finder/me', { token, body: { marketingOptIn: true } }));
    expect(res.status).toBe(401);
    expect(mocks.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'finder-user-1', verifiedAt: { not: null } } }));
  });

  it.each([true, false])('saves the verified account preference %s', async (marketingOptIn) => {
    const token = await signSession('finder-user-1');
    const res = await PATCH(request('PATCH', '/api/finder/me', { token, body: { marketingOptIn } }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ marketingOptIn });
    expect(mocks.updateMany).toHaveBeenCalledWith({
      where: { id: 'finder-user-1', verifiedAt: { not: null } },
      data: { marketingOptIn, marketingConsentAt: marketingOptIn ? expect.any(Date) : null },
    });
  });
});

describe('deleting a finder account', () => {
  it('keeps the session and returns an error when deletion fails', async () => {
    const token = await signSession('finder-user-1');
    const error = new Error('Database unavailable');
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.deleteMany.mockRejectedValue(error);
    try {
      const res = await DELETE(request('DELETE', '/api/finder/me', { token }));
      expect(res.status).toBe(503);
      expect(await res.json()).toEqual({ error: 'unavailable' });
      expect(res.headers.has('set-cookie')).toBe(false);
      expect(log).toHaveBeenCalledWith('[finder] delete account', error);
    } finally {
      log.mockRestore();
    }
  });

  it.each([1, 0])('clears the session when the account is gone (%s deleted)', async (count) => {
    const token = await signSession('finder-user-1');
    mocks.deleteMany.mockResolvedValue({ count });
    const res = await DELETE(request('DELETE', '/api/finder/me', { token }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get('set-cookie')).toContain('Max-Age=0');
    expect(mocks.deleteMany).toHaveBeenCalledWith({ where: { id: 'finder-user-1' } });
  });
});
