import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const create = vi.fn();
const update = vi.fn();
let headerMap: Record<string, string> = {};

vi.mock('next/headers', () => ({ headers: async () => new Headers(headerMap) }));
vi.mock('@/lib/prisma', () => ({ default: { contactLead: { create, update } } }));
vi.mock('@/lib/openaiAds', () => ({ reportLead: vi.fn(async () => 'evt-1') }));

const { sendContactForm } = await import('@/app/[locale]/(public)/contact/actions');

let ipSeq = 0;
function form(extra: Record<string, string> = {}): FormData {
  const f = new FormData();
  const base = { name: 'Sara', email: 'sara@example.com', phone: '+1 555', objective: 'EB-2 NIW آمریکا', brief: 'Hello', locale: 'fa', ...extra };
  for (const [k, v] of Object.entries(base)) f.set(k, v);
  return f;
}

describe('sendContactForm', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    create.mockReset().mockResolvedValue({ id: 'lead-1' });
    update.mockReset().mockResolvedValue({});
    fetchMock.mockReset().mockResolvedValue(new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubEnv('TELEGRAM_BOT_TOKEN', 'test-token');
    vi.stubEnv('TELEGRAM_CHAT_ID', 'test-chat');
    // A fresh visitor per test, so the rate limit never leaks between tests.
    headerMap = { 'x-forwarded-for': `203.0.113.${++ipSeq}` };
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it('saves the lead first, then tells Telegram and marks it sent', async () => {
    const r = await sendContactForm(form({ src_from: 'pricing', src_route: 'niw' }));
    expect(r).toEqual({ success: true, message: 'Inquiry received.', eventId: 'evt-1' });
    expect(create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ locale: 'fa', name: 'Sara', email: 'sara@example.com', phone: '+1 555', company: null, brief: 'Hello', source: 'pricing · niw' }),
    }));
    expect(create.mock.invocationCallOrder[0]).toBeLessThan(fetchMock.mock.invocationCallOrder[0]);
    expect(update).toHaveBeenCalledWith({ where: { id: 'lead-1' }, data: { telegramSent: true } });
  });

  it('still succeeds when Telegram fails: the lead is saved, telegramSent stays false', async () => {
    fetchMock.mockResolvedValue(new Response('nope', { status: 500 }));
    const r = await sendContactForm(form());
    expect(r.success).toBe(true);
    expect(create).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
  });

  it('still succeeds when Telegram is not configured', async () => {
    vi.stubEnv('TELEGRAM_BOT_TOKEN', '');
    const r = await sendContactForm(form());
    expect(r.success).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('still succeeds when the database fails but Telegram works', async () => {
    create.mockRejectedValue(new Error('db down'));
    const r = await sendContactForm(form());
    expect(r.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(update).not.toHaveBeenCalled();
  });

  it('fails only when both the database and Telegram fail', async () => {
    create.mockRejectedValue(new Error('db down'));
    fetchMock.mockRejectedValue(new Error('offline'));
    expect((await sendContactForm(form())).success).toBe(false);
  });

  it('honeypot: pretends success and stores and sends nothing', async () => {
    const r = await sendContactForm(form({ website: 'http://spam.example' }));
    expect(r.success).toBe(true);
    expect(create).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a bad email without storing anything', async () => {
    expect((await sendContactForm(form({ email: 'nope' }))).success).toBe(false);
    expect(create).not.toHaveBeenCalled();
  });

  it('rate limit: the 6th message from one visitor within 10 minutes is blocked', async () => {
    for (let i = 0; i < 5; i++) expect((await sendContactForm(form())).success).toBe(true);
    const sixth = await sendContactForm(form());
    expect(sixth.success).toBe(false);
    expect(create).toHaveBeenCalledTimes(5);
    // Another visitor is not affected.
    headerMap = { 'x-forwarded-for': '198.51.100.7' };
    expect((await sendContactForm(form())).success).toBe(true);
  });

  it('takes the locale from the page when the form sends none', async () => {
    headerMap = { ...headerMap, referer: 'https://visaroads.com/en/contact?from=x' };
    await sendContactForm(form({ locale: '' }));
    expect(create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ locale: 'en' }) }));
  });
});
