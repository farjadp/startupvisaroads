import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { EN_ONLY_PATHS } from '../en-only-paths';
import { FA_PATHS, isFaPath } from '../paths';
import { faRedirectTarget } from '../redirects';
import { TOOL_PATHS, TOOL_CHECK_PATHS } from '../tool-paths';

describe('faRedirectTarget', () => {
  it('redirects a retired Persian mirror path to English', () => {
    expect(faRedirectTarget('/fa/pnp/ontario')).toBe('/en/pnp/ontario');
    expect(faRedirectTarget('/fa/country/denmark')).toBe('/en/country/denmark');
  });

  it('leaves an address with no page in either language to the Persian 404', () => {
    for (const p of ['/xyz-not-real', '/uk', '/404', '/europe/xyz', '/pnp/xyz', '/country/xyz', '/startup-visa-canada/xyz']) {
      expect(faRedirectTarget(`/fa${p}`, true), p).toBeNull();
      expect(faRedirectTarget(`/fa${p}`, false), p).toBeNull();
    }
  });

  it('keeps the trailing slash rule for English-only pages', () => {
    expect(faRedirectTarget('/fa/country/')).toBe('/en/country/');
  });

  it('leaves a real Persian page alone', () => {
    expect(faRedirectTarget('/fa/canada-startup-visa')).toBeNull();
    expect(faRedirectTarget('/fa/pnp/nova-scotia')).toBeNull();
    expect(faRedirectTarget('/fa/europe/estonia')).toBeNull();
    expect(faRedirectTarget('/fa/europe/netherlands')).toBeNull();
    expect(faRedirectTarget('/fa')).toBeNull();
    expect(faRedirectTarget('/fa/')).toBeNull();
  });

  it('serves the Persian share image instead of redirecting it to English', () => {
    expect(faRedirectTarget('/fa/opengraph-image')).toBeNull();
    expect(faRedirectTarget('/fa/opengraph-image', false)).toBeNull();
    expect(faRedirectTarget('/fa/opengraph-image', true)).toBeNull();
  });

  it('leaves Persian blog articles alone', () => {
    expect(faRedirectTarget('/fa/blog/some-article')).toBeNull();
  });

  it('never touches English or admin paths', () => {
    expect(faRedirectTarget('/en/pnp/ontario')).toBeNull();
    expect(faRedirectTarget('/fa/admin')).toBeNull();
    expect(faRedirectTarget('/fa/admin/login')).toBeNull();
  });
});

// The tools section (spec tools.md). Today every /fa/tools URL is 301 → /en/tools…;
// with the v2 switch off that must not change. With it on, only the listed pages render.

describe('/fa/tools/* behind the v2 switch', () => {
  it('v2 off: every tools URL keeps its 301 to the English path, as today', () => {
    for (const p of [...TOOL_PATHS, '/tools/']) {
      expect(faRedirectTarget(`/fa${p}`, false)).toBe(`/en${p}`);
    }
  });

  it('v2 on: the hub, the CRS calculator, the funds tool and each checker render in Persian', () => {
    for (const p of TOOL_PATHS) expect(faRedirectTarget(`/fa${p}`, true)).toBeNull();
    expect(TOOL_CHECK_PATHS.length).toBeGreaterThan(10);
  });

  it('an unknown checker slug gets the Persian 404: there is no English checker to send it to', () => {
    expect(faRedirectTarget('/fa/tools/check/unknown-route', true)).toBeNull();
    expect(faRedirectTarget('/fa/tools/check/unknown-route', false)).toBeNull();
  });
});

describe('EN_ONLY_PATHS matches the page files', () => {
  // Persian sub-trees that are routed outside FA_PATHS (DYNAMIC_PREFIXES in redirects.ts).
  const FA_ELSEWHERE = ['/case-studies', '/data-reports', '/data-reports/rcip-employers'];

  function staticPages(dir: string, base = ''): string[] {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      if (e.isDirectory()) return e.name.startsWith('[') ? [] : staticPages(path.join(dir, e.name), `${base}/${e.name}`);
      return e.name === 'page.tsx' ? [base] : [];
    });
  }

  it('lists every static public page that is not Persian, and nothing else', () => {
    const pages = staticPages(path.join(process.cwd(), 'app/[locale]/(public)'));
    expect(pages.length).toBeGreaterThan(FA_PATHS.length / 2);
    const enOnly = pages.filter((p) => !isFaPath(p) && !FA_ELSEWHERE.includes(p));
    expect([...EN_ONLY_PATHS].sort()).toEqual(enOnly.sort());
  });
});
