import { describe, expect, it } from 'vitest';
import { safeAdminRedirect } from '@/lib/admin/safe-redirect';

describe('safeAdminRedirect', () => {
  it('keeps same-site admin paths', () => {
    expect(safeAdminRedirect('/en/admin', 'en')).toBe('/en/admin');
    expect(safeAdminRedirect('/fa/admin/articles?page=2', 'fa')).toBe('/fa/admin/articles?page=2');
  });
  it('falls back for outside or odd targets', () => {
    for (const bad of ['https://evil.example/login', '//evil.example', '/\\evil.example', '/en/blog', '/en/administrator', 'javascript:alert(1)', '/en/admin\n', undefined, ['/en/admin']]) {
      expect(safeAdminRedirect(bad, 'en')).toBe('/en/admin');
    }
  });
});
