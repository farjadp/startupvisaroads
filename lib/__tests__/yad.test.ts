import { describe, it, expect } from 'vitest';
import { yad } from '@/content/fa/yad';
import { MEMORIAL_PATH } from '@/lib/mourning';
import { isFaPath, FA_PAIRED, FA_NOINDEX } from '@/lib/fa/paths';
import { faRedirectTarget } from '@/lib/fa/redirects';
import { barAllowedOn } from '@/lib/app-prompt';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

describe('memorial page /fa/yad', () => {
  it('is a Persian-only page, out of search, not redirected to English', () => {
    expect(yad.meta.path).toBe(MEMORIAL_PATH);
    expect(isFaPath(MEMORIAL_PATH)).toBe(true);
    expect(FA_PAIRED[MEMORIAL_PATH as keyof typeof FA_PAIRED]).toBeNull();
    expect(FA_NOINDEX.has(MEMORIAL_PATH)).toBe(true);
    expect(faRedirectTarget(`/fa${MEMORIAL_PATH}`, true)).toBeNull();
    expect(faRedirectTarget(`/fa${MEMORIAL_PATH}`, false)).toBeNull();
  });

  it('shows no app banner', () => {
    expect(barAllowedOn(MEMORIAL_PATH)).toBe(false);
  });

  it('every video, poster and portrait it names is in public/', () => {
    const files = [yad.reel, ...yad.clips].flatMap((c) => [c.src, c.poster]).concat(yad.portraits, ['/media/yad/flag.png']);
    for (const f of files) expect(existsSync(join(process.cwd(), 'public', f)), f).toBe(true);
  });
});
