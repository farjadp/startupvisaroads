import { describe, expect, it } from 'vitest';
import { bridgeAdapter } from '../calendar';

// A fake fetch: never the real bridge.
const answer = (body: unknown, status = 200) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
const throwing = (name: string) =>
  (async () => {
    const e = new Error('x');
    e.name = name;
    throw e;
  }) as unknown as typeof fetch;

const input = { start: new Date('2026-12-16T14:00:00Z'), end: new Date('2026-12-16T15:00:00Z'), title: 't', description: 'd', guestEmail: 'a@example.com', guestName: 'A B', requestId: 'req-0123456789abcdef' };

describe('bridge adapter outcomes', () => {
  it('created / exists → created; taken → taken', async () => {
    expect(await bridgeAdapter('https://x', 's', answer({ ok: true, status: 'created', eventId: 'e1' })).createEvent(input)).toEqual({ status: 'created', eventId: 'e1' });
    expect(await bridgeAdapter('https://x', 's', answer({ ok: true, status: 'exists', eventId: 'e1' })).createEvent(input)).toEqual({ status: 'created', eventId: 'e1' });
    expect(await bridgeAdapter('https://x', 's', answer({ ok: true, status: 'taken' })).createEvent(input)).toEqual({ status: 'taken' });
  });

  it('a timeout, a network drop or a 5xx is unknown (the event may exist)', async () => {
    expect((await bridgeAdapter('https://x', 's', throwing('TimeoutError')).createEvent(input)).status).toBe('unknown');
    expect((await bridgeAdapter('https://x', 's', throwing('TypeError')).createEvent(input)).status).toBe('unknown');
    expect((await bridgeAdapter('https://x', 's', answer({}, 502)).createEvent(input)).status).toBe('unknown');
  });

  it('a refusal or a 4xx is a definite failure, and the error is a code, never the bridge text', async () => {
    const refused = await bridgeAdapter('https://x', 's', answer({ ok: false, error: 'a@example.com is bad' })).createEvent(input);
    expect(refused).toEqual({ status: 'failed', error: 'refused' });
    expect(await bridgeAdapter('https://x', 's', answer({}, 403)).createEvent(input)).toEqual({ status: 'failed', error: 'http-403' });
  });

  it('lookup', async () => {
    expect(await bridgeAdapter('https://x', 's', answer({ ok: true, status: 'found', eventId: 'e9' })).lookupEvent('req-0123456789abcdef')).toEqual({ status: 'found', eventId: 'e9' });
    expect(await bridgeAdapter('https://x', 's', answer({ ok: true, status: 'none' })).lookupEvent('req-0123456789abcdef')).toEqual({ status: 'none' });
    expect(await bridgeAdapter('https://x', 's', throwing('TimeoutError')).lookupEvent('req-0123456789abcdef')).toEqual({ status: 'failed' });
  });
});
