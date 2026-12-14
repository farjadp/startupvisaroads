// ============================================================================
// lib/client-ip.ts
// The visitor's IP, read so that the visitor cannot choose it.
//
// X-Forwarded-For is a list that every hop APPENDS to; whatever the client
// sent arrives first. So the first value is the client's word and the last
// values are the proxies' word. visaroads.com runs:
//
//   visitor → Cloudflare (proxied DNS) → Google front end → Cloud Run
//
// Cloudflare appends the address it saw (the visitor); Google's front end
// appends the address it saw (a Cloudflare edge, or the visitor when someone
// calls the run.app URL directly). Google documents the same append rule for
// its load balancers: "<supplied-value>,<client-ip>,<load-balancer-ip>", and
// that only the entries it added are trustworthy
// (cloud.google.com/load-balancing/docs/https#x-forwarded-for_header).
//
// The rule here: walk the list from the right, skip every address that is a
// proxy we trust (Cloudflare's published ranges, plus TRUSTED_PROXY_CIDRS),
// and take the first one that is not. A forged prefix can never be reached,
// because a trusted hop always sits to its right.
//
// Used by own booking. Other callers still read the first XFF value
// (lib/rateLimit.ts getClientIp, app/[locale]/(public)/webinar/actions.ts,
// lib/openaiAds.ts); moving them is a separate change.
// ============================================================================

type Env = Record<string, string | undefined>;

/** Cloudflare's published ranges (cloudflare.com/ips-v4, /ips-v6), read 14 Dec 2026. */
export const CLOUDFLARE_CIDRS = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
];

type Parsed = { v: 4 | 6; n: bigint };

function parseV4(s: string): bigint | null {
  const p = s.split('.');
  if (p.length !== 4) return null;
  let n = BigInt(0);
  for (const x of p) {
    if (!/^\d{1,3}$/.test(x) || Number(x) > 255) return null;
    n = (n << BigInt(8)) + BigInt(Number(x));
  }
  return n;
}

function parseV6(s: string): bigint | null {
  if (!/^[0-9a-f:.]+$/i.test(s) || s.split('::').length > 2) return null;
  let tail4: bigint | null = null;
  let body = s;
  const lastColon = s.lastIndexOf(':');
  if (s.slice(lastColon + 1).includes('.')) {
    tail4 = parseV4(s.slice(lastColon + 1));
    if (tail4 === null) return null;
    body = `${s.slice(0, lastColon + 1)}0:0`;
  }
  const [head, rest] = body.split('::');
  const a = head ? head.split(':') : [];
  const b = rest !== undefined ? (rest ? rest.split(':') : []) : null;
  const groups = b === null ? a : [...a, ...Array(8 - a.length - b.length).fill('0'), ...b];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/i.test(g))) return null;
  let n = BigInt(0);
  for (const g of groups) n = (n << BigInt(16)) + BigInt(parseInt(g, 16));
  if (tail4 !== null) n = (n >> BigInt(32) << BigInt(32)) + tail4;
  return n;
}

/** An address, or null. Strips brackets, a port on IPv4, and the IPv4-mapped IPv6 prefix. */
export function parseIp(raw: string): Parsed | null {
  let s = raw.trim().replace(/^\[|\](:\d+)?$/g, '');
  if (/^\d+\.\d+\.\d+\.\d+:\d+$/.test(s)) s = s.replace(/:\d+$/, '');
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(s);
  if (mapped) s = mapped[1];
  const v4 = parseV4(s);
  if (v4 !== null) return { v: 4, n: v4 };
  const v6 = parseV6(s);
  return v6 === null ? null : { v: 6, n: v6 };
}

/** Canonical text: dotted IPv4, or eight unpadded IPv6 groups (one address, one spelling). */
export function formatIp(ip: Parsed): string {
  if (ip.v === 4) return [24, 16, 8, 0].map((s) => Number((ip.n >> BigInt(s)) & BigInt(255))).join('.');
  return Array.from({ length: 8 }, (_, i) => ((ip.n >> BigInt(112 - 16 * i)) & BigInt(0xffff)).toString(16)).join(':');
}

type Cidr = { v: 4 | 6; base: bigint; bits: number };

function parseCidr(c: string): Cidr | null {
  const [addr, len] = c.trim().split('/');
  const ip = parseIp(addr);
  if (!ip) return null;
  const max = ip.v === 4 ? 32 : 128;
  const bits = len === undefined ? max : Number(len);
  if (!Number.isInteger(bits) || bits < 0 || bits > max) return null;
  const shift = BigInt(max - bits);
  return { v: ip.v, base: (ip.n >> shift) << shift, bits };
}

function inCidr(ip: Parsed, c: Cidr): boolean {
  if (ip.v !== c.v) return false;
  const shift = BigInt((c.v === 4 ? 32 : 128) - c.bits);
  return (ip.n >> shift) << shift === c.base;
}

function trustedList(env: Env): Cidr[] {
  const extra = (env.TRUSTED_PROXY_CIDRS ?? '').split(',').filter((s) => s.trim());
  return [...CLOUDFLARE_CIDRS, ...extra].map(parseCidr).filter((c): c is Cidr => c !== null);
}

/**
 * The rightmost X-Forwarded-For address that is not a trusted proxy, in
 * canonical form; 'unknown' when there is none (no header, or only proxies).
 */
export function trustedClientIp(h: Headers, env: Env = process.env): string {
  const hops = (h.get('x-forwarded-for') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const trusted = trustedList(env);
  for (let i = hops.length - 1; i >= 0; i--) {
    const ip = parseIp(hops[i]);
    // Garbage in a position a trusted hop wrote can only come from the client: stop.
    if (!ip) return 'unknown';
    if (trusted.some((c) => inCidr(ip, c))) continue;
    return formatIp(ip);
  }
  return 'unknown';
}

/**
 * The key to rate-limit a visitor by: the IPv4 address, or the IPv6 /64
 * (one household or phone usually holds a whole /64, so single IPv6
 * addresses are free to rotate).
 */
export function clientIpBucket(h: Headers, env: Env = process.env): string {
  const ip = trustedClientIp(h, env);
  const p = ip === 'unknown' ? null : parseIp(ip);
  if (!p || p.v === 4) return ip;
  return `${formatIp({ v: 6, n: (p.n >> BigInt(64)) << BigInt(64) })}/64`;
}
