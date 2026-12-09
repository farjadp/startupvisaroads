// The VisaRoads page must have exactly one poster: the approved queue. The
// legacy link share in lib/socials.ts posted both locales the moment any
// LinkedIn token was saved, so these checks hold that it cannot come back
// by pasting a fresh token.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { DESTINATIONS } from '@/lib/social/destinations';

const root = path.resolve(__dirname, '../../..');
const src = (p: string) => readFileSync(path.join(root, p), 'utf8');

describe('legacy LinkedIn path', () => {
  it('shareToSocials no longer calls LinkedIn', () => {
    const s = src('lib/socials.ts');
    expect(s).not.toMatch(/api\.linkedin\.com/);
    expect(s).not.toMatch(/LINKEDIN_ACCESS_TOKEN'\)|LINKEDIN_AUTHOR_URN'\)/);
    expect(s).not.toMatch(/function shareToLinkedin/);
  });
  it('the per-article destinations poster is gone', () => {
    expect(existsSync(path.join(root, 'lib/social/linkedin.ts'))).toBe(false);
  });
  it('admin settings can no longer save the legacy keys', () => {
    expect(src('lib/admin/setting-keys.ts')).not.toMatch(/LINKEDIN/);
  });
});

describe('linkedin-visaroads destination', () => {
  const d = DESTINATIONS.find((x) => x.id === 'linkedin-visaroads')!;
  it('is English only', () => {
    expect(d.locales).toEqual(['en']);
  });
  it('does not post on publish; the queue does', () => {
    expect(d.autoPost).toBe(false);
  });
});
