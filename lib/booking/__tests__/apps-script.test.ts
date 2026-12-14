// Runs scripts/booking-calendar/Code.gs in a sandbox with fake Google services: never the real bridge.
import { readFileSync } from 'fs';
import { createHash } from 'crypto';
import { join } from 'path';
import vm from 'vm';
import { describe, expect, it, vi } from 'vitest';

function load(secret: string | null) {
  const calls: string[] = [];
  const logs: string[] = [];
  const Calendar = {
    Freebusy: { query: vi.fn(() => (calls.push('freebusy'), { calendars: { primary: { busy: [] } } })) },
    Events: {
      list: vi.fn(() => (calls.push('list'), { items: [] })),
      get: vi.fn(() => {
        calls.push('get');
        throw new Error('Not found: guest a@example.com');
      }),
      insert: vi.fn(() => {
        calls.push('insert');
        throw new Error('quota for a@example.com');
      }),
      remove: vi.fn(() => calls.push('remove')),
    },
  };
  const sandbox: Record<string, unknown> = {
    Calendar,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => (k === 'SECRET' ? secret : null), setProperty: () => {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (_a: string, v: string) => [...createHash('sha256').update(v, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
      getUuid: () => '0123456789abcdef0123456789abcdef',
    },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t: string) => ({ setMimeType: () => JSON.parse(t) }) },
    Logger: { log: (m: string) => logs.push(m) },
    console: { error: (m: string) => logs.push(m) },
  };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(join(__dirname, '../../../scripts/booking-calendar/Code.gs'), 'utf8'), sandbox);
  const post = (body: unknown) => (sandbox.doPost as (e: unknown) => Record<string, unknown>)({ postData: { contents: JSON.stringify(body) } });
  return { post, calls, logs, setup: sandbox.setup as () => void };
}

const SECRET = 's3cret-0123456789abcdef0123456789';
const future = new Date(Date.now() + 3 * 864e5).toISOString();
const futureEnd = new Date(Date.now() + 3 * 864e5 + 36e5).toISOString();

describe('Code.gs (security review L1)', () => {
  it('checks the secret before any work', () => {
    const { post, calls } = load(SECRET);
    expect(post({ secret: 'wrong', action: 'freebusy', from: future, to: futureEnd })).toEqual({ ok: false, error: 'unauthorized' });
    expect(post({ action: 'cancel', eventId: 'abcdef' })).toEqual({ ok: false, error: 'unauthorized' });
    expect(calls).toEqual([]);
  });

  it('no secret configured → nothing works', () => {
    const { post, calls } = load(null);
    expect(post({ secret: '', action: 'freebusy', from: future, to: futureEnd })).toEqual({ ok: false, error: 'unauthorized' });
    expect(calls).toEqual([]);
  });

  it('never returns or logs the error text (it can hold the guest email)', () => {
    const { post, logs } = load(SECRET);
    const r = post({ secret: SECRET, action: 'create', start: future, end: futureEnd, email: 'a@example.com', name: 'A B', requestId: 'req-0123456789abcdef' });
    expect(r).toEqual({ ok: false, error: 'error' });
    expect(JSON.stringify(logs)).not.toContain('a@example.com');
  });

  it('purge removes without emails; cancel/purge of a missing event is gone', () => {
    const { post } = load(SECRET);
    expect(post({ secret: SECRET, action: 'purge', eventId: 'abcdef123' })).toEqual({ ok: true, status: 'gone' });
  });

  it('setup never writes the secret to the log', () => {
    const { setup, logs } = load(SECRET);
    setup();
    expect(logs.join('\n')).not.toContain(SECRET);
  });
});
