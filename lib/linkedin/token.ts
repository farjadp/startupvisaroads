// ============================================================================
// lib/linkedin/token.ts
// The VisaRoads page's LinkedIn credentials, and how long they have left.
//
// A LinkedIn access token lives 60 days. Refresh tokens are issued only to
// approved Marketing Developer Platform partners, so until the app is one, a
// person mints a new token by hand every two months. The first set expired
// around 5 Nov 2026 and nothing said so: the poster failed into a console log.
//
// So the expiry date is stored beside the token, and the daily digest reads
// it. Ten days' warning is enough to mint a token on a busy week.
// ============================================================================
import prisma from '@/lib/prisma';

export const LINKEDIN_KEYS = {
  token: 'LINKEDIN_TOKEN_VISAROADS',
  orgUrn: 'LINKEDIN_ORG_URN_VISAROADS',
  /** ISO date the token stops working. Set when the token is pasted. */
  expiresAt: 'LINKEDIN_TOKEN_VISAROADS_EXPIRES_AT',
} as const;

/** How many days ahead the digest starts warning. */
export const WARN_DAYS = 10;
/** LinkedIn's access-token lifetime, used when only the mint date is known. */
export const TOKEN_LIFETIME_DAYS = 60;

const DAY_MS = 86_400_000;

/** Env first (Cloud Run), then the Setting table (admin). */
export async function readCredential(key: string): Promise<string | undefined> {
  const fromEnv = process.env[key];
  if (fromEnv?.trim()) return fromEnv.trim();
  try {
    const v = (await prisma.setting.findUnique({ where: { key } }))?.value?.trim();
    return v || undefined;
  } catch {
    return undefined;
  }
}

export type LinkedinCredentials = { token?: string; orgUrn?: string; expiresAt?: string };

export async function readLinkedinCredentials(): Promise<LinkedinCredentials> {
  const [token, orgUrn, expiresAt] = await Promise.all([
    readCredential(LINKEDIN_KEYS.token),
    readCredential(LINKEDIN_KEYS.orgUrn),
    readCredential(LINKEDIN_KEYS.expiresAt),
  ]);
  return { token, orgUrn, expiresAt };
}

export type TokenState = 'ok' | 'expiring' | 'expired' | 'unknown-expiry' | 'missing' | 'bad-urn';

export type TokenHealth = {
  state: TokenState;
  /** Whole days left, rounded down; negative once expired. */
  daysLeft?: number;
  expiresAt?: Date;
};

/** An organization URN, the only author the page can post as. */
export function isOrgUrn(urn: string | undefined): boolean {
  return /^urn:li:organization:\d+$/.test(urn?.trim() ?? '');
}

/** Pure: what the credentials say about whether the page can post, as of `now`. */
export function tokenHealth(creds: LinkedinCredentials, now: Date): TokenHealth {
  if (!creds.token) return { state: 'missing' };
  if (!isOrgUrn(creds.orgUrn)) return { state: 'bad-urn' };
  const raw = creds.expiresAt?.trim();
  const expiresAt = raw ? new Date(raw) : undefined;
  if (!expiresAt || Number.isNaN(expiresAt.getTime())) return { state: 'unknown-expiry' };
  const daysLeft = Math.floor((expiresAt.getTime() - now.getTime()) / DAY_MS);
  if (expiresAt.getTime() <= now.getTime()) return { state: 'expired', daysLeft, expiresAt };
  if (daysLeft < WARN_DAYS) return { state: 'expiring', daysLeft, expiresAt };
  return { state: 'ok', daysLeft, expiresAt };
}

/** The expiry date for a token minted on `mintedAt`. */
export function expiryFromMintDate(mintedAt: Date): Date {
  return new Date(mintedAt.getTime() + TOKEN_LIFETIME_DAYS * DAY_MS);
}

const day = (d: Date) => d.toISOString().slice(0, 10);

/**
 * The digest line for the token, or null when there is nothing to say.
 * Every state but `ok` is said every day until it is fixed: the cost of a
 * repeated line is small, and the cost of a silent page was two months.
 */
export function tokenDigestLine(h: TokenHealth): string | null {
  const who = 'LinkedIn VisaRoads page';
  switch (h.state) {
    case 'ok':
      return null;
    case 'missing':
      return `🔌 ${who}: no access token — nothing can post. Paste one in /admin/linkedin.`;
    case 'bad-urn':
      return `⚠️ ${who}: ${LINKEDIN_KEYS.orgUrn} is not urn:li:organization:<id> — nothing can post.`;
    case 'unknown-expiry':
      return `⚠️ ${who}: token expiry unknown — set it in /admin/linkedin so the digest can warn before it runs out.`;
    case 'expired':
      return `⛔ ${who}: token expired on ${day(h.expiresAt!)} — nothing can post. Mint a new one.`;
    case 'expiring':
      return `⏳ ${who}: token expires in ${Math.max(0, h.daysLeft!)} day(s), on ${day(h.expiresAt!)}. Mint a new one.`;
  }
}
