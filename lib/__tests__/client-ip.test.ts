import { describe, expect, it } from 'vitest';
import { clientIpBucket, parseIp, trustedClientIp, formatIp } from '../client-ip';

const h = (xff?: string) => new Headers(xff === undefined ? {} : { 'x-forwarded-for': xff });
const ENV = {};

describe('trustedClientIp', () => {
  it('direct to Cloud Run: the last hop is the one Google appended', () => {
    expect(trustedClientIp(h('203.0.113.9'), ENV)).toBe('203.0.113.9');
  });

  it('ignores a forged first value', () => {
    expect(trustedClientIp(h('1.2.3.4, 203.0.113.9'), ENV)).toBe('203.0.113.9');
  });

  it('through Cloudflare: skips the Cloudflare edge Google saw and takes the visitor Cloudflare saw', () => {
    expect(trustedClientIp(h('203.0.113.9, 172.70.1.2'), ENV)).toBe('203.0.113.9');
    expect(trustedClientIp(h('6.6.6.6, 203.0.113.9, 162.158.4.4'), ENV)).toBe('203.0.113.9');
  });

  it('cannot be steered by forging a Cloudflare address in front', () => {
    // A forged Cloudflare value sits left of the real hop, so it is never reached.
    expect(trustedClientIp(h('172.70.1.2, 198.51.100.7'), ENV)).toBe('198.51.100.7');
  });

  it('IPv6 visitor through a Cloudflare IPv6 edge', () => {
    expect(trustedClientIp(h('2001:db8::1, 2606:4700::6810:85e5'), ENV)).toBe('2001:db8:0:0:0:0:0:1');
  });

  it('extra trusted proxies from env', () => {
    expect(trustedClientIp(h('203.0.113.9, 10.1.2.3'), { TRUSTED_PROXY_CIDRS: '10.0.0.0/8' })).toBe('203.0.113.9');
    expect(trustedClientIp(h('203.0.113.9, 10.1.2.3'), ENV)).toBe('10.1.2.3');
  });

  it('unknown when there is no header, only proxies, or garbage in a trusted position', () => {
    expect(trustedClientIp(h(), ENV)).toBe('unknown');
    expect(trustedClientIp(h('172.70.1.2'), ENV)).toBe('unknown');
    expect(trustedClientIp(h('not-an-ip, 172.70.1.2'), ENV)).toBe('unknown');
  });

  it('one spelling per address', () => {
    expect(trustedClientIp(h('::ffff:203.0.113.9'), ENV)).toBe('203.0.113.9');
    expect(trustedClientIp(h('203.0.113.9:4431'), ENV)).toBe('203.0.113.9');
    expect(trustedClientIp(h('[2001:DB8::1]:443'), ENV)).toBe('2001:db8:0:0:0:0:0:1');
  });
});

describe('clientIpBucket', () => {
  it('IPv4 as is, IPv6 by /64', () => {
    expect(clientIpBucket(h('203.0.113.9'), ENV)).toBe('203.0.113.9');
    expect(clientIpBucket(h('2001:db8:1:2:aaaa::1'), ENV)).toBe('2001:db8:1:2:0:0:0:0/64');
    expect(clientIpBucket(h('2001:db8:1:2:bbbb::9'), ENV)).toBe('2001:db8:1:2:0:0:0:0/64');
  });
});

describe('parseIp', () => {
  it('rejects malformed addresses', () => {
    for (const bad of ['256.1.1.1', '1.2.3', '1::2::3', 'gggg::1', '', 'example.com']) expect(parseIp(bad)).toBeNull();
  });
  it('round-trips', () => {
    expect(formatIp(parseIp('10.0.0.1')!)).toBe('10.0.0.1');
    expect(formatIp(parseIp('::1')!)).toBe('0:0:0:0:0:0:0:1');
  });
});
