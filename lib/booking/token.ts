// ============================================================================
// lib/booking/token.ts
// Server only. The booking reference and the manage-link token.
//
//  - Reference «VR-7K3Q-92»: random (crypto), never sequential, unique in the
//    database. It is a label for conversation, never a key: knowing it
//    opens nothing.
//  - Manage token: base64url(booking id) + «.» + HMAC-SHA256 of it, keyed by
//    BOOKING_TOKEN_SECRET (else LINK_SIGNING_SECRET, else JWT_SECRET) and
//    domain-separated from every other signed value on the site. It is
//    recomputable, so a retried request and the confirmation email carry
//    the same link, and nothing secret is stored. Fails closed: no usable
//    key means signing throws and verifying returns null.
// ============================================================================
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

// Crockford base32 without I, L, O, U: nothing a reader can misread.
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function newReference(bytes: Buffer = randomBytes(6)): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += ALPHABET[bytes[i] % 32];
  return `VR-${s.slice(0, 4)}-${s.slice(4)}`;
}

export const REFERENCE_RE = /^VR-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{2}$/;

type Env = Record<string, string | undefined>;

/** Exported for bookingMode: production never takes a booking it cannot give a cancel link for. */
export function hasSigningKey(env: Env): boolean {
  const k = env.BOOKING_TOKEN_SECRET || env.LINK_SIGNING_SECRET || env.JWT_SECRET;
  return Boolean(k && k.length >= 16);
}

function key(env: Env): string {
  const k = env.BOOKING_TOKEN_SECRET || env.LINK_SIGNING_SECRET || env.JWT_SECRET;
  if (!k || k.length < 16) throw new Error('BOOKING_TOKEN_SECRET / LINK_SIGNING_SECRET / JWT_SECRET is not set or too weak (minimum 16 characters).');
  return k;
}

function mac(id: string, env: Env): string {
  return createHmac('sha256', key(env)).update(`visaroads:booking-manage:v1:${id}`).digest('base64url');
}

export function manageToken(bookingId: string, env: Env = process.env): string {
  return `${Buffer.from(bookingId, 'utf8').toString('base64url')}.${mac(bookingId, env)}`;
}

/** The booking id a token was signed for, or null (bad shape, bad signature, no key). */
export function verifyManageToken(token: unknown, env: Env = process.env): string | null {
  if (typeof token !== 'string' || token.length > 200) return null;
  const [idPart, sig, extra] = token.split('.');
  if (!idPart || !sig || extra !== undefined) return null;
  try {
    const id = Buffer.from(idPart, 'base64url').toString('utf8');
    if (!/^[a-z0-9]{8,40}$/i.test(id)) return null;
    const expected = Buffer.from(mac(id, env));
    const given = Buffer.from(sig);
    return expected.length === given.length && timingSafeEqual(expected, given) ? id : null;
  } catch {
    return null;
  }
}

/** The page that manages a booking. The token rides in the fragment: never sent to a server log or a Referer. */
export function manageUrl(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/$/, '')}/fa/book-meeting#manage=${token}`;
}
