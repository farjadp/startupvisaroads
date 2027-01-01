import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@/lib/openaiAds', () => ({ reportLead: vi.fn(async () => 'evt-1') }));
vi.mock('@/lib/forms/guard', () => ({ formRateLimited: vi.fn(async () => false) }));

describe('which-path lead action, v2 finder payload', () => {
  const env = { ...process.env };
  let sent: string[] = [];
  beforeEach(() => {
    process.env.TELEGRAM_BOT_TOKEN = 't';
    process.env.TELEGRAM_CHAT_ID = 'c';
    sent = [];
    vi.stubGlobal('fetch', vi.fn(async (_u: string, init: { body: string }) => {
      sent.push(JSON.parse(init.body).text);
      return { ok: true, text: async () => '' };
    }));
  });
  afterEach(() => {
    process.env = { ...env };
    vi.unstubAllGlobals();
  });

  const form = (o: Record<string, string>) => {
    const f = new FormData();
    for (const [k, v] of Object.entries(o)) f.set(k, v);
    return f;
  };

  it('sends the answers and the server-side result', async () => {
    const { sendWhichPathLead } = await import('@/app/[locale]/(public)/which-path/actions');
    const r = await sendWhichPathLead(
      form({ name: 'N', email: 'a@b.co', finder: 'v2', persona: 'researcher', fq_citizenship: 'ir', fq_degree: 'phd', fq_signals: 's3', priority: 'speed' }),
    );
    expect(r).toEqual({ success: true, message: 'ok', eventId: 'evt-1' });
    expect(sent[0]).toContain('route-finder lead');
    expect(sent[0]).toContain('persona=researcher');
    expect(sent[0]).toContain('us-eb1a (blocked)');
  });

  it('refuses a v2 payload without a persona, and still requires name and a contact', async () => {
    const { sendWhichPathLead } = await import('@/app/[locale]/(public)/which-path/actions');
    expect((await sendWhichPathLead(form({ name: 'N', email: 'a@b.co', finder: 'v2' }))).message).toBe('validation');
    expect((await sendWhichPathLead(form({ name: '', email: 'a@b.co', finder: 'v2', persona: 'student' }))).message).toBe('validation');
    expect(sent).toHaveLength(0);
  });

  it('a v1 payload still needs all seven v1 answers', async () => {
    const { sendWhichPathLead } = await import('@/app/[locale]/(public)/which-path/actions');
    expect((await sendWhichPathLead(form({ name: 'N', email: 'a@b.co', goal: 'growth' }))).message).toBe('validation');
  });
});
