// withCronAlert: a cron that throws (or answers 5xx) tells the admin chat,
// at most once an hour per cron, and never leaks a stack or a secret.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';

const telegram = vi.hoisted(() => ({
  sendAdminTelegram: vi.fn(async (_text: string) => ({ status: 'sent' as const })),
}));
vi.mock('@/lib/agent-reports/telegram', () => telegram);

// The route test below runs a real cron route; its work is stubbed to fail.
const autopilot = vi.hoisted(() => ({ runPlanned: vi.fn() }));
vi.mock('@/lib/autopilot/writer', () => autopilot);
const covers = vi.hoisted(() => ({ backfillCovers: vi.fn(async (_o: unknown) => ({ done: [] })), backfillInlinePhotos: vi.fn() }));
vi.mock('@/lib/covers', () => covers);

import { withCronAlert, alertText, resetCronAlertThrottle, CRON_ALERT_INTERVAL_MS } from '@/lib/cron-guard';
import { GET as autopilotGet } from '@/app/api/cron/autopilot/route';
import { GET as coversGet } from '@/app/api/cron/backfill-covers/route';

const SECRET = 'cron-secret-for-tests-only';
const req = (path = '/api/cron/test', auth = true) =>
  new NextRequest(`https://example.test${path}`, { headers: auth ? { authorization: `Bearer ${SECRET}` } : {} });

beforeEach(() => {
  resetCronAlertThrottle();
  telegram.sendAdminTelegram.mockClear();
  telegram.sendAdminTelegram.mockImplementation(async () => ({ status: 'sent' as const }));
  autopilot.runPlanned.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  process.env.CRON_SECRET = SECRET;
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete process.env.CRON_SECRET;
});

describe('withCronAlert', () => {
  it('alerts on a throw and returns 500 JSON', async (_req: NextRequest) => {
    const handler = withCronAlert('autopilot', async (_req: NextRequest) => {
      throw new Error('database unreachable');
    });
    const res = await handler(req());
    expect(res.status).toBe(500);
    expect(res.headers.get('content-type')).toContain('application/json');
    expect(await res.json()).toEqual({ ok: false, error: 'Cron failed', cron: 'autopilot' });

    expect(telegram.sendAdminTelegram).toHaveBeenCalledTimes(1);
    const text = telegram.sendAdminTelegram.mock.calls[0][0];
    expect(text).toContain('autopilot');
    expect(text).toContain('database unreachable');
    expect(text).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z/);
    expect(text).not.toContain('at '); // no stack frames
  });

  it('sends nothing on success and passes the response through', async (_req: NextRequest) => {
    const handler = withCronAlert('sources', async (_req: NextRequest) => NextResponse.json({ ok: true, n: 3 }));
    const res = await handler(req());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, n: 3 });
    expect(telegram.sendAdminTelegram).not.toHaveBeenCalled();
  });

  it('does not alert on 401 or other 4xx answers', async (_req: NextRequest) => {
    const handler = withCronAlert('sources', async (_req: NextRequest) => NextResponse.json({ error: 'Unauthorized' }, { status: 401 }));
    const res = await handler(req());
    expect(res.status).toBe(401);
    expect(telegram.sendAdminTelegram).not.toHaveBeenCalled();
  });

  it('alerts when the handler answers 5xx itself, and keeps its response', async (_req: NextRequest) => {
    const handler = withCronAlert('booking-purge', async (_req: NextRequest) => NextResponse.json({ ok: false }, { status: 500 }));
    const res = await handler(req());
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false });
    expect(telegram.sendAdminTelegram).toHaveBeenCalledTimes(1);
    expect(telegram.sendAdminTelegram.mock.calls[0][0]).toContain('HTTP 500');
  });

  it('throttles to one alert per cron per hour', async (_req: NextRequest) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-31T10:00:00Z'));
    const failing = withCronAlert('sources-watch', async (_req: NextRequest) => {
      throw new Error('boom');
    });
    const other = withCronAlert('social-short', async (_req: NextRequest) => {
      throw new Error('boom');
    });

    await failing(req());
    vi.setSystemTime(new Date('2026-12-31T10:15:00Z'));
    await failing(req());
    vi.setSystemTime(new Date('2026-12-31T10:45:00Z'));
    const stillFailing = await failing(req());
    expect(stillFailing.status).toBe(500);
    expect(telegram.sendAdminTelegram).toHaveBeenCalledTimes(1);

    // A different cron has its own allowance.
    await other(req());
    expect(telegram.sendAdminTelegram).toHaveBeenCalledTimes(2);

    // After the hour, the same cron may alert again.
    vi.setSystemTime(new Date(Date.parse('2026-12-31T10:00:00Z') + CRON_ALERT_INTERVAL_MS));
    await failing(req());
    expect(telegram.sendAdminTelegram).toHaveBeenCalledTimes(3);
  });

  it('never throws when the alert itself fails', async (_req: NextRequest) => {
    telegram.sendAdminTelegram.mockImplementation(async () => {
      throw new Error('telegram down');
    });
    const handler = withCronAlert('generate', async (_req: NextRequest) => {
      throw new Error('boom');
    });
    const res = await handler(req());
    expect(res.status).toBe(500);
  });

  it('handles a non-Error throw', async (_req: NextRequest) => {
    const handler = withCronAlert('generate', async (_req: NextRequest) => {
      throw 'plain string';
    });
    const res = await handler(req());
    expect(res.status).toBe(500);
    expect(telegram.sendAdminTelegram.mock.calls[0][0]).toContain('plain string');
  });
});

describe('alertText', () => {
  const at = new Date('2026-12-31T10:00:00Z');

  it('trims the message to about 300 characters', () => {
    const text = alertText('autopilot', 'x'.repeat(1000), at);
    const line = text.split('\n').find((l) => l.startsWith('Error:'))!;
    expect(line.length).toBeLessThanOrEqual(310);
  });

  it('keeps only the first line of a multi-line message (no stack)', () => {
    const text = alertText('autopilot', 'first line\n    at foo (/app/x.js:1:1)', at);
    expect(text).toContain('first line');
    expect(text).not.toContain('/app/x.js');
  });

  it('redacts tokens, emails and query strings', () => {
    const text = alertText(
      'autopilot',
      'fetch https://api.telegram.org/bot123456:ABC-def_ghi/sendMessage?x=1 failed for a@b.com with Bearer abc.def.ghi',
      at,
    );
    expect(text).not.toContain('123456:ABC-def_ghi');
    expect(text).not.toContain('?x=1');
    expect(text).not.toContain('a@b.com');
    expect(text).not.toContain('abc.def.ghi');
    expect(text).toContain('2026-12-31T10:00:00');
  });
});

describe('a wrapped cron route', () => {
  it('autopilot still answers 401 without auth and sends nothing', async (_req: NextRequest) => {
    const res = await autopilotGet(req('/api/cron/autopilot', false));
    expect(res.status).toBe(401);
    expect(telegram.sendAdminTelegram).not.toHaveBeenCalled();
    expect(autopilot.runPlanned).not.toHaveBeenCalled();
  });

  it('autopilot returns 500 JSON and alerts when the writer throws', async (_req: NextRequest) => {
    autopilot.runPlanned.mockRejectedValue(new Error('OpenAI 429'));
    const res = await autopilotGet(req('/api/cron/autopilot?n=1&locale=fa'));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ ok: false, error: 'Cron failed', cron: 'autopilot' });
    expect(telegram.sendAdminTelegram).toHaveBeenCalledTimes(1);
    expect(telegram.sendAdminTelegram.mock.calls[0][0]).toContain('OpenAI 429');
  });

  it('autopilot passes a success through untouched', async (_req: NextRequest) => {
    autopilot.runPlanned.mockResolvedValue({ written: 1 });
    const res = await autopilotGet(req('/api/cron/autopilot?n=1'));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, requested: 1, written: 1 });
    expect(telegram.sendAdminTelegram).not.toHaveBeenCalled();
  });
});

describe('backfill-covers limit', () => {
  it.each([
    ['1000', 50],
    ['0', 5],
    ['-3', 1],
    ['abc', 5],
    ['12', 12],
  ])('limit=%s becomes %i', async (raw, expected) => {
    covers.backfillCovers.mockClear();
    const res = await coversGet(req(`/api/cron/backfill-covers?dryRun=1&limit=${raw}`));
    expect(res.status).toBe(200);
    expect(covers.backfillCovers).toHaveBeenCalledWith(expect.objectContaining({ limit: expected, dryRun: true }));
  });
});
