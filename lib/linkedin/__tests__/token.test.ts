import { describe, it, expect, vi } from 'vitest';
vi.mock('@/lib/prisma', () => ({ default: {} }));
import { tokenHealth, tokenDigestLine, expiryFromMintDate, isOrgUrn, WARN_DAYS } from '../token';

const NOW = new Date('2026-12-09T12:00:00Z');
const ORG = 'urn:li:organization:12345';
const inDays = (d: number) => new Date(NOW.getTime() + d * 86_400_000).toISOString();

describe('tokenHealth', () => {
  it('is missing without a token', () => {
    expect(tokenHealth({ orgUrn: ORG }, NOW).state).toBe('missing');
  });
  it('refuses a person URN — the page can only post as the organization', () => {
    expect(tokenHealth({ token: 't', orgUrn: 'urn:li:person:abc', expiresAt: inDays(30) }, NOW).state).toBe('bad-urn');
  });
  it('says expiry is unknown rather than guessing', () => {
    expect(tokenHealth({ token: 't', orgUrn: ORG }, NOW).state).toBe('unknown-expiry');
    expect(tokenHealth({ token: 't', orgUrn: ORG, expiresAt: 'soon' }, NOW).state).toBe('unknown-expiry');
  });
  it('is ok with more than ten days left', () => {
    expect(tokenHealth({ token: 't', orgUrn: ORG, expiresAt: inDays(WARN_DAYS + 1) }, NOW)).toMatchObject({ state: 'ok', daysLeft: WARN_DAYS + 1 });
  });
  it('warns inside ten days', () => {
    expect(tokenHealth({ token: 't', orgUrn: ORG, expiresAt: inDays(9.5) }, NOW)).toMatchObject({ state: 'expiring', daysLeft: 9 });
  });
  it('is expired at or after the date', () => {
    expect(tokenHealth({ token: 't', orgUrn: ORG, expiresAt: inDays(0) }, NOW).state).toBe('expired');
    expect(tokenHealth({ token: 't', orgUrn: ORG, expiresAt: inDays(-3) }, NOW).state).toBe('expired');
  });
});

describe('tokenDigestLine', () => {
  it('is silent when healthy', () => {
    expect(tokenDigestLine({ state: 'ok', daysLeft: 40 })).toBeNull();
  });
  it('names the date when expiring or expired', () => {
    const h = tokenHealth({ token: 't', orgUrn: ORG, expiresAt: '2026-12-15T00:00:00Z' }, NOW);
    expect(tokenDigestLine(h)).toContain('2026-12-15');
    expect(tokenDigestLine(tokenHealth({ token: 't', orgUrn: ORG, expiresAt: '2026-11-05T00:00:00Z' }, NOW))).toMatch(/expired on 2026-11-05/);
  });
  it('speaks up when nothing can post', () => {
    expect(tokenDigestLine({ state: 'missing' })).toMatch(/nothing can post/);
  });
});

describe('helpers', () => {
  it('a token minted today lasts 60 days', () => {
    expect(expiryFromMintDate(NOW).toISOString().slice(0, 10)).toBe('2027-02-07');
  });
  it('recognises organization URNs only', () => {
    expect(isOrgUrn(ORG)).toBe(true);
    expect(isOrgUrn('urn:li:organization:')).toBe(false);
    expect(isOrgUrn(undefined)).toBe(false);
  });
});
